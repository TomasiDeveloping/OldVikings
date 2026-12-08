namespace OldVikings.Api.Database.Entities;

public class WeeklyScheduleDay
{
    public Guid Id { get; set; } = Guid.CreateVersion7();

    public Guid ScheduleId { get; set; }

    public DateOnly Date { get; set; }

    public Guid? Leader1PlayerId { get; set; }
    public Guid? Leader2PlayerId { get; set; }

    public Guid? Vip1PlayerId { get; set; }
    public Guid? Vip2PlayerId { get; set; }

    public WeeklySchedule Schedule { get; set; } = null!;

    public Player? Leader1Player { get; set; }
    public Player? Leader2Player { get; set; }

    public Player? Vip1Player { get; set; }
    public Player? Vip2Player { get; set; } 
}