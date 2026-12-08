using OldVikings.Api.Database;
using OldVikings.Api.Database.Entities;
using OldVikings.Api.Interfaces;

namespace OldVikings.Api.Services;

public class WeeklyPlanService(
    OldVikingsContext dbContext,
    IPlayerRepository playerRepository,
    IPoolRepository poolRepository,
    IScheduleRepository scheduleRepository)
{
    /// <summary>
    /// Generates a 7-day weekly schedule starting on <paramref name="weekStartMonday"/>.
    /// Each day is assigned 2 distinct Leaders (Conductors) and 2 distinct VIPs (4 unique players per day).
    /// All database writes and pool state updates run inside a single atomic transaction.
    /// </summary>
    public async Task<WeeklySchedule> GenerateWeekAsync(DateOnly weekStartMonday, CancellationToken cancellationToken)
    {
        // Enforce that every weekly schedule starts on a Monday
        if (weekStartMonday.DayOfWeek != DayOfWeek.Monday)
            throw new ArgumentException("The provided date must be a Monday.", nameof(weekStartMonday));

        // Idempotency check: if a schedule for this Monday already exists, return it without modifying the pools
        var existing = await scheduleRepository.GetWeeklyAsync(weekStartMonday, cancellationToken);
        if (existing is not null) return existing;

        // Each day requires 4 distinct players (Leader 1, Leader 2, VIP 1, VIP 2)
        var activeCount = await playerRepository.CountActiveAsync(cancellationToken);
        if (activeCount < 4)
            throw new ArgumentException("At least 4 active players required.");

        // Ensure any newly registered players are present in both the Leader and VIP pools
        await poolRepository.SyncPoolsForActivePlayersAsync(cancellationToken);

        // Start a database transaction so schedule creation and pool usage updates succeed or roll back together
        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);

        // Re-check inside the transaction to prevent race conditions if two webhook calls arrive simultaneously
        if (await scheduleRepository.WeekExistsAsync(weekStartMonday, cancellationToken))
        {
            await transaction.CommitAsync(cancellationToken);
            return (await scheduleRepository.GetWeeklyAsync(weekStartMonday, cancellationToken))!;
        }

        // Create the parent weekly schedule header
        var schedule = new WeeklySchedule
        {
            Id = Guid.CreateVersion7(),
            WeekStartDate = weekStartMonday,
            CreatedAt = DateTime.UtcNow,
        };

        await scheduleRepository.AddScheduleAsync(schedule, cancellationToken);
        await scheduleRepository.SaveChangesAsync(cancellationToken);

        // Soft weekly exclusion sets: prefer players who have not yet held that role earlier in the same week,
        // without blocking schedule generation when the pool is small (e.g., fewer than 14 players)
        var pickLeaderThisWeek = new HashSet<Guid>();
        var pickVipThisWeek = new HashSet<Guid>();

        // Generate assignments for all 7 days (Monday through Sunday)
        for (var i = 0; i < 7; i++)
        {
            var date = weekStartMonday.AddDays(i);

            Guid leader1Id;
            Guid leader2Id;
            Guid vip1Id;
            Guid vip2Id;

            var attempts = 0;
            while (true)
            {
                // Safety guard to prevent an infinite loop if pool constraints cannot be satisfied
                attempts++;
                if (attempts > 100)
                    throw new InvalidOperationException("Could not find 2 distinct Leaders and 2 distinct VIPs for this day.");

                // 1) Draw Leader 1 (no same-day exclusions yet)
                var l1 = await poolRepository.TryPickLeaderAsync([], pickLeaderThisWeek, cancellationToken);
                if (l1 is null) continue;

                // 2) Draw Leader 2 (must not be the same player as Leader 1)
                var l2 = await poolRepository.TryPickLeaderAsync([l1.Value], pickLeaderThisWeek, cancellationToken);
                if (l2 is null) continue;

                // 3) Draw VIP 1 (must not be either of today's Leaders)
                var vip1Exclude = new HashSet<Guid> { l1.Value, l2.Value };
                var v1 = await poolRepository.TryPickVipAsync(vip1Exclude, pickVipThisWeek, cancellationToken);
                if (v1 is null) continue;

                // 4) Draw VIP 2 (must not be either of today's Leaders or VIP 1)
                var vip2Exclude = new HashSet<Guid> { l1.Value, l2.Value, v1.Value };
                var v2 = await poolRepository.TryPickVipAsync(vip2Exclude, pickVipThisWeek, cancellationToken);
                if (v2 is null) continue;

                // All 4 slots are valid and distinct -> exit retry loop
                leader1Id = l1.Value;
                leader2Id = l2.Value;
                vip1Id = v1.Value;
                vip2Id = v2.Value;
                break;
            }

            // Record all 4 players in the weekly soft-exclusion sets for the remaining days of this week
            pickLeaderThisWeek.Add(leader1Id);
            pickLeaderThisWeek.Add(leader2Id);
            pickVipThisWeek.Add(vip1Id);
            pickVipThisWeek.Add(vip2Id);

            // Mark all 4 assigned players as used in their respective pools (IsAvailable = false, ForcePick = false)
            // Done only after all 4 daily slots succeed so partial attempts never consume pool availability
            await poolRepository.MarkLeaderUsedAsync(leader1Id, cancellationToken);
            await poolRepository.MarkLeaderUsedAsync(leader2Id, cancellationToken);
            await poolRepository.MarkVipUsedAsync(vip1Id, cancellationToken);
            await poolRepository.MarkVipUsedAsync(vip2Id, cancellationToken);

            // Persist the daily schedule entry with both Leaders and both VIPs
            await scheduleRepository.AddDayAsync(new WeeklyScheduleDay
            {
                Id = Guid.CreateVersion7(),
                ScheduleId = schedule.Id,
                Date = date,
                Leader1PlayerId = leader1Id,
                Leader2PlayerId = leader2Id,
                Vip1PlayerId = vip1Id,
                Vip2PlayerId = vip2Id
            }, cancellationToken);

            await scheduleRepository.SaveChangesAsync(cancellationToken);
        }

        // Commit the entire 7-day schedule and all pool state changes atomically
        await transaction.CommitAsync(cancellationToken);

        return (await scheduleRepository.GetWeeklyAsync(weekStartMonday, cancellationToken))!;
    }
}