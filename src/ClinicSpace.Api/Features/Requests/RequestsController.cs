using ClinicSpace.Api.Data;
using ClinicSpace.Api.Domain;
using ClinicSpace.Api.Features.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicSpace.Api.Features.Requests;

[ApiController]
[Route("api/requests")]
public class RequestsController(AppDbContext db, TimeProvider clock) : ControllerBase
{
    private static readonly TimeZoneInfo UkTime = TimeZoneInfo.FindSystemTimeZoneById("Europe/London");

    [HttpPost]
    [Authorize(Roles = nameof(UserRole.Requester))]
    public async Task<ActionResult<RequestDetailDto>> Create(CreateRequestDto dto)
    {
        // Start and end arrive as UK local clock times with no time zone.
        var start = DateTime.SpecifyKind(dto.StartAt!.Value, DateTimeKind.Unspecified);
        var end = DateTime.SpecifyKind(dto.EndAt!.Value, DateTimeKind.Unspecified);
        var nowUtc = clock.GetUtcNow();
        var nowInUk = TimeZoneInfo.ConvertTime(nowUtc, UkTime).DateTime;

        if (start <= nowInUk)
        {
            ModelState.AddModelError(nameof(dto.StartAt), "Requested start date and time must be in the future");
        }
        if (end <= start)
        {
            ModelState.AddModelError(nameof(dto.EndAt), "Requested end date and time must be after the start date and time");
        }
        if (!dto.TermsAccepted)
        {
            ModelState.AddModelError(nameof(dto.TermsAccepted), "Confirm that you accept the terms and conditions");
        }
        if (!await db.Buildings.AnyAsync(b => b.Id == dto.BuildingId))
        {
            ModelState.AddModelError(nameof(dto.BuildingId), "Select a building");
        }
        if (!ModelState.IsValid)
        {
            return ValidationProblem(ModelState);
        }

        var request = new ClinicSpaceRequest
        {
            RequesterId = User.GetUserId(),
            CostCode = dto.CostCode!.Trim(),
            BudgetHolderName = dto.BudgetHolderName!.Trim(),
            BudgetHolderEmail = dto.BudgetHolderEmail!.Trim(),
            BuildingId = dto.BuildingId!.Value,
            StartAt = start,
            EndAt = end,
            SinkRequired = dto.SinkRequired!.Value,
            CouchRequired = dto.CouchRequired!.Value,
            AdditionalRequirements = string.IsNullOrWhiteSpace(dto.AdditionalRequirements)
                ? null
                : dto.AdditionalRequirements.Trim(),
            Status = RequestStatus.Submitted,
            TermsAcceptedAt = nowUtc.UtcDateTime,
            CreatedAt = nowUtc.UtcDateTime,
            UpdatedAt = nowUtc.UtcDateTime,
        };
        db.Requests.Add(request);
        await db.SaveChangesAsync();

        var saved = await db.Requests.AsNoTracking().WithDetails().SingleAsync(r => r.Id == request.Id);
        return CreatedAtAction(nameof(GetById), new { id = saved.Id }, saved.ToDetail());
    }

    [HttpGet("mine")]
    public async Task<List<RequestSummaryDto>> Mine()
    {
        var userId = User.GetUserId();
        var requests = await db.Requests.AsNoTracking().WithDetails()
            .Where(r => r.RequesterId == userId)
            .OrderByDescending(r => r.Id)
            .ToListAsync();

        return requests.Select(r => r.ToSummary()).ToList();
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<RequestDetailDto>> GetById(int id)
    {
        var request = await db.Requests.AsNoTracking().WithDetails().SingleOrDefaultAsync(r => r.Id == id);
        if (request is null)
        {
            return NotFound();
        }

        var canView = User.IsInRole(nameof(UserRole.Admin)) || request.RequesterId == User.GetUserId();
        if (!canView)
        {
            return NotFound();
        }

        return request.ToDetail();
    }
}