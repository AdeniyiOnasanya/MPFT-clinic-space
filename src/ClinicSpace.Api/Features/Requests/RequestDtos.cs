using System.ComponentModel.DataAnnotations;
using ClinicSpace.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace ClinicSpace.Api.Features.Requests;

public class CreateRequestDto
{
    [Required(ErrorMessage = "Enter a cost code")]
    [StringLength(50, ErrorMessage = "Cost code must be 50 characters or fewer")]
    public string? CostCode { get; set; }

    [Required(ErrorMessage = "Enter the budget holder's name")]
    [StringLength(200, ErrorMessage = "Budget holder name must be 200 characters or fewer")]
    public string? BudgetHolderName { get; set; }

    [Required(ErrorMessage = "Enter the budget holder's email address")]
    [EmailAddress(ErrorMessage = "Enter an email address in the correct format, like name@example.nhs.uk")]
    [StringLength(254, ErrorMessage = "Budget holder email address must be 254 characters or fewer")]
    public string? BudgetHolderEmail { get; set; }

    [Required(ErrorMessage = "Select a building")]
    public int? BuildingId { get; set; }

    [Required(ErrorMessage = "Enter the requested start date and time")]
    public DateTime? StartAt { get; set; }

    [Required(ErrorMessage = "Enter the requested end date and time")]
    public DateTime? EndAt { get; set; }

    [Required(ErrorMessage = "Select yes if you need a sink")]
    public bool? SinkRequired { get; set; }

    [Required(ErrorMessage = "Select yes if you need a clinical couch")]
    public bool? CouchRequired { get; set; }

    [StringLength(500, ErrorMessage = "Any other requirements must be 500 characters or fewer")]
    public string? AdditionalRequirements { get; set; }

    public bool TermsAccepted { get; set; }
}

public record RequestSummaryDto(
    int Id,
    string Reference,
    string Status,
    string RequesterName,
    string Region,
    string Site,
    string Building,
    DateTime StartAt,
    DateTime EndAt,
    DateTime CreatedAt);

public record RequestDetailDto(
    int Id,
    string Reference,
    string Status,
    string RequesterName,
    string RequesterEmail,
    string CostCode,
    string BudgetHolderName,
    string BudgetHolderEmail,
    string Region,
    string Site,
    string Building,
    DateTime StartAt,
    DateTime EndAt,
    bool SinkRequired,
    bool CouchRequired,
    string? AdditionalRequirements,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    string? DecidedByName,
    DateTime? DecidedAt,
    string? DecisionReason);

public static class RequestMappings
{
    /// <summary>Loads the related rows the DTOs need.</summary>
    public static IQueryable<ClinicSpaceRequest> WithDetails(this IQueryable<ClinicSpaceRequest> query) =>
        query
            .Include(r => r.Requester)
            .Include(r => r.DecidedBy)
            .Include(r => r.Building).ThenInclude(b => b.Site).ThenInclude(s => s.Region);

    public static RequestSummaryDto ToSummary(this ClinicSpaceRequest r) => new(
        r.Id,
        r.Reference,
        r.Status.ToString(),
        r.Requester.Name,
        r.Building.Site.Region.Name,
        r.Building.Site.Name,
        r.Building.Name,
        r.StartAt,
        r.EndAt,
        r.CreatedAt);

    public static RequestDetailDto ToDetail(this ClinicSpaceRequest r) => new(
        r.Id,
        r.Reference,
        r.Status.ToString(),
        r.Requester.Name,
        r.Requester.Email,
        r.CostCode,
        r.BudgetHolderName,
        r.BudgetHolderEmail,
        r.Building.Site.Region.Name,
        r.Building.Site.Name,
        r.Building.Name,
        r.StartAt,
        r.EndAt,
        r.SinkRequired,
        r.CouchRequired,
        r.AdditionalRequirements,
        r.CreatedAt,
        r.UpdatedAt,
        r.DecidedBy?.Name,
        r.DecidedAt,
        r.DecisionReason);
}