using System.Globalization;
using ClinicSpace.Api.Domain;

namespace ClinicSpace.Api.Features.Email;

public static class DecisionEmail
{
    private static readonly CultureInfo Uk = CultureInfo.GetCultureInfo("en-GB");

    /// <summary>Builds the email that tells a requester their request was accepted or rejected.</summary>
    public static EmailMessage Build(ClinicSpaceRequest request, string appBaseUrl)
    {
        var outcome = request.Status == RequestStatus.Accepted ? "accepted" : "rejected";
        var start = request.StartAt.ToString("d MMMM yyyy, HH:mm", Uk);
        var end = request.EndAt.ToString("d MMMM yyyy, HH:mm", Uk);
        var link = $"{appBaseUrl.TrimEnd('/')}/requests/{request.Id}";

        var lines = new List<string>
        {
            $"Hello {request.Requester.Name},",
            "",
            $"Your clinical space request {request.Reference} has been {outcome}.",
            "",
            $"Building: {request.Building.Name}",
            $"Site: {request.Building.Site.Name}",
            $"Start: {start}",
            $"End: {end}",
        };

        if (!string.IsNullOrWhiteSpace(request.DecisionReason))
        {
            lines.Add("");
            lines.Add($"Reason: {request.DecisionReason}");
        }

        lines.Add("");
        lines.Add($"View this request: {link}");
        lines.Add("");
        lines.Add("MPFT Clinic Space");

        return new EmailMessage(
            request.Requester.Name,
            request.Requester.Email,
            $"Your clinical space request {request.Reference} has been {outcome}",
            string.Join("\n", lines));
    }
}