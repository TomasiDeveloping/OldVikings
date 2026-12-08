using Microsoft.AspNetCore.Mvc;
using OldVikings.Api.Dto;
using OldVikings.Api.Interfaces;
using System.Globalization;


namespace OldVikings.Api.Controllers.v1
{
    [Route("api/v1/[controller]")]
    [ApiController]
    public class SchedulesController(IScheduleRepository scheduleRepository, IScheduleImageService scheduleImageService) : ControllerBase
    {
        [HttpGet("history")]
        public async Task<ActionResult<List<WeeklyScheduleDto>>> GetHistory(
            CancellationToken cancellationToken,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] string? playerName = null,
            [FromQuery] int? year = null
            )
        {
            try
            {
                var history = await scheduleRepository.GetHistoryAsync(page, pageSize, playerName, year, cancellationToken);

                return Ok(history);
            }
            catch (Exception e)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, e.Message);
            }
        }

        [HttpGet("current-week")]
        public async Task<ActionResult<WeeklyScheduleDto>> GetCurrentWeek(CancellationToken cancellationToken)
        {
            try
            {
                var currentWeek = await scheduleRepository.GetCurrentWeekAsync(cancellationToken);
                
                return currentWeek is not null
                    ? Ok(currentWeek)
                    : NoContent();
            }
            catch (Exception e)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, e.Message);
            }
        }

        [HttpGet("next-week")]
        public async Task<ActionResult<WeeklyScheduleDto>> GetNextWeek([FromQuery]DateOnly date, CancellationToken cancellationToken)
        {
            try
            {
                var currentWeek = await scheduleRepository.GetWeekAfterNextAsync(date,cancellationToken);

                return currentWeek is not null
                    ? Ok(currentWeek)
                    : NoContent();
            }
            catch (Exception e)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, e.Message);
            }
        }

        [HttpGet("current/image")]
        [Produces("image/png")]
        public async Task<IActionResult> GetCurrentScheduleImage(
            [FromQuery] string? start1Utc = "19:00",
            [FromQuery] string? start2Utc = "21:00",
            CancellationToken cancellationToken = default)
        {
            try
            {
                if (!TryParseTimeOnly(start1Utc, out var parsedStart1))
                    return BadRequest("Invalid start1Utc format. Expected format: HH:mm or H:mm.");
                if (!TryParseTimeOnly(start2Utc, out var parsedStart2))
                    return BadRequest("Invalid start2Utc format. Expected format: HH:mm or H:mm."); 

                var pngBytes = await scheduleImageService.CreateCurrentWeekScheduleImageAsync(parsedStart1, parsedStart2, cancellationToken);

                return File(pngBytes, "image/png", "weekly_schedule.png");
            }
            catch (Exception e)
            {
                return StatusCode(StatusCodes.Status500InternalServerError, e.Message);
            }
        }

        private static bool TryParseTimeOnly(string? value, out TimeOnly time)
        {
            time = default;
            if (string.IsNullOrWhiteSpace(value))
                return false;

            return TimeOnly.TryParseExact(
                value.Trim(),
                ["HH:mm", "H:mm"],
                CultureInfo.InvariantCulture,
                DateTimeStyles.None,
                out time);
        }
    }
}
