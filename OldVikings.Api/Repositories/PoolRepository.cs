using Microsoft.EntityFrameworkCore;
using OldVikings.Api.Database;
using OldVikings.Api.Database.Entities;
using OldVikings.Api.Interfaces;

namespace OldVikings.Api.Repositories;

public class PoolRepository(OldVikingsContext dbContext) : IPoolRepository
{
    /// <summary>
    /// Synchronizes the Leader and VIP pools with the Players table.
    /// Every player with Registered == true gets a default entry in both pools if not already present.
    /// Existing pool flags (IsAvailable, ForcePick, BlockNextCycle) remain untouched for known players.
    /// </summary>
    public async Task SyncPoolsForActivePlayersAsync(CancellationToken cancellationToken = default)
    {
        // Load all player IDs that are currently marked as registered
        var registeredIds = await dbContext.Players
            .Where(player => player.Registered)
            .Select(player => player.Id)
            .ToListAsync(cancellationToken);

        // Load IDs already tracked in the Leader and VIP pool tables
        var leaderIds = await dbContext.PoolLeaders
            .Select(poolLeader => poolLeader.PlayerId)
            .ToListAsync(cancellationToken);

        var vipIds = await dbContext.PoolVips
            .Select(poolVip => poolVip.PlayerId)
            .ToListAsync(cancellationToken);

        // Determine which registered players are still missing from each pool
        var missingLeaderIds = registeredIds.Except(leaderIds).ToList();
        var missingVipIds = registeredIds.Except(vipIds).ToList();
        var now = DateTime.UtcNow;

        // Add missing players to the Leader pool as available by default
        foreach (var leaderId in missingLeaderIds)
        {
            await dbContext.PoolLeaders.AddAsync(new PoolLeader
            {
                PlayerId = leaderId,
                IsAvailable = true,
                ForcePick = false,
                BlockNextCycle = false,
                UpdatedAt = now
            }, cancellationToken);
        }

        // Add missing players to the VIP pool as available by default
        foreach (var vipId in missingVipIds)
        {
            await dbContext.PoolVips.AddAsync(new PoolVip
            {
                PlayerId = vipId,
                IsAvailable = true,
                ForcePick = false,
                BlockNextCycle = false,
                UpdatedAt = now
            }, cancellationToken);
        }

        // Only issue a database roundtrip if new entries were actually added
        if (missingLeaderIds.Count > 0 || missingVipIds.Count > 0)
            await dbContext.SaveChangesAsync(cancellationToken);
    }

