using System.Net.Http.Json;

namespace ClinicSpace.Api.Tests;

/// <summary>Each test gets its own API and its own empty database.</summary>
public abstract class ApiTestBase : IDisposable
{
    protected const string RequesterEmail = "riley.green@example.nhs.uk";
    protected const string OtherRequesterEmail = "alex.evans@example.nhs.uk";
    protected const string RequesterPassword = "Password123!";
    protected const string AdminEmail = "pat.jones@example.nhs.uk";
    protected const string AdminPassword = "AdminPass!23";

    protected ClinicSpaceFactory Factory { get; } = new();

    protected async Task<HttpClient> SignInAsync(string email, string password)
    {
        var client = Factory.CreateClient();
        var response = await client.PostAsJsonAsync("/api/auth/login", new { email, password });
        response.EnsureSuccessStatusCode();
        return client;
    }

    protected Task<HttpClient> RequesterAsync() => SignInAsync(RequesterEmail, RequesterPassword);

    protected Task<HttpClient> AdminAsync() => SignInAsync(AdminEmail, AdminPassword);

    public void Dispose()
    {
        Factory.Dispose();
        GC.SuppressFinalize(this);
    }
}