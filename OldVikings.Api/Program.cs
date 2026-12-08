using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using OldVikings.Api.Classes;
using OldVikings.Api.Database;
using OldVikings.Api.Interfaces;
using OldVikings.Api.Profiles;
using OldVikings.Api.Repositories;
using OldVikings.Api.Services;
using Serilog;

Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    Log.Information("Starting OldVikings API . . .");
    var builder = WebApplication.CreateBuilder(args);

    // Add services to the container.

    builder.Services.AddSerilog(options => { options.ReadFrom.Configuration(builder.Configuration); });

    builder.Services.AddControllers();

    builder.Services.AddMemoryCache();

    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen();

    builder.Services.AddHttpClient();

    builder.Services.AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
    }).AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["JwtSettings:Issuer"],
            ValidAudience = builder.Configuration["JwtSettings:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                System.Text.Encoding.UTF8.GetBytes(builder.Configuration["JwtSettings:SecretKey"]!))
        };
    });

    builder.Services.AddAuthorization();

    builder.Services.Configure<DiscordWebhookOptions>(builder.Configuration.GetSection("Discord:Webhooks"));

    builder.Services.Configure<EventStartDay>(builder.Configuration.GetSection("EventStarDay"));

    builder.Services.Configure<DiscordBotOptions>(builder.Configuration.GetSection("Discord:Bot"));

    builder.Services.Configure<JwtSettings>(builder.Configuration.GetSection("JwtSettings"));

    builder.Services.Configure<R4Settings>(builder.Configuration.GetSection("R4Settings"));

    builder.Services.AddDbContext<OldVikingsContext>(options =>
    {
        options.UseSqlServer(builder.Configuration.GetConnectionString("OldVikings"));
    });

    builder.Services.AddAutoMapper(options =>
    {
        options.AddProfile<GreetingProfile>(); 
        options.AddProfile<R4RoleProfile>(); 
        options.AddProfile<ShinyServerProfile>();
        options.AddProfile<FeedbackProfile>();
        options.AddProfile<FeedbackHistoryProfile>();
        options.AddProfile<TrainProfile>();
    });

    builder.Services.AddScoped<IGreetingRepository, GreetingRepository>();
    builder.Services.AddScoped<IR4RoleRepository, R4RoleRepository>();
    builder.Services.AddScoped<IR4PlayerRepository, R4PlayerRepository>();
    builder.Services.AddTransient<ITranslateService, TranslateService>();
    builder.Services.AddScoped<IShinyServerRepository, ShinyServerRepository>();
    builder.Services.AddTransient<ITrainGuideRepository, TrainGuideRepository>();
    builder.Services.AddScoped<IPlayerRepository, PlayerRepository>();
    builder.Services.AddScoped<IPoolRepository, PoolRepository>();
    builder.Services.AddScoped<IScheduleRepository, ScheduleRepository>();
    builder.Services.AddScoped<WeeklyPlanService>();
    builder.Services.AddScoped<IFeedbackRepository,FeedbackRepository>();
    builder.Services.AddScoped<DiscordFeedbackSender>();
    builder.Services.AddScoped<IFeedbackHistoryRepository, FeedbackHistoryRepository>();
    builder.Services.AddTransient<IJwtService, JwtService>();
    builder.Services.AddScoped<ITrainRepository, TrainRepository>();
    builder.Services.AddScoped<IPasswordService, PasswordService>();
    builder.Services.AddScoped<IScheduleImageService, ScheduleImageService>();

    //builder.Services.AddQuartz(options =>
    //{
    //    var jobKey = JobKey.Create(nameof(DailyRotationJob));
    //    options.AddJob<DailyRotationJob>(jobKey).AddTrigger(trigger =>
    //    {
    //        trigger.ForJob(jobKey)
    //            .WithCronSchedule("0 1 0,3 * * ?");
    //    });
    //});

    //builder.Services.AddQuartzHostedService(options => options.WaitForJobsToComplete = true);

    var app = builder.Build();

    app.UseDefaultFiles();
    app.UseStaticFiles(new StaticFileOptions
    {
        OnPrepareResponse = ctx =>
        {
            var path = ctx.File.PhysicalPath;

            if (path != null && path.EndsWith("index.html"))
            {
                ctx.Context.Response.Headers.Append("Cache-Control", "no-cache, no-store, must-revalidate");
                ctx.Context.Response.Headers.Append("Pragma", "no-cache");
                ctx.Context.Response.Headers.Append("Expires", "0");
            }
            else if (path != null && path.EndsWith(".json"))
            {
                ctx.Context.Response.Headers.Append("Cache-Control", "no-cache");
            }
            else
            {
                ctx.Context.Response.Headers.Append("Cache-Control", "public,max-age=31536000,immutable");
            }
        }
    });

    // Configure the HTTP request pipeline.
    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI();
    }

    app.UseHttpsRedirection();

    app.UseAuthentication();
    app.UseAuthorization();


    app.UseCors(options =>
    {
        options.AllowAnyHeader();
        options.AllowAnyMethod();
        options.AllowAnyOrigin();
    });

    app.MapControllers();

    app.MapFallbackToFile("index.html");

    app.Run();

}
catch (Exception e)
{
    Log.Fatal(e, e.Message);
}
finally
{
    Log.CloseAndFlush();
}