    /// <summary>
    /// Sets or clears the one-shot ForcePick flag for a player in the Leader pool.
    /// When ForcePick is true, this player is prioritized over normal pool candidates on the next draw
    /// and the flag is automatically reset to false once the player is marked as used.
    /// </summary>
    public async Task SetLeaderForcePickAsync(Guid playerId, bool forcePick, CancellationToken cancellationToken = default)
    {
        // ExecuteUpdateAsync runs a direct SQL UPDATE without loading entities into the change tracker
        await dbContext.PoolLeaders
            .Where(poolLeader => poolLeader.PlayerId == playerId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.ForcePick, forcePick)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow), cancellationToken);
    }

    /// <summary>
    /// Sets or clears the one-shot ForcePick flag for a player in the VIP pool.
    /// When ForcePick is true, this player is prioritized over normal pool candidates on the next draw
    /// and the flag is automatically reset to false once the player is marked as used.
    /// </summary>
    public async Task SetVipForcePickAsync(Guid playerId, bool forcePick, CancellationToken cancellationToken = default)
    {
        await dbContext.PoolVips
            .Where(poolVip => poolVip.PlayerId == playerId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.ForcePick, forcePick)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow), cancellationToken);
    }

    /// <summary>
    /// Marks a leader to be skipped during the next pool refill cycle.
    /// When the pool resets, IsAvailable will be set to false for this player and BlockNextCycle will reset to false,
    /// so the player participates normally again in the cycle after that.
    /// </summary>
    public async Task BlockLeaderNextCycleAsync(Guid playerId, CancellationToken cancellationToken = default)
    {
        await dbContext.PoolLeaders
            .Where(x => x.PlayerId == playerId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.BlockNextCycle, true)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow), cancellationToken);
    }

    /// <summary>
    /// Marks a VIP to be skipped during the next pool refill cycle.
    /// When the pool resets, IsAvailable will be set to false for this player and BlockNextCycle will reset to false,
    /// so the player participates normally again in the cycle after that.
    /// </summary>
    public async Task BlockVipNextCycleAsync(Guid playerId, CancellationToken cancellationToken = default)
    {
        await dbContext.PoolVips
            .Where(x => x.PlayerId == playerId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.BlockNextCycle, true)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow), cancellationToken);
    }

    /// <summary>
    /// Draws a single approved leader at random while respecting hard same-day exclusions (<paramref name="dayExclude"/>)
    /// and soft same-week preferences (<paramref name="weekExclude"/>).
    /// Note: This method only selects a candidate; the caller must call <see cref="MarkLeaderUsedAsync"/> once the full
    /// daily assignment (2 Leaders + 2 VIPs) is confirmed so failed day attempts do not consume pool entries.
    /// </summary>
    public async Task<Guid?> TryPickLeaderAsync(
        HashSet<Guid> dayExclude,
        HashSet<Guid> weekExclude,
        CancellationToken cancellationToken = default)
    {
        // Guard against infinite loops if no player is both Registered and Approved
        var hasAnyApproved = await dbContext.Players
            .AnyAsync(p => p.Registered && p.Approved, cancellationToken);
        if (!hasAnyApproved)
            return null;

        // Clean up unregistered entries and refill the pool if no approved leader is currently available
        await EnsureLeaderEligibleAsync(cancellationToken);

        // Tracks unapproved candidates skipped during this call so we do not re-query them
        var tried = new HashSet<Guid>();
        // Ensures we perform at most one explicit refill per draw call if dayExclude filters out remaining candidates
        var refilled = false;

        while (true)
        {
            // Step 1: Manual override (ForcePick == true).
            // Ignores IsAvailable and weekExclude so forced players are always prioritized,
            // but strictly honors dayExclude so the same player is never picked twice on the same day.
            var forced = await PickLeaderCandidateAsync(dayExclude, forceOnly: true, weekExclude: null, tried, cancellationToken);
            if (forced is not null)
            {
                if (forced.Value.Approved) return forced.Value.PlayerId;

                // Player is not approved: consume their pool entry/ForcePick flag and continue searching
                await MarkLeaderUsedAsync(forced.Value.PlayerId, cancellationToken);
                tried.Add(forced.Value.PlayerId);
                continue;
            }

            // Step 2: Normal round-robin pick.
            // Selects from players with IsAvailable == true who have not yet been assigned earlier this week.
            var normal = await PickLeaderCandidateAsync(dayExclude, forceOnly: false, weekExclude, tried, cancellationToken);
            if (normal is not null)
            {
                if (normal.Value.Approved) return normal.Value.PlayerId;

                await MarkLeaderUsedAsync(normal.Value.PlayerId, cancellationToken);
                tried.Add(normal.Value.PlayerId);
                continue;
            }

            // Step 3: Current-cycle fallback.
            // If all remaining available players in the current cycle were already used earlier this week,
            // ignore weekExclude so the current round-robin cycle finishes fairly before refilling.
            // Hard same-day exclusions (dayExclude) remain enforced.
            var fallback = await PickLeaderCandidateAsync(dayExclude, forceOnly: false, weekExclude: null, tried, cancellationToken);
            if (fallback is not null)
            {
                if (fallback.Value.Approved) return fallback.Value.PlayerId;

                await MarkLeaderUsedAsync(fallback.Value.PlayerId, cancellationToken);
                tried.Add(fallback.Value.PlayerId);
                continue;
            }

            // Step 4: Pool exhaustion handling.
            // If no valid candidate exists in the current cycle (e.g., the last remaining available player is in dayExclude),
            // trigger one round-robin refill and retry. If still nothing is found after refilling, abort with null.
            if (refilled)
                return null;

            await RefillLeaderPoolAsync(cancellationToken);
            refilled = true;
            tried.Clear();
        }
    }

    /// <summary>
    /// Draws a single approved VIP at random while respecting hard same-day exclusions (<paramref name="dayExclude"/>,
    /// which contains both Leaders of the day and VIP 1 when picking VIP 2) and soft same-week preferences (<paramref name="weekExclude"/>).
    /// Note: The caller must call <see cref="MarkVipUsedAsync"/> once the full daily assignment is confirmed.
    /// </summary>
    public async Task<Guid?> TryPickVipAsync(
        HashSet<Guid> dayExclude,
        HashSet<Guid> weekExclude,
        CancellationToken cancellationToken = default)
    {
        // Guard against infinite loops if no player is both Registered and Approved
        var hasAnyApproved = await dbContext.Players
            .AnyAsync(p => p.Registered && p.Approved, cancellationToken);
        if (!hasAnyApproved)
            return null;

        // Clean up unregistered entries and refill the pool if no approved VIP is currently available
        await EnsureVipEligibleAsync(cancellationToken);

        var tried = new HashSet<Guid>();
        var refilled = false;

        while (true)
        {
            // Step 1: Manual override (ForcePick == true), still respecting same-day exclusions
            var forced = await PickVipCandidateAsync(dayExclude, forceOnly: true, weekExclude: null, tried, cancellationToken);
            if (forced is not null)
            {
                if (forced.Value.Approved) return forced.Value.PlayerId;

                await MarkVipUsedAsync(forced.Value.PlayerId, cancellationToken);
                tried.Add(forced.Value.PlayerId);
                continue;
            }

            // Step 2: Normal round-robin pick respecting both same-day and same-week exclusions
            var normal = await PickVipCandidateAsync(dayExclude, forceOnly: false, weekExclude, tried, cancellationToken);
            if (normal is not null)
            {
                if (normal.Value.Approved) return normal.Value.PlayerId;

                await MarkVipUsedAsync(normal.Value.PlayerId, cancellationToken);
                tried.Add(normal.Value.PlayerId);
                continue;
            }

            // Step 3: Current-cycle fallback ignoring weekExclude while keeping dayExclude
            var fallback = await PickVipCandidateAsync(dayExclude, forceOnly: false, weekExclude: null, tried, cancellationToken);
            if (fallback is not null)
            {
                if (fallback.Value.Approved) return fallback.Value.PlayerId;

                await MarkVipUsedAsync(fallback.Value.PlayerId, cancellationToken);
                tried.Add(fallback.Value.PlayerId);
                continue;
            }

            // Step 4: Trigger one round-robin refill if the current cycle had no valid candidates left
            if (refilled)
                return null;

            await RefillVipPoolAsync(cancellationToken);
            refilled = true;
            tried.Clear();
        }
    }

    /// <summary>
    /// Marks a leader as drawn for the current round-robin cycle (IsAvailable = false)
    /// and clears their one-shot ForcePick override (ForcePick = false).
    /// </summary>
    public async Task MarkLeaderUsedAsync(Guid playerId, CancellationToken cancellationToken = default)
    {
        await dbContext.PoolLeaders
            .Where(x => x.PlayerId == playerId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.IsAvailable, false)
                .SetProperty(x => x.ForcePick, false)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow), cancellationToken);
    }

    /// <summary>
    /// Marks a VIP as drawn for the current round-robin cycle (IsAvailable = false)
    /// and clears their one-shot ForcePick override (ForcePick = false).
    /// </summary>
    public async Task MarkVipUsedAsync(Guid playerId, CancellationToken cancellationToken = default)
    {
        await dbContext.PoolVips
            .Where(x => x.PlayerId == playerId)
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.IsAvailable, false)
                .SetProperty(x => x.ForcePick, false)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow), cancellationToken);
    }

    /// <summary>
    /// Ensures the Leader pool is ready for selection:
    /// 1) Deactivates entries belonging to players who are no longer Registered.
    /// 2) Checks if at least one Registered + Approved leader still has IsAvailable == true.
    /// 3) If none remain available, triggers a round-robin pool refill.
    /// </summary>
    private async Task EnsureLeaderEligibleAsync(CancellationToken cancellationToken)
    {
        // Deactivate any pool entries whose player is no longer registered
        await dbContext.PoolLeaders
            .Where(pl => dbContext.Players.Any(p => p.Id == pl.PlayerId && !p.Registered))
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.IsAvailable, false)
                .SetProperty(x => x.ForcePick, false)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow), cancellationToken);

        // Check if any eligible (Registered + Approved) leader is still available in the current cycle
        var anyApprovedAvailable = await dbContext.PoolLeaders
            .Where(pl => pl.IsAvailable)
            .AnyAsync(pl => dbContext.Players.Any(p => p.Id == pl.PlayerId && p.Registered && p.Approved), cancellationToken);

        if (anyApprovedAvailable) return;

        // All eligible leaders have been drawn -> start a new round-robin cycle
        await RefillLeaderPoolAsync(cancellationToken);
    }

    /// <summary>
    /// Performs a round-robin reset on the Leader pool for all registered players.
    /// Players with BlockNextCycle == true are skipped for this cycle (IsAvailable = false),
    /// and BlockNextCycle is reset to false so they return in the following cycle.
    /// </summary>
    private async Task RefillLeaderPoolAsync(CancellationToken cancellationToken)
    {
        await dbContext.PoolLeaders
            .Where(pl => dbContext.Players.Any(p => p.Id == pl.PlayerId && p.Registered))
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.IsAvailable, x => !x.BlockNextCycle)
                .SetProperty(x => x.BlockNextCycle, false)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow), cancellationToken);
    }

    /// <summary>
    /// Ensures the VIP pool is ready for selection:
    /// 1) Deactivates entries belonging to players who are no longer Registered.
    /// 2) Checks if at least one Registered + Approved VIP still has IsAvailable == true.
    /// 3) If none remain available, triggers a round-robin pool refill.
    /// </summary>
    private async Task EnsureVipEligibleAsync(CancellationToken cancellationToken)
    {
        // Deactivate any pool entries whose player is no longer registered
        await dbContext.PoolVips
            .Where(pv => dbContext.Players.Any(p => p.Id == pv.PlayerId && !p.Registered))
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.IsAvailable, false)
                .SetProperty(x => x.ForcePick, false)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow), cancellationToken);

        // Check if any eligible (Registered + Approved) VIP is still available in the current cycle
        var anyApprovedAvailable = await dbContext.PoolVips
            .Where(pv => pv.IsAvailable)
            .AnyAsync(pv => dbContext.Players.Any(p => p.Id == pv.PlayerId && p.Registered && p.Approved), cancellationToken);

        if (anyApprovedAvailable) return;

        // All eligible VIPs have been drawn -> start a new round-robin cycle
        await RefillVipPoolAsync(cancellationToken);
    }

    /// <summary>
    /// Performs a round-robin reset on the VIP pool for all registered players.
    /// Players with BlockNextCycle == true are skipped for this cycle (IsAvailable = false),
    /// and BlockNextCycle is reset to false so they return in the following cycle.
    /// </summary>
    private async Task RefillVipPoolAsync(CancellationToken cancellationToken)
    {
        await dbContext.PoolVips
            .Where(pv => dbContext.Players.Any(p => p.Id == pv.PlayerId && p.Registered))
            .ExecuteUpdateAsync(s => s
                .SetProperty(x => x.IsAvailable, x => !x.BlockNextCycle)
                .SetProperty(x => x.BlockNextCycle, false)
                .SetProperty(x => x.UpdatedAt, DateTime.UtcNow), cancellationToken);
    }

    /// <summary>
    /// Queries matching Leader pool candidates from the database and picks one uniformly at random in memory.
    /// </summary>
    private async Task<(Guid PlayerId, bool Approved)?> PickLeaderCandidateAsync(
        HashSet<Guid> dayExclude,
        bool forceOnly,
        HashSet<Guid>? weekExclude,
        HashSet<Guid> tried,
        CancellationToken cancellationToken)
    {
        // Load all matching candidates (at most 100 players, so in-memory random selection is fast and provider-independent)
        var candidates = await (
            from pl in dbContext.PoolLeaders
            join p in dbContext.Players on pl.PlayerId equals p.Id
            where p.Registered
                  && (forceOnly ? pl.ForcePick : pl.IsAvailable)
                  && !dayExclude.Contains(pl.PlayerId)
                  && !tried.Contains(pl.PlayerId)
                  && (weekExclude == null || weekExclude.Count == 0 || !weekExclude.Contains(pl.PlayerId))
            select new { pl.PlayerId, p.Approved }
        ).ToListAsync(cancellationToken);

        if (candidates.Count == 0) return null;

        // Select a random candidate using thread-safe Random.Shared
        var chosen = candidates[Random.Shared.Next(candidates.Count)];
        return (chosen.PlayerId, chosen.Approved);
    }

    /// <summary>
    /// Queries matching VIP pool candidates from the database and picks one uniformly at random in memory.
    /// </summary>
    private async Task<(Guid PlayerId, bool Approved)?> PickVipCandidateAsync(
        HashSet<Guid> dayExclude,
        bool forceOnly,
        HashSet<Guid>? weekExclude,
        HashSet<Guid> tried,
        CancellationToken cancellationToken)
    {
        // Load all matching candidates (at most 100 players, so in-memory random selection is fast and provider-independent)
        var candidates = await (
            from pv in dbContext.PoolVips
            join p in dbContext.Players on pv.PlayerId equals p.Id
            where p.Registered
                  && (forceOnly ? pv.ForcePick : pv.IsAvailable)
                  && !dayExclude.Contains(pv.PlayerId)
                  && !tried.Contains(pv.PlayerId)
                  && (weekExclude == null || weekExclude.Count == 0 || !weekExclude.Contains(pv.PlayerId))
            select new { pv.PlayerId, p.Approved }
        ).ToListAsync(cancellationToken);

        if (candidates.Count == 0) return null;

        // Select a random candidate using thread-safe Random.Shared
        var chosen = candidates[Random.Shared.Next(candidates.Count)];
        return (chosen.PlayerId, chosen.Approved);
    }
}