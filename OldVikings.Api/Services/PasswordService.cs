using Microsoft.EntityFrameworkCore;
using OldVikings.Api.Database;
using OldVikings.Api.Helper;
using OldVikings.Api.Interfaces;
using OldVikings.Api.Database.Entities;

namespace OldVikings.Api.Services;

public class PasswordService(OldVikingsContext dbContext, IConfiguration configuration) : IPasswordService
{
    private readonly string _encryptionKey = configuration["Security:EncryptionKey"] ?? throw new InvalidOperationException("EncryptionKey is missing in configuration!");
    public async Task<(string AccessPassword, int PasswordVersion)> GetSettingsAsync()
    {
        var entity = await dbContext.MemberPasswords.FirstOrDefaultAsync() ?? throw new Exception("Member Password not found");

        var decryptedPassword = AesEncryptionHelper.Decrypt(entity.EncryptedPassword, _encryptionKey);

        return (decryptedPassword, entity.PasswordVersion);
    }

    public async Task UpdatePasswordAsync(string newPassword)
    {
        var entity = await dbContext.MemberPasswords.FirstOrDefaultAsync();

        var encrypted = AesEncryptionHelper.Encrypt(newPassword, _encryptionKey);

        if (entity is null)
        {
            await dbContext.MemberPasswords.AddAsync(new MemberPassword
            {
                EncryptedPassword = encrypted,
                Id = Guid.CreateVersion7(),
                PasswordVersion = 1
            });
        }
        else
        {
            entity.EncryptedPassword = encrypted;
            entity.PasswordVersion++;
        }

        await dbContext.SaveChangesAsync();
    }
}