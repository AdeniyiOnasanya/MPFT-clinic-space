namespace ClinicSpace.Api.Domain;

public class Region
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public List<Site> Sites { get; set; } = [];
}

public class Site
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public int RegionId { get; set; }
    public Region Region { get; set; } = null!;
    public List<Building> Buildings { get; set; } = [];
}

public class Building
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public int SiteId { get; set; }
    public Site Site { get; set; } = null!;
}