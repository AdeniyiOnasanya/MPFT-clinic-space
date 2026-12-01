using ClinicSpace.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicSpace.Api.Features.Locations;

public record LocationDto(int Id, string Name);

[ApiController]
[Route("api/locations")]
public class LocationsController(AppDbContext db) : ControllerBase
{
    [HttpGet("regions")]
    public Task<List<LocationDto>> Regions() =>
        db.Regions
            .OrderBy(r => r.Name)
            .Select(r => new LocationDto(r.Id, r.Name))
            .ToListAsync();

    [HttpGet("regions/{regionId:int}/sites")]
    public Task<List<LocationDto>> Sites(int regionId) =>
        db.Sites
            .Where(s => s.RegionId == regionId)
            .OrderBy(s => s.Name)
            .Select(s => new LocationDto(s.Id, s.Name))
            .ToListAsync();

    [HttpGet("sites/{siteId:int}/buildings")]
    public Task<List<LocationDto>> Buildings(int siteId) =>
        db.Buildings
            .Where(b => b.SiteId == siteId)
            .OrderBy(b => b.Name)
            .Select(b => new LocationDto(b.Id, b.Name))
            .ToListAsync();
}