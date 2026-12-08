namespace OldVikings.Api.Dto;

public class WeeklyScheduleDayDto
{
    public DateOnly Date { get; set; }

    public string? Leader1Player { get; set; }
    public string? Leader2Player { get; set; }

    public string? Vip1Player { get; set; }
    public string? Vip2Player { get; set; }
}