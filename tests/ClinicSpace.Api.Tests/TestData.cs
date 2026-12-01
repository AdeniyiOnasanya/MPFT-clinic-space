using System.Text.Json;

namespace ClinicSpace.Api.Tests;

public static class TestData
{
    /// <summary>A request body that passes every rule. Tests change one value to break one rule.</summary>
    public static Dictionary<string, object?> ValidRequest(int buildingId = 1)
    {
        var start = DateTime.Today.AddDays(7).AddHours(9);
        return new Dictionary<string, object?>
        {
            ["costCode"] = "CC-48213",
            ["budgetHolderName"] = "Jordan Clarke",
            ["budgetHolderEmail"] = "jordan.clarke@example.nhs.uk",
            ["buildingId"] = buildingId,
            ["startAt"] = start.ToString("yyyy-MM-ddTHH:mm:ss"),
            ["endAt"] = start.AddHours(3).ToString("yyyy-MM-ddTHH:mm:ss"),
            ["sinkRequired"] = true,
            ["couchRequired"] = false,
            ["additionalRequirements"] = "Ground floor room if possible",
            ["termsAccepted"] = true,
        };
    }

    /// <summary>True when a 400 response lists an error for the given field.</summary>
    public static bool HasError(JsonElement problem, string field) =>
        problem.TryGetProperty("errors", out var errors) &&
        errors.EnumerateObject().Any(e => string.Equals(e.Name, field, StringComparison.OrdinalIgnoreCase));
}