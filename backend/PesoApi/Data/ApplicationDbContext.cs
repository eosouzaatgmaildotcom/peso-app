using Microsoft.EntityFrameworkCore;
using PesoApi.Models;

namespace PesoApi.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<PesoRegistro> PesoRegistros { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure PesoRegistro entity
        modelBuilder.Entity<PesoRegistro>(entity =>
        {
            entity.HasKey(e => e.Data);
            entity.Property(e => e.Data)
                .HasMaxLength(10); // YYYY-MM-DD

            entity.Property(e => e.Peso)
                .HasPrecision(5, 2); // 5 total digits, 2 decimal places

            entity.Property(e => e.DataCriacao)
                .HasDefaultValueSql("GETUTCDATE()"); // SQL Server
            // For PostgreSQL: HasDefaultValueSql("now()")
        });
    }
}
