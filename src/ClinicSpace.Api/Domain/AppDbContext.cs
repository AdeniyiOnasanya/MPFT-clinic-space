using ClinicSpace.Api.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace ClinicSpace.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Region> Regions => Set<Region>();
    public DbSet<Site> Sites => Set<Site>();
    public DbSet<Building> Buildings => Set<Building>();
    public DbSet<ClinicSpaceRequest> Requests => Set<ClinicSpaceRequest>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Audit timestamps are written as UTC. This marks them as UTC again when
        // they are read back, so the API sends them with a trailing "Z".
        var utc = new ValueConverter<DateTime, DateTime>(
            v => v,
            v => DateTime.SpecifyKind(v, DateTimeKind.Utc));

        modelBuilder.Entity<User>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(200);
            e.Property(x => x.Email).HasMaxLength(254);
            e.HasIndex(x => x.Email).IsUnique();
            e.Property(x => x.Role).HasConversion<string>().HasMaxLength(20);
        });

        modelBuilder.Entity<Region>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(100);
            e.HasIndex(x => x.Name).IsUnique();
        });

        modelBuilder.Entity<Site>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(150);
            e.HasIndex(x => new { x.RegionId, x.Name }).IsUnique();
            e.HasOne(x => x.Region).WithMany(r => r.Sites)
                .HasForeignKey(x => x.RegionId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Building>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(150);
            e.HasIndex(x => new { x.SiteId, x.Name }).IsUnique();
            e.HasOne(x => x.Site).WithMany(s => s.Buildings)
                .HasForeignKey(x => x.SiteId).OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ClinicSpaceRequest>(e =>
        {
            e.ToTable("Requests");
            e.Property(x => x.CostCode).HasMaxLength(50);
            e.Property(x => x.BudgetHolderName).HasMaxLength(200);
            e.Property(x => x.BudgetHolderEmail).HasMaxLength(254);
            e.Property(x => x.AdditionalRequirements).HasMaxLength(500);
            e.Property(x => x.DecisionReason).HasMaxLength(500);
            e.Property(x => x.Status).HasConversion<string>().HasMaxLength(20);
            e.HasIndex(x => x.Status);

            e.Property(x => x.TermsAcceptedAt).HasConversion(utc);
            e.Property(x => x.CreatedAt).HasConversion(utc);
            e.Property(x => x.UpdatedAt).HasConversion(utc);
            e.Property(x => x.DecidedAt).HasConversion(utc);

            e.HasOne(x => x.Requester).WithMany()
                .HasForeignKey(x => x.RequesterId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.DecidedBy).WithMany()
                .HasForeignKey(x => x.DecidedById).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(x => x.Building).WithMany()
                .HasForeignKey(x => x.BuildingId).OnDelete(DeleteBehavior.Restrict);
        });
    }
}