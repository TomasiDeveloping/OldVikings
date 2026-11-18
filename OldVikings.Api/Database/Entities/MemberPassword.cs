namespace OldVikings.Api.Database.Entities;

public class MemberPassword
{
    public Guid Id { get; set; }

    public required string EncryptedPassword { get; set; }

    public int PasswordVersion { get; set; }
}