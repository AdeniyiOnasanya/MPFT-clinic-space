namespace ClinicSpace.Api.Domain;

public enum RequestStatus
{
    Submitted,
    Accepted,
    Rejected
}

public class ClinicSpaceRequest
{
    public int Id { get; set; }

    public int RequesterId { get; set; }
    public User Requester { get; set; } = null!;

    public required string CostCode { get; set; }
    public required string BudgetHolderName { get; set; }
    public required string BudgetHolderEmail { get; set; }

    public int BuildingId { get; set; }
    public Building Building { get; set; } = null!;

    // Start and end are UK local clock times, because a clinic booking
    // is always at the building's local time.
    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }

    public bool SinkRequired { get; set; }
    public bool CouchRequired { get; set; }
    public string? AdditionalRequirements { get; set; }

    public RequestStatus Status { get; set; } = RequestStatus.Submitted;

    public int? DecidedById { get; set; }
    public User? DecidedBy { get; set; }
    public string? DecisionReason { get; set; }

    // Audit timestamps are stored in UTC.
    public DateTime TermsAcceptedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public DateTime? DecidedAt { get; set; }

    public string Reference => $"CS-{Id:D6}";
}