using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using ClinicSpace.Api.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ClinicSpace.Api.Tests;

public class AuthTests : ApiTestBase
{
    [Fact]
    public async Task Login_with_valid_credentials_returns_the_user_and_role()
    {
        var client = Factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/auth/login",
            new { email = AdminEmail, password = AdminPassword });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var user = await response.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("Pat Jones", user.GetProperty("name").GetString());
        Assert.Equal("Admin", user.GetProperty("role").GetString());
    }

    [Fact]
    public async Task Login_with_wrong_password_returns_401()
    {
        var client = Factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/auth/login",
            new { email = RequesterEmail, password = "not-the-password" });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Login_with_unknown_email_returns_401()
    {
        var client = Factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/auth/login",
            new { email = "nobody@example.nhs.uk", password = RequesterPassword });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Me_without_signing_in_returns_401()
    {
        var client = Factory.CreateClient();

        var response = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Me_after_signing_in_returns_the_current_user()
    {
        var client = await RequesterAsync();

        var user = await client.GetFromJsonAsync<JsonElement>("/api/auth/me");

        Assert.Equal(RequesterEmail, user.GetProperty("email").GetString());
        Assert.Equal("Requester", user.GetProperty("role").GetString());
    }

    [Fact]
    public async Task Logout_ends_the_session()
    {
        var client = await RequesterAsync();

        var logout = await client.PostAsync("/api/auth/logout", null);
        var me = await client.GetAsync("/api/auth/me");

        Assert.Equal(HttpStatusCode.NoContent, logout.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, me.StatusCode);
    }

    [Fact]
    public async Task Passwords_are_stored_as_hashes_not_plain_text()
    {
        using var scope = Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var hashes = await db.Users.Select(u => u.PasswordHash).ToListAsync();

        Assert.Equal(14, hashes.Count);
        Assert.All(hashes, hash =>
        {
            Assert.NotEqual(RequesterPassword, hash);
            Assert.NotEqual(AdminPassword, hash);
            Assert.True(hash.Length > 40);
        });
    }
}