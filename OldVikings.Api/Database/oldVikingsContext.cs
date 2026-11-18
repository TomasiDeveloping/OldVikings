using Microsoft.EntityFrameworkCore;
using OldVikings.Api.Database.Entities;

namespace OldVikings.Api.Database;

public class OldVikingsContext(DbContextOptions<OldVikingsContext> options) : DbContext(options)
{
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(OldVikingsContext).Assembly);
    }

    public DbSet<Greeting> Greetings { get; set; }

    public DbSet<TrainGuide> TrainGuides { get; set; }

    public DbSet<R4Roles> R4Roles { get; set; }

    public DbSet<R4Player> R4Players { get; set; }

    public DbSet<ShinyServer> ShinyServers { get; set; }

    public DbSet<Player> Players { get; set; }

    public DbSet<PoolLeader> PoolLeaders { get; set; }

    public DbSet<PoolVip> PoolVips { get; set; }

    public DbSet<WeeklySchedule> WeeklySchedules { get; set; }

    public DbSet<WeeklyScheduleDay> WeeklyScheduleDays { get; set; }

    public DbSet<FeedbackItem> Feedbacks { get; set; }

    public DbSet<FeedbackStatusHistory> FeedbackStatusHistories { get; set; }

    public DbSet<MemberPassword> MemberPasswords { get; set; }
}