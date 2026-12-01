using ClinicSpace.Api.Domain;
using ClinicSpace.Api.Features.Email;

namespace ClinicSpace.Api.Tests;

public class DecisionEmailTests
{
    private static ClinicSpaceRequest BuildRequest(RequestStatus status, string? reason = null) => new()
    {
        Id = 123,
        CostCode = "CC-48213",
        BudgetHolderName = "Jordan Clarke",
        BudgetHolderEmail = "jordan.clarke@example.nhs.uk",
        Requester = new User { Name = "Riley Green", Email = "riley.green@example.nhs.uk" },
        Building = new Building
        {
            Name = "Alder House",
            Site = new Site
            {
                Name = "Stafford Community Health Hub",
                Region = new Region { Name = "Staffordshire" },
            },
        },
        StartAt = new DateTime(2026, 12, 14, 9, 0, 0),
        EndAt = new DateTime(2026, 12, 14, 12, 30, 0),
        Status = status,
        DecisionReason = reason,
    };

    [Fact]
    public void Accepted_email_goes_to_the_requester_with_the_booking_details()
    {
        var email = DecisionEmail.Build(BuildRequest(RequestStatus.Accepted), "http://localhost:5173/");

        Assert.Equal("riley.green@example.nhs.uk", email.ToAddress);
        Assert.Equal("Your clinical space request CS-000123 has been accepted", email.Subject);
        Assert.Contains("Alder House", email.Body);
        Assert.Contains("14 December 2026, 09:00", email.Body);
        Assert.Contains("http://localhost:5173/requests/123", email.Body);
        Assert.DoesNotContain("Reason:", email.Body);
    }

    [Fact]
    public void Rejected_email_includes_the_reason()
    {
        var email = DecisionEmail.Build(
            BuildRequest(RequestStatus.Rejected, "Alder House is closed for maintenance."),
            "http://localhost:5173");

        Assert.Contains("has been rejected", email.Subject);
        Assert.Contains("Reason: Alder House is closed for maintenance.", email.Body);
    }
}