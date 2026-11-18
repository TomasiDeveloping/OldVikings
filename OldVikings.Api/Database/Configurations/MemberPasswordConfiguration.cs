using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using OldVikings.Api.Database.Entities;

namespace OldVikings.Api.Database.Configurations;

public class MemberPasswordConfiguration : IEntityTypeConfiguration<MemberPassword>
{
    public void Configure(EntityTypeBuilder<MemberPassword> builder)
    {
        builder.HasKey(mp => mp.Id);

        builder.Property(mp => mp.EncryptedPassword)
            .IsRequired()
            .HasMaxLength(500);

        builder.Property(mp => mp.PasswordVersion)
            .IsRequired();
    }
}