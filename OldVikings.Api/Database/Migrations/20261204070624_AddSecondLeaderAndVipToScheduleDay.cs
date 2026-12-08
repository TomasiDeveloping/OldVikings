using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace OldVikings.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddSecondLeaderAndVipToScheduleDay : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "LeaderPlayerId",
                table: "WeeklyScheduleDays",
                newName: "Leader1PlayerId");

            migrationBuilder.RenameColumn(
                name: "VipPlayerId",
                table: "WeeklyScheduleDays",
                newName: "Vip1PlayerId");

            migrationBuilder.AddColumn<Guid>(
                name: "Leader2PlayerId",
                table: "WeeklyScheduleDays",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "Vip2PlayerId",
                table: "WeeklyScheduleDays",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_WeeklyScheduleDays_Leader2PlayerId",
                table: "WeeklyScheduleDays",
                column: "Leader2PlayerId");

            migrationBuilder.CreateIndex(
                name: "IX_WeeklyScheduleDays_Vip2PlayerId",
                table: "WeeklyScheduleDays",
                column: "Vip2PlayerId");

            migrationBuilder.AddForeignKey(
                name: "FK_WeeklyScheduleDays_Players_Leader2PlayerId",
                table: "WeeklyScheduleDays",
                column: "Leader2PlayerId",
                principalTable: "Players",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_WeeklyScheduleDays_Players_Vip2PlayerId",
                table: "WeeklyScheduleDays",
                column: "Vip2PlayerId",
                principalTable: "Players",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_WeeklyScheduleDays_Players_Leader2PlayerId",
                table: "WeeklyScheduleDays");

            migrationBuilder.DropForeignKey(
                name: "FK_WeeklyScheduleDays_Players_Vip2PlayerId",
                table: "WeeklyScheduleDays");

            migrationBuilder.DropIndex(
                name: "IX_WeeklyScheduleDays_Leader2PlayerId",
                table: "WeeklyScheduleDays");

            migrationBuilder.DropIndex(
                name: "IX_WeeklyScheduleDays_Vip2PlayerId",
                table: "WeeklyScheduleDays");

            migrationBuilder.DropColumn(
                name: "Leader2PlayerId",
                table: "WeeklyScheduleDays");

            migrationBuilder.DropColumn(
                name: "Vip2PlayerId",
                table: "WeeklyScheduleDays");

            migrationBuilder.RenameColumn(
                name: "Leader1PlayerId",
                table: "WeeklyScheduleDays",
                newName: "LeaderPlayerId");

            migrationBuilder.RenameColumn(
                name: "Vip1PlayerId",
                table: "WeeklyScheduleDays",
                newName: "VipPlayerId");
        }
    }
}