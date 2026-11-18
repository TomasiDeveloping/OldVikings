namespace OldVikings.Api.Interfaces;

public interface IPasswordService
{
    Task<(string AccessPassword, int PasswordVersion)> GetSettingsAsync();

    Task UpdatePasswordAsync(string newPassword);
}