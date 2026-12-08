using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using OldVikings.Api.Classes;
using OldVikings.Api.Database;
using OldVikings.Api.DataTransferObjects.ShinyServer;
using OldVikings.Api.Helper;
using OldVikings.Api.Interfaces;
using OldVikings.Api.Services;
using System.Text;

namespace OldVikings.Api.Controllers.v1;

[Route("api/v1/[controller]")]
[ApiController]
public class WebHooksController(
    ILogger<WebHooksController> logger, 
    HttpClient httpClient, 
    IOptions<DiscordWebhookOptions> options, 
    IOptionsMonitor<EventStartDay> settings, 
    OldVikingsContext dbContext, 
    WeeklyPlanService weeklyPlanService,
    IShinyServerRepository shinyServerRepository) : ControllerBase
{


    private readonly DiscordWebhookOptions _discordWebhookOptions = options.Value;
    private readonly EventStartDay _eventStartDay = settings.CurrentValue;

    [HttpGet("create-train-week")]
    public async Task<IActionResult> CreateTrainWeek([FromQuery] string key, DateOnly? date, CancellationToken cancellationToken)
    {
        try
        {
            if (key != _discordWebhookOptions.ApiKey)
            {
                return Unauthorized();
            }

            var currentDate = DateOnly.FromDateTime(DateTime.UtcNow);
            if (date.HasValue)
            {
                currentDate = date.Value;
            }
            var nextMonday = WeekHelper.GetNextMonday(currentDate);
            await weeklyPlanService.GenerateWeekAsync(nextMonday, cancellationToken);
            return Created();
        }
        catch (Exception e)
        {
            logger.LogError(e, e.Message);
            return BadRequest(e.Message);
        }
    }

    [HttpGet("rotation")]
    public async Task<IActionResult> RotateTrain()
    {
        try
        {
            var trainGuide = await dbContext.TrainGuides.FirstOrDefaultAsync();

            if (trainGuide is null)
            {
                logger.LogError("Train guide ist null");
                return BadRequest("Train guide is null");
            }

            var playerCount = await dbContext.R4Players.CountAsync();
            if (playerCount == 0)
            {
                logger.LogError("No players found in R4Players table");
                return BadRequest("No players found in R4Players table");
            }


            var nextIndex = (trainGuide.CurrentPlayerIndex + 1) % playerCount;


            trainGuide.CurrentPlayerIndex = nextIndex;
            trainGuide.LastUpdate = DateTime.Now;

            await dbContext.SaveChangesAsync();
            logger.LogInformation($"Successfully saved changes. LastUpdate = {trainGuide.LastUpdate}");

            return Ok();
        }
        catch (Exception e)
        {
            logger.LogError(e, e.Message);
            return BadRequest(e.Message);
        }
    }

    [HttpGet("marshal")]
    public async Task<IActionResult> MarshalReminder([FromQuery] string key)
    {
        try
        {
            if (key != _discordWebhookOptions.ApiKey)
            {
                return Unauthorized();
            }

            var shouldExecute = ShouldEventBeExecuted(_eventStartDay.Marshal);

            if (!shouldExecute) return Accepted();

            var jsonBody = GetMarshalContent();

            var response = await SendToDiscordWebhook(_discordWebhookOptions.EventChannelUrl, jsonBody);

            return response.IsSuccessStatusCode
                ? Accepted()
                : Problem(statusCode: (int)response.StatusCode,
                    detail: $"Error posting to webhook: {response.ReasonPhrase}",
                    title: "Webhook Error");

        }
        catch (Exception e)
        {
            logger.LogError(e, "{ExceptionMessage}", e.Message);
            return Problem(statusCode: StatusCodes.Status500InternalServerError,
                detail: $"Error on {nameof(MarshalReminder)}", title: "Internal Server Error");
        }
    }

    [HttpGet("zombie-siege")]
    public async Task<IActionResult> ZombieSiegeReminder([FromQuery]string key, [FromQuery]int level = 7, [FromQuery]int baseLevel = 26)
    {
        try
        {
            if (key != _discordWebhookOptions.ApiKey)
            {
                return Unauthorized();
            }

            var shouldExecuteEvent = ShouldEventBeExecuted(_eventStartDay.Zombie);

            if (!shouldExecuteEvent)
            {
                return Accepted();
            }

            var jsonBody = GetZombieSiegeContent(level, baseLevel);

            var response = await SendToDiscordWebhook(_discordWebhookOptions.EventChannelUrl, jsonBody);

            return response.IsSuccessStatusCode
                ? Accepted()
                : Problem(statusCode: (int)response.StatusCode,
                    detail: $"Error posting to webhook: {response.ReasonPhrase}",
                    title: "Webhook Error");
        }
        catch (Exception e)
        {
            logger.LogError(e, "{ExceptionMessage}", e.Message);
            return Problem(statusCode: StatusCodes.Status500InternalServerError,
                detail: $"Error on {nameof(ZombieSiegeReminder)}", title: "Internal Server Error");
        }
    }

    [HttpGet("desert-storm")]
    public async Task<IActionResult> DesertStormReminder([FromQuery]string key, string team)
    {
        try
        {
            if (key != _discordWebhookOptions.ApiKey)
            {
                return Unauthorized();
            }

            var jsonBody = GetDesertStormContent(team);
            
            var response = await SendToDiscordWebhook(_discordWebhookOptions.DesertStormChannelUrl, jsonBody);

            return response.IsSuccessStatusCode
                ? Accepted()
                : Problem(statusCode: (int)response.StatusCode,
                    detail: $"Error posting to webhook: {response.ReasonPhrase}",
                    title: "Webhook Error");
        }
        catch (Exception e)
        {
            logger.LogError(e, "{ExceptionMessage}", e.Message);
            return Problem(statusCode: StatusCodes.Status500InternalServerError,
                detail: $"Error on {nameof(DesertStormReminder)}", title: "Internal Server Error");
        }
    }

    [HttpGet("desert-brawl")]
    public async Task<IActionResult> DesertBrawlReminder([FromQuery] string key, string team)
    {
        try
        {
            if (key != _discordWebhookOptions.ApiKey)
            {
                return Unauthorized();
            }

            var jsonBody = GetDesertBrawlContent(team);

            var response = await SendToDiscordWebhook(_discordWebhookOptions.DesertStormChannelUrl, jsonBody);

            return response.IsSuccessStatusCode
                ? Accepted()
                : Problem(statusCode: (int)response.StatusCode,
                    detail: $"Error posting to webhook: {response.ReasonPhrase}",
                    title: "Webhook Error");
        }
        catch (Exception e)
        {
            logger.LogError(e, "{ExceptionMessage}", e.Message);
            return Problem(statusCode: StatusCodes.Status500InternalServerError,
                detail: $"Error on {nameof(DesertBrawlReminder)}", title: "Internal Server Error");
        }
    }

    [HttpGet("canyon-storm")]
    public async Task<IActionResult> CanyonStormReminder([FromQuery] string key, string team)
    {
        try
        {
            if (key != _discordWebhookOptions.ApiKey)
            {
                return Unauthorized();
            }

            var jsonBody = GetCanyonStormContent(team);

            var response = await SendToDiscordWebhook(_discordWebhookOptions.DesertStormChannelUrl, jsonBody);

            return response.IsSuccessStatusCode
                ? Accepted()
                : Problem(statusCode: (int)response.StatusCode,
                    detail: $"Error posting to webhook: {response.ReasonPhrase}",
                    title: "Webhook Error");
        }
        catch (Exception e)
        {
            logger.LogError(e, "{ExceptionMessage}", e.Message);
            return Problem(statusCode: StatusCodes.Status500InternalServerError,
                detail: $"Error on {nameof(CanyonStormReminder)}", title: "Internal Server Error");
        }
    }

    [HttpGet("train-start")]
    public async Task<IActionResult> TrainStartReminder(
        [FromQuery] string key,
        [FromQuery] int trainNumber = 1)
    {
        try
        {
            if (key != _discordWebhookOptions.ApiKey)
            {
                return Unauthorized();
            }

            if (trainNumber is not (1 or 2))
            {
                return BadRequest("Invalid trainNumber. Allowed values are 1 or 2.");
            }

            var jsonBody = GetTrainStartContent(trainNumber);

            var response = await SendToDiscordWebhook(_discordWebhookOptions.TrainChannelUrl, jsonBody);

            return response.IsSuccessStatusCode
                ? Accepted()
                : Problem(statusCode: (int)response.StatusCode,
                    detail: $"Error posting to webhook: {response.ReasonPhrase}",
                    title: "Webhook Error");
        }
        catch (Exception e)
        {
            logger.LogError(e, "{ExceptionMessage}", e.Message);
            return Problem(statusCode: StatusCodes.Status500InternalServerError,
                detail: $"Error on {nameof(TrainStartReminder)}", title: "Internal Server Error");
        }
    }

    [HttpGet("train-departure")]
    public async Task<IActionResult> TrainDepartureReminder(
        [FromQuery] string key,
        [FromQuery] int trainNumber = 1)
    {
        try
        {
            if (key != _discordWebhookOptions.ApiKey)
            {
                return Unauthorized();
            }

            if (trainNumber is not (1 or 2))
            {
                return BadRequest("Invalid trainNumber. Allowed values are 1 or 2.");
            }

            var jsonBody = GetTrainDepartureContent(trainNumber);

            var response = await SendToDiscordWebhook(_discordWebhookOptions.TrainChannelUrl, jsonBody);

            return response.IsSuccessStatusCode
                ? Accepted()
                : Problem(statusCode: (int)response.StatusCode,
                    detail: $"Error posting to webhook: {response.ReasonPhrase}",
                    title: "Webhook Error");
        }
        catch (Exception e)
        {
            logger.LogError(e, "{ExceptionMessage}", e.Message);
            return Problem(statusCode: StatusCodes.Status500InternalServerError,
                detail: $"Error on {nameof(TrainDepartureReminder)}", title: "Internal Server Error");
        }
    }

    [HttpGet("shiny-servers")]
    public async Task<IActionResult> ShinyServerService([FromQuery] string key)
    {
        try
        {
            if (key != _discordWebhookOptions.ApiKey)
            {
                return Unauthorized();
            }

            var shinyServersToday = await shinyServerRepository.GetShinyServersForTodayAsync();
            var jsonBody = GetShinyEmbedContent(shinyServersToday);
            var response = await SendToDiscordWebhook(_discordWebhookOptions.ShinyTaskChannelUrl, jsonBody);
            return response.IsSuccessStatusCode
                ? Accepted()
                : Problem(statusCode: (int)response.StatusCode,
                    detail: $"Error posting to webhook: {response.ReasonPhrase}",
                    title: "Webhook Error");

        }
        catch (Exception e)
        {
            logger.LogError(e, "{ExceptionMessage}", e.Message);
            return Problem(statusCode: StatusCodes.Status500InternalServerError,
                detail: $"Error on {nameof(ShinyServerService)}", title: "Internal Server Error");
        }
    }

    private static bool ShouldEventBeExecuted(DateTime startDate)
    {
        var days = (DateTime.Today - startDate).Days;
        return days >= 0 && days % 3 == 0;
    }

    private async Task<HttpResponseMessage> SendToDiscordWebhook(string url, string jsonBody)
    {
        return await httpClient.PostAsync(url, GetStringContent(jsonBody));
    }

    private static StringContent GetStringContent(string jsonBody)
    {
        return new StringContent(jsonBody, Encoding.UTF8, "application/json");
    }

    private static string GetShinyEmbedContent(List<ShinyServerDto> servers)
    {
        var formattedDate = DateTime.Now.ToString("dd.MM.yyyy");

        var serverList = servers
            .OrderBy(s => s.ServerNumber)
            .Select(s => $"🔸 **Server {s.ServerNumber}**")
            .ToList();

        var serverField = serverList.Any()
            ? string.Join("\\n", serverList)
            : "_No shiny servers available today._";

        return $$"""
                 {
                   "embeds": [
                     {
                       "title": "✨ Shiny Task Service",
                       "description": "Good morning, Shiny hunters! ☀️\nHere are the servers where you can find **Shiny Tasks** today.\nIf you discover a Shiny Task during your runs, please share it in the chat so everyone can benefit! ✨",
                       "color": 16098851,
                       "fields": [
                         {
                           "name": "📅 Date",
                           "value": "{{formattedDate}}",
                           "inline": true
                         },
                         {
                           "name": "💠 Today’s Shiny Servers",
                           "value": "{{serverField}}"
                         }
                       ],
                       "footer": {
                         "text": "Shiny Task Service – Delivered fresh every morning ✨"
                       }
                     }
                   ]
                 }
                 """;
    }

    private static string GetMarshalContent()
    {
        return """

               {
                 "content": "@everyone",
                 "embeds": [
                   {
                     "title": "🛡️ Incoming: Marshal Event",
                     "description": "This is your 15-minute warning. The **Marshal** alliance event is almost here.\n\nGear up, gather your squad, and get ready to make your mark.\n\nI’m just the messenger – but victory? That’s on you.",
                     "color": 16098851,
                     "footer": {
                       "text": "Marshal begins soon. Be ready."
                     }
                   }
                 ]
               }
               """;
    }

    private static string GetZombieSiegeContent(int zombieLevel, int baseLevel)
    {
        return $$"""

                 {
                   "content": "@everyone",
                   "embeds": [
                     {
                       "title": "🧟‍♂️ Zombie Siege Level {{zombieLevel}} begins in 15 minutes!",
                       "description": "**Bases level {{baseLevel}} and above will be attacked.**\nMan your walls – **shields won't help you!**\n\nGet ready, commanders. The undead are closing in…",
                       "color": 15158332,
                       "footer": {
                         "text": "Zombie Siege – Defend your base!"
                       }
                     }
                   ]
                 }
                 """;
    }

    private static string GetDesertStormContent(string team)
    {
        return $$"""

               {
                 "content": "@everyone",
                 "embeds": [
                   {
                     "title": "🌪️ Desert Storm for Team {{team}} starts in 15 minutes!",
                     "description": "Team {{team}} **All registered players must be on time.**\nBackup players – stay alert and be ready to step in if needed.\n\nStick to the battle plan, stay focused, and let’s give it our best.\n\n_We fight as one – from first wave to final push._",
                     "color": 15844367,
                     "footer": {
                       "text": "Desert Storm – Stay sharp and coordinated."
                     }
                   }
                 ]
               }
               """;
    }

    private static string GetTrainStartContent(int trainNumber)
    {
        return $$"""
                 {
                   "content": "@everyone",
                   "embeds": [
                     {
                       "title": "🚆 Train {{trainNumber}} assignment incoming",
                       "description": "**Train {{trainNumber}}** will be assigned shortly.\n\nOnce it's live, you’ll have **4 hours** to apply.\nSpots will be distributed **randomly** among all applicants.\n\nPlease make sure to apply within the time window.",
                       "color": 3447003,
                       "footer": {
                         "text": "Train {{trainNumber}} – 4 hours to apply after assignment."
                       }
                     }
                   ]
                 }
                 """;
    }

    private static string GetTrainDepartureContent(int trainNumber)
    {
        return $$"""
                 {
                   "content": "@everyone",
                   "embeds": [
                     {
                       "title": "⏳ Final reminder – Train {{trainNumber}} applications closing soon!",
                       "description": "Only a short time left to apply for **Train {{trainNumber}}**.\n\nIf you haven't submitted your application yet, do it now.\n\nOnce the window closes, no more entries will be accepted.",
                       "color": 15105570,
                       "footer": {
                         "text": "Train {{trainNumber}} – Last chance to apply."
                       }
                     }
                   ]
                 }
                 """;
    }

    private static string GetDesertBrawlContent(string team)
    {
        return $$"""
                 {
                   "content": "@everyone",
                   "embeds": [
                     {
                       "title": "🦂 Desert Brawl for Team {{team}} starts in 15 minutes!",
                       "description": "Team {{team}} — **Starting players must be online and ready.**\nSubstitute players, stay alert and be ready to step in instantly if needed.\n\nKeep comms clear, support your teammates, and play with focus.\n\n_It’s time to bring the heat — every play matters._",
                       "color": 16753920,
                       "footer": {
                         "text": "Desert Brawl – Stay sharp, stay ready."
                       }
                     }
                   ]
                 }
                 """;
    }

    private static string GetCanyonStormContent(string team)
    {
        return $$"""
                 {
                   "content": "@everyone",
                   "embeds": [
                     {
                       "title": "🌪 Canyon Storm Battlefield for Team {{team}} starts in 15 minutes!",
                       "description": "Team {{team}} — **get ready!**\nAll registered players are expected to join and be battle-ready.\n\nThe storm is approaching fast — gear up, focus, and prepare to fight as one.\n\n_No delays, no excuses — it’s time to show your strength._",
                       "color": 15158332,
                       "footer": {
                         "text": "Canyon Storm – Be ready when the wind rises."
                       }
                     }
                   ]
                 }
                 """;
    }
}