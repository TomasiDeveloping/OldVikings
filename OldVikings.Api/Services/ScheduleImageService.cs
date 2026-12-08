using OldVikings.Api.Dto;
using OldVikings.Api.Interfaces;
using SkiaSharp;
using System.Globalization;

namespace OldVikings.Api.Services;

public class ScheduleImageService(IScheduleRepository scheduleRepository) : IScheduleImageService
{
    public async Task<byte[]> CreateCurrentWeekScheduleImageAsync(
        TimeOnly start1Utc,
        TimeOnly start2Utc,
        CancellationToken cancellationToken = default)
    {
        // Load the latest weekly schedule from the repository
        var schedule = await scheduleRepository.GetLatestWeekAsync(cancellationToken);

        return schedule is null
            ? throw new ApplicationException("Current week schedule not found.")
            : RenderPng(schedule, start1Utc, start2Utc);
    }

    private static byte[] RenderPng(
        WeeklyScheduleDto schedule,
        TimeOnly start1Utc,
        TimeOnly start2Utc)
    {
        // Sort days chronologically from Monday to Sunday
        var orderedDays = schedule.Days
            .OrderBy(d => d.Date)
            .ToList();

        // Resolve ISO week number from the first scheduled day or fallback to current UTC date
        var referenceDate = orderedDays.FirstOrDefault()?.Date
                            ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var weekNumber = ISOWeek.GetWeekOfYear(referenceDate.ToDateTime(TimeOnly.MinValue));

        // Calculate canvas dimensions dynamically based on the number of scheduled days
        const int width = 1040;
        const int headerHeight = 175;
        const int dayBlockHeight = 116;
        var height = headerHeight + Math.Max(orderedDays.Count, 1) * dayBlockHeight + 40;

        using var surface = SKSurface.Create(new SKImageInfo(width, height));
        var canvas = surface.Canvas;

        // Fill dark slate background
        canvas.Clear(new SKColor(15, 18, 24));

        // Top banner with crimson-to-dark gradient
        var bannerRect = SKRect.Create(0, 0, width, headerHeight);
        using var bannerPaint = new SKPaint();
        bannerPaint.IsAntialias = true;
        bannerPaint.Shader = SKShader.CreateLinearGradient(
            new SKPoint(0, 0),
            new SKPoint(width, headerHeight),
            [new SKColor(145, 22, 26), new SKColor(42, 14, 18)],
            null,
            SKShaderTileMode.Clamp);

        // Gold accent stripe under the header
        using var goldAccentPaint = new SKPaint();
        goldAccentPaint.Color = new SKColor(224, 166, 56);
        goldAccentPaint.Style = SKPaintStyle.Fill;
        goldAccentPaint.IsAntialias = true;

        // Day card fill, border, and left crimson accent bar
        using var cardPaint = new SKPaint();
        cardPaint.Color = new SKColor(24, 29, 39);
        cardPaint.Style = SKPaintStyle.Fill;
        cardPaint.IsAntialias = true;

        using var cardBorderPaint = new SKPaint();
        cardBorderPaint.Color = new SKColor(52, 60, 76);
        cardBorderPaint.Style = SKPaintStyle.Stroke;
        cardBorderPaint.StrokeWidth = 1.5f;
        cardBorderPaint.IsAntialias = true;

        using var crimsonBarPaint = new SKPaint();
        crimsonBarPaint.Color = new SKColor(208, 42, 46);
        crimsonBarPaint.Style = SKPaintStyle.Fill;
        crimsonBarPaint.IsAntialias = true;

        // Pill/badge background paints
        using var weekPillPaint = new SKPaint();
        weekPillPaint.Color = new SKColor(224, 166, 56);
        weekPillPaint.Style = SKPaintStyle.Fill;
        weekPillPaint.IsAntialias = true;

        using var timePillPaint = new SKPaint();
        timePillPaint.Color = new SKColor(255, 255, 255, 24);
        timePillPaint.Style = SKPaintStyle.Fill;
        timePillPaint.IsAntialias = true;

        // Paints and fonts for header and day rows (SkiaSharp 3.x uses SKFont for sizing)
        using var titlePaint = new SKPaint();
        titlePaint.Color = SKColors.White;
        titlePaint.IsAntialias = true;
        using var titleFont = new SKFont(SKTypeface.FromFamilyName(null, SKFontStyle.Bold), 40);

        using var weekTextPaint = new SKPaint();
        weekTextPaint.Color = new SKColor(20, 22, 28);
        weekTextPaint.IsAntialias = true;
        using var weekFont = new SKFont(SKTypeface.FromFamilyName(null, SKFontStyle.Bold), 21);

        using var subtitlePaint = new SKPaint();
        subtitlePaint.Color = new SKColor(235, 238, 245);
        subtitlePaint.IsAntialias = true;
        using var subtitleFont = new SKFont(SKTypeface.Default, 20);

        using var dayTitlePaint = new SKPaint();
        dayTitlePaint.Color = SKColors.White;
        dayTitlePaint.IsAntialias = true;
        using var dayFont = new SKFont(SKTypeface.FromFamilyName(null, SKFontStyle.Bold), 22);

        using var datePaint = new SKPaint();
        datePaint.Color = new SKColor(156, 166, 186);
        datePaint.IsAntialias = true;
        using var dateFont = new SKFont(SKTypeface.Default, 19);

        using var slotLabelPaint = new SKPaint();
        slotLabelPaint.Color = new SKColor(235, 174, 62);
        slotLabelPaint.IsAntialias = true;
        using var slotLabelFont = new SKFont(SKTypeface.FromFamilyName(null, SKFontStyle.Bold), 19);

        using var playerTextPaint = new SKPaint();
        playerTextPaint.Color = new SKColor(226, 232, 242);
        playerTextPaint.IsAntialias = true;
        using var playerFont = new SKFont(SKTypeface.Default, 19);

        // Render header banner and gold bottom divider
        canvas.DrawRect(bannerRect, bannerPaint);
        canvas.DrawRect(0, headerHeight - 4, width, 4, goldAccentPaint);

        // Alliance title and week badge
        canvas.DrawText("OLD VIKINGS", 36, 66, SKTextAlign.Left, titleFont, titlePaint);

        var weekLabel = $"WEEK {weekNumber}";
        var weekWidth = weekFont.MeasureText(weekLabel);
        var weekPill = SKRect.Create(315, 35, weekWidth + 32, 38);
        canvas.DrawRoundRect(weekPill, 8, 8, weekPillPaint);
        canvas.DrawText(weekLabel, weekPill.MidX, 61, SKTextAlign.Center, weekFont, weekTextPaint);

        // Schedule subtitle and UTC start time pills
        canvas.DrawText("WEEKLY SCHEDULE  •  VI5 ALLIANCE", 36, 104, SKTextAlign.Left, subtitleFont, subtitlePaint);

        var s1Text = $"Start 1: {start1Utc:HH:mm} UTC";
        var s1Width = subtitleFont.MeasureText(s1Text);
        var s1Pill = SKRect.Create(36, 120, s1Width + 28, 34);
        canvas.DrawRoundRect(s1Pill, 7, 7, timePillPaint);
        canvas.DrawText(s1Text, s1Pill.MidX, 143, SKTextAlign.Center, subtitleFont, subtitlePaint);

        var s2Text = $"Start 2: {start2Utc:HH:mm} UTC";
        var s2Width = subtitleFont.MeasureText(s2Text);
        var s2Pill = SKRect.Create(s1Pill.Right + 14, 120, s2Width + 28, 34);
        canvas.DrawRoundRect(s2Pill, 7, 7, timePillPaint);
        canvas.DrawText(s2Text, s2Pill.MidX, 143, SKTextAlign.Center, subtitleFont, subtitlePaint);

        // Render one card per scheduled day
        var culture = new CultureInfo("en-US");
        var currentY = headerHeight + 20;

        foreach (var day in orderedDays)
        {
            var cardRect = SKRect.Create(28, currentY, width - 56, dayBlockHeight - 12);
            canvas.DrawRoundRect(cardRect, 12, 12, cardPaint);
            canvas.DrawRoundRect(cardRect, 12, 12, cardBorderPaint);

            // Left crimson accent bar
            canvas.DrawRoundRect(SKRect.Create(28, currentY, 8, dayBlockHeight - 12), 4, 4, crimsonBarPaint);

            // Day name and formatted date
            var dayName = day.Date.ToString("dddd", culture).ToUpperInvariant();
            var dateText = day.Date.ToString("MMM dd, yyyy", culture);

            canvas.DrawText(dayName, 54, currentY + 35, SKTextAlign.Left, dayFont, dayTitlePaint);
            var dayNameWidth = dayFont.MeasureText(dayName);
            canvas.DrawText($"  {dateText}", 54 + dayNameWidth, currentY + 35, SKTextAlign.Left, dateFont, datePaint);

            // Format assigned players
            var leader1 = FormatPlayer(day.Leader1Player);
            var vip1 = FormatPlayer(day.Vip1Player);
            var leader2 = FormatPlayer(day.Leader2Player);
            var vip2 = FormatPlayer(day.Vip2Player);

            // Start 1 row (Conductor + VIP)
            canvas.DrawText(
                $"Start 1 ({start1Utc:HH:mm} UTC)",
                54,
                currentY + 66,
                SKTextAlign.Left,
                slotLabelFont,
                slotLabelPaint);
            canvas.DrawText(
                $"Conductor: {leader1}    |    VIP: {vip1}",
                285,
                currentY + 66,
                SKTextAlign.Left,
                playerFont,
                playerTextPaint);

            // Start 2 row (Conductor + VIP)
            canvas.DrawText(
                $"Start 2 ({start2Utc:HH:mm} UTC)",
                54,
                currentY + 95,
                SKTextAlign.Left,
                slotLabelFont,
                slotLabelPaint);
            canvas.DrawText(
                $"Conductor: {leader2}    |    VIP: {vip2}",
                285,
                currentY + 95,
                SKTextAlign.Left,
                playerFont,
                playerTextPaint);

            currentY += dayBlockHeight;
        }

        // Encode final canvas into PNG bytes
        using var image = surface.Snapshot();
        using var encoded = image.Encode(SKEncodedImageFormat.Png, 100);
        return encoded.ToArray();
    }

    private static string FormatPlayer(string? player) =>
        string.IsNullOrWhiteSpace(player) ? "-" : player.Trim();
}