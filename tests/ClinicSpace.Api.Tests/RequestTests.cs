using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace ClinicSpace.Api.Tests;

public class RequestTests : ApiTestBase
{
    [Fact]
    public async Task Requester_can_create_a_request_and_it_is_Submitted()
    {
        var client = await RequesterAsync();

        var response = await client.PostAsJsonAsync("/api/requests", TestData.ValidRequest());

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Submitted", created.GetProperty("status").GetString());
        Assert.Equal("CS-000001", created.GetProperty("reference").GetString());
        Assert.Equal("Riley Green", created.GetProperty("requesterName").GetString());
        Assert.Equal("Alder House", created.GetProperty("building").GetString());
    }

    [Fact]
    public async Task Created_request_appears_in_My_requests()
    {
        var client = await RequesterAsync();
        await client.PostAsJsonAsync("/api/requests", TestData.ValidRequest());

        var mine = await client.GetFromJsonAsync<JsonElement[]>("/api/requests/mine");

        var request = Assert.Single(mine!);
        Assert.Equal("Submitted", request.GetProperty("status").GetString());
    }

    [Fact]
    public async Task My_requests_only_lists_the_callers_own_requests()
    {
        var other = await SignInAsync(OtherRequesterEmail, RequesterPassword);
        await other.PostAsJsonAsync("/api/requests", TestData.ValidRequest());
        var client = await RequesterAsync();

        var mine = await client.GetFromJsonAsync<JsonElement[]>("/api/requests/mine");

        Assert.Empty(mine!);
    }

    [Theory]
    [InlineData("costCode", "", "CostCode")]
    [InlineData("budgetHolderName", "", "BudgetHolderName")]
    [InlineData("budgetHolderEmail", "not-an-email", "BudgetHolderEmail")]
    [InlineData("buildingId", 99999, "BuildingId")]
    [InlineData("termsAccepted", false, "TermsAccepted")]
    public async Task Invalid_field_returns_400_naming_the_field(string key, object value, string errorField)
    {
        var client = await RequesterAsync();
        var body = TestData.ValidRequest();
        body[key] = value;

        var response = await client.PostAsJsonAsync("/api/requests", body);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(TestData.HasError(problem, errorField), $"Expected an error for {errorField}");
    }

    [Fact]
    public async Task End_before_start_returns_400()
    {
        var client = await RequesterAsync();
        var body = TestData.ValidRequest();
        (body["startAt"], body["endAt"]) = (body["endAt"], body["startAt"]);

        var response = await client.PostAsJsonAsync("/api/requests", body);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(TestData.HasError(problem, "EndAt"));
    }

    [Fact]
    public async Task Start_in_the_past_returns_400()
    {
        var client = await RequesterAsync();
        var body = TestData.ValidRequest();
        body["startAt"] = DateTime.Today.AddDays(-2).ToString("yyyy-MM-ddTHH:mm:ss");

        var response = await client.PostAsJsonAsync("/api/requests", body);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(TestData.HasError(problem, "StartAt"));
    }

    [Fact]
    public async Task Administrator_cannot_create_a_request()
    {
        var client = await AdminAsync();

        var response = await client.PostAsJsonAsync("/api/requests", TestData.ValidRequest());

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Creating_a_request_needs_a_signed_in_user()
    {
        var client = Factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/requests", TestData.ValidRequest());

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Requester_cannot_view_another_requesters_request()
    {
        var other = await SignInAsync(OtherRequesterEmail, RequesterPassword);
        await other.PostAsJsonAsync("/api/requests", TestData.ValidRequest());
        var client = await RequesterAsync();

        var response = await client.GetAsync("/api/requests/1");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Owner_and_administrator_can_view_a_request()
    {
        var requester = await RequesterAsync();
        await requester.PostAsJsonAsync("/api/requests", TestData.ValidRequest());
        var admin = await AdminAsync();

        var asOwner = await requester.GetAsync("/api/requests/1");
        var asAdmin = await admin.GetAsync("/api/requests/1");

        Assert.Equal(HttpStatusCode.OK, asOwner.StatusCode);
        Assert.Equal(HttpStatusCode.OK, asAdmin.StatusCode);
    }
}