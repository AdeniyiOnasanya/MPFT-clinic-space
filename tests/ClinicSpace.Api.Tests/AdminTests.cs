using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

namespace ClinicSpace.Api.Tests;

public class AdminTests : ApiTestBase
{
    private async Task<int> CreateRequestAsAsync(string email)
    {
        var client = await SignInAsync(email, RequesterPassword);
        var response = await client.PostAsJsonAsync("/api/requests", TestData.ValidRequest());
        response.EnsureSuccessStatusCode();
        var created = await response.Content.ReadFromJsonAsync<JsonElement>();
        return created.GetProperty("id").GetInt32();
    }

    [Fact]
    public async Task Administrator_sees_requests_from_all_requesters()
    {
        await CreateRequestAsAsync(RequesterEmail);
        await CreateRequestAsAsync(OtherRequesterEmail);
        var admin = await AdminAsync();

        var all = await admin.GetFromJsonAsync<JsonElement[]>("/api/admin/requests");

        Assert.Equal(2, all!.Length);
        Assert.Contains(all, r => r.GetProperty("requesterName").GetString() == "Riley Green");
        Assert.Contains(all, r => r.GetProperty("requesterName").GetString() == "Alex Evans");
    }

    [Fact]
    public async Task Requester_cannot_list_all_requests()
    {
        var client = await RequesterAsync();

        var response = await client.GetAsync("/api/admin/requests");

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task List_can_be_filtered_by_status_and_searched()
    {
        var first = await CreateRequestAsAsync(RequesterEmail);
        await CreateRequestAsAsync(OtherRequesterEmail);
        var admin = await AdminAsync();
        await admin.PostAsJsonAsync($"/api/admin/requests/{first}/decision", new { status = "Accepted" });

        var accepted = await admin.GetFromJsonAsync<JsonElement[]>("/api/admin/requests?status=Accepted");
        var byName = await admin.GetFromJsonAsync<JsonElement[]>("/api/admin/requests?search=alex");
        var byReference = await admin.GetFromJsonAsync<JsonElement[]>("/api/admin/requests?search=CS-000002");

        Assert.Equal("Riley Green", Assert.Single(accepted!).GetProperty("requesterName").GetString());
        Assert.Equal("Alex Evans", Assert.Single(byName!).GetProperty("requesterName").GetString());
        Assert.Equal("CS-000002", Assert.Single(byReference!).GetProperty("reference").GetString());
    }

    [Fact]
    public async Task Accepting_updates_the_status_and_emails_the_requester()
    {
        var id = await CreateRequestAsAsync(RequesterEmail);
        var admin = await AdminAsync();

        var response = await admin.PostAsJsonAsync($"/api/admin/requests/{id}/decision", new { status = "Accepted" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(result.GetProperty("emailSent").GetBoolean());
        Assert.Equal("Accepted", result.GetProperty("request").GetProperty("status").GetString());
        Assert.Equal("Pat Jones", result.GetProperty("request").GetProperty("decidedByName").GetString());

        var email = Assert.Single(Factory.Emails.Sent);
        Assert.Equal(RequesterEmail, email.ToAddress);
        Assert.Contains("accepted", email.Subject);
    }

    [Fact]
    public async Task Rejecting_includes_the_reason_and_shows_in_My_requests()
    {
        var id = await CreateRequestAsAsync(RequesterEmail);
        var admin = await AdminAsync();

        await admin.PostAsJsonAsync($"/api/admin/requests/{id}/decision",
            new { status = "Rejected", reason = "The building is closed that day." });

        var email = Assert.Single(Factory.Emails.Sent);
        Assert.Contains("rejected", email.Subject);
        Assert.Contains("The building is closed that day.", email.Body);

        var requester = await RequesterAsync();
        var mine = await requester.GetFromJsonAsync<JsonElement[]>("/api/requests/mine");
        Assert.Equal("Rejected", Assert.Single(mine!).GetProperty("status").GetString());
    }

    [Fact]
    public async Task A_request_cannot_be_decided_twice()
    {
        var id = await CreateRequestAsAsync(RequesterEmail);
        var admin = await AdminAsync();
        await admin.PostAsJsonAsync($"/api/admin/requests/{id}/decision", new { status = "Accepted" });

        var second = await admin.PostAsJsonAsync($"/api/admin/requests/{id}/decision", new { status = "Rejected" });

        Assert.Equal(HttpStatusCode.Conflict, second.StatusCode);
        Assert.Single(Factory.Emails.Sent);
    }

    [Fact]
    public async Task Requester_cannot_decide_a_request()
    {
        var id = await CreateRequestAsAsync(RequesterEmail);
        var requester = await RequesterAsync();

        var response = await requester.PostAsJsonAsync($"/api/admin/requests/{id}/decision", new { status = "Accepted" });

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        Assert.Empty(Factory.Emails.Sent);
    }

    [Fact]
    public async Task Decision_must_be_Accepted_or_Rejected()
    {
        var id = await CreateRequestAsAsync(RequesterEmail);
        var admin = await AdminAsync();

        var response = await admin.PostAsJsonAsync($"/api/admin/requests/{id}/decision", new { status = "Submitted" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Deciding_an_unknown_request_returns_404()
    {
        var admin = await AdminAsync();

        var response = await admin.PostAsJsonAsync("/api/admin/requests/999/decision", new { status = "Accepted" });

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task If_the_email_fails_the_decision_is_still_saved()
    {
        var id = await CreateRequestAsAsync(RequesterEmail);
        var admin = await AdminAsync();
        Factory.Emails.FailNextSend = true;

        var response = await admin.PostAsJsonAsync($"/api/admin/requests/{id}/decision", new { status = "Accepted" });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var result = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.False(result.GetProperty("emailSent").GetBoolean());
        Assert.Equal("Accepted", result.GetProperty("request").GetProperty("status").GetString());
    }
}