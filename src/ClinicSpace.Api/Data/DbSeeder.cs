using ClinicSpace.Api.Domain;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace ClinicSpace.Api.Data;

public static class DbSeeder
{
    /// <summary>Adds locations and users if the tables are empty. Safe to run on every start.</summary>
    public static async Task SeedAsync(AppDbContext db)
    {
        if (!await db.Regions.AnyAsync())
        {
            foreach (var regionRows in SeedData.Locations.GroupBy(l => l.Region))
            {
                var region = new Region { Name = regionRows.Key };
                foreach (var siteRows in regionRows.GroupBy(l => l.Site))
                {
                    var site = new Site { Name = siteRows.Key };
                    site.Buildings.AddRange(siteRows.Select(l => new Building { Name = l.Building }));
                    region.Sites.Add(site);
                }
                db.Regions.Add(region);
            }
        }

        if (!await db.Users.AnyAsync())
        {
            var hasher = new PasswordHasher<User>();
            foreach (var row in SeedData.Users)
            {
                var user = new User { Name = row.Name, Email = row.Email, Role = row.Role };
                user.PasswordHash = hasher.HashPassword(user, row.Password);
                db.Users.Add(user);
            }
        }

        await db.SaveChangesAsync();
    }
}