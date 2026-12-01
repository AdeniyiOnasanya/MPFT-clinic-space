using System.ComponentModel.DataAnnotations;
using ClinicSpace.Api.Data;
using ClinicSpace.Api.Domain;
using ClinicSpace.Api.Features.Auth;
using ClinicSpace.Api.Features.Email;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace ClinicSpace.Api.Features.Requests;

public class DecisionDto
{
    [Required(ErrorMessage = "Select accept or reject")]
    public RequestStatus? Status { get; set; }

    [StringLength(500, ErrorMessage = "Reason must be 500 characters or fewer")]
    public string? Reason { get; set; }
}

public record DecisionResultDto(RequestDetailDto Request, bool EmailSent);

[ApiController]
[Route("api/admin/requests")]
[Authorize(Roles = nameof(UserRole.Admin))]
public class AdminRequestsController(
    AppDbContext db,
    TimeProvider clock,
    IEmailSender emailSender,
    IOptions<EmailOptions> emailOptions,
    ILogger<AdminRequestsController> logger) : ControllerBase
{
    [HttpGet]
    public async Task<List<RequestSummaryDto>> List(
        [FromQuery] string? search,
        [FromQuery] RequestStatus? status,
        [FromQuery] int? regionId,
        [FromQuery] string sort = "submitted",
        [FromQuery] string dir = "desc")
    {
        var query = db.Requests.AsNoTracking().WithDetails();

        if (status is not null)
        {
            query = query.Where(r => r.Status == status);
        }

        if (regionId is not null)
        {
            query = query.Where(r => r.Building.Site.RegionId == regionId);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            // Matches part of the requester's name, or a reference such as "CS-000012" or "12".
            var term = search.Trim();
            var digits = term.StartsWith("CS-", StringComparison.OrdinalIgnoreCase) ? term[3..] : term;
            var hasId = int.TryParse(digits, out var id);
            var pattern = $"%{term}%";
            query = query.Where(r => EF.Functions.Like(r.Requester.Name, pattern) || (hasId && r.Id == id));
        }

        var descending = !string.Equals(dir, "asc", StringComparison.OrdinalIgnoreCase);
        if (string.Equals(sort, "start", StringComparison.OrdinalIgnoreCase))
        {
            query = descending ? query.OrderByDescending(r => r.StartAt) : query.OrderBy(r => r.StartAt);
        }
        else
        {
            query = descending ? query.OrderByDescending(r => r.Id) : query.OrderBy(r => r.Id);
        }

        var requests = await query.ToListAsync();
        return requests.Select(r => r.ToSummary()).ToList();
    }

    [HttpPost("{id:int}/decision")]
    public async Task<ActionResult<DecisionResultDto>> Decide(int id, DecisionDto dto)
    {
        if (dto.Status is not (RequestStatus.Accepted or RequestStatus.Rejected))
        {
            ModelState.AddModelError(nameof(dto.Status), "Decision must be Accepted or Rejected");
            return ValidationProblem(ModelState);
        }

        var request = await db.Requests.WithDetails().SingleOrDefaultAsync(r => r.Id == id);
        if (request is null)
        {
            return NotFound();
        }

        if (request.Status != RequestStatus.Submitted)
        {
            return Problem(
                statusCode: StatusCodes.Status409Conflict,
                title: "This request has already been decided",
                detail: $"{request.Reference} is {request.Status} and cannot be changed.");
        }

        var now = clock.GetUtcNow().UtcDateTime;
        request.Status = dto.Status.Value;
        request.DecidedById = User.GetUserId();
        request.DecidedAt = now;
        request.UpdatedAt = now;
        request.DecisionReason =
            dto.Status == RequestStatus.Rejected && !string.IsNullOrWhiteSpace(dto.Reason)
                ? dto.Reason.Trim()
                : null;
        await db.SaveChangesAsync();
        await db.Entry(request).Reference(r => r.DecidedBy).LoadAsync();

        // The decision is already saved. If the email fails, keep the decision,
        // log the error and tell the administrator.
        var emailSent = true;
        try
        {
            await emailSender.SendAsync(DecisionEmail.Build(request, emailOptions.Value.AppBaseUrl));
        }
        catch (Exception ex)
        {
            emailSent = false;
            logger.LogError(ex, "Decision saved for {Reference} but the notification email failed", request.Reference);
        }

        return new DecisionResultDto(request.ToDetail(), emailSent);
    }
}