namespace OldVikings.Api.Interfaces;

public interface IScheduleImageService
{
    Task<byte[]> CreateCurrentWeekScheduleImageAsync(
        TimeOnly start1Utc,
        TimeOnly start2Utc,
        CancellationToken cancellationToken = default);
}