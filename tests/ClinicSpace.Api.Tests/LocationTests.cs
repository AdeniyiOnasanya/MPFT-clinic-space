using System.Net.Http.Json;
using System.Text.Json;

namespace ClinicSpace.Api.Tests;

public class LocationTests : ApiTestBase
{
    [Fact]
    public async Task Regions_returns_all_eleven_in_name_order()
    {
        var client = await RequesterAsync();

        var regions = await client.GetFromJsonAsync<JsonElement[]>("/api/locations/regions");

        Assert.Equal(11, regions!.Length);
        Assert.Equal("Derbyshire", regions[0].GetProperty("name").GetString());
    }

    [Fact]
    public async Task Sites_and_buildings_follow_the_selected_parent()
    {
        var client = await RequesterAsync();
        var regions = await client.GetFromJsonAsync<JsonElement[]>("/api/locations/regions");
        var staffordshire = regions!.Single(r => r.GetProperty("name").GetString() == "Staffordshire");

        var sites = await client.GetFromJsonAsync<JsonElement[]>(
            $"/api/locations/regions/{staffordshire.GetProperty("id").GetInt32()}/sites");
        var cannock = sites!.Single(s => s.GetProperty("name").GetString() == "Cannock Wellbeing Campus");
        var buildings = await client.GetFromJsonAsync<JsonElement[]>(
            $"/api/locations/sites/{cannock.GetProperty("id").GetInt32()}/buildings");

        Assert.Equal(2, sites!.Length);
        Assert.Equal(
            new[] { "Cedar House", "Hawthorn House" },
            buildings!.Select(b => b.GetProperty("name").GetString()).ToArray());
    }

    [Fact]
    public async Task Locations_need_a_signed_in_user()
    {
        var client = Factory.CreateClient();

        var response = await client.GetAsync("/api/locations/regions");

        Assert.Equal(System.Net.HttpStatusCode.Unauthorized, response.StatusCode);
    }
}