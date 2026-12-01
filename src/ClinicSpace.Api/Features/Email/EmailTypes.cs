using System.ComponentModel.DataAnnotations;

namespace ClinicSpace.Api.Features.Email;

public record EmailMessage(string ToName, string ToAddress, string Subject, string Body);

public interface IEmailSender
{
    Task SendAsync(EmailMessage message, CancellationToken cancellationToken = default);
}

/// <summary>Email settings. Every value comes from configuration (the "Email" section).</summary>
public class EmailOptions
{
    /// <summary>"Smtp" or "File".</summary>
    [Required]
    public string Mode { get; set; } = "";

    [Required]
    public string FromName { get; set; } = "";

    [Required, EmailAddress]
    public string FromAddress { get; set; } = "";

    [Required]
    public string SmtpHost { get; set; } = "";

    [Range(1, 65535)]
    public int SmtpPort { get; set; }

    public bool SmtpUseStartTls { get; set; }
    public string? SmtpUsername { get; set; }
    public string? SmtpPassword { get; set; }

    [Required]
    public string FileDirectory { get; set; } = "";

    /// <summary>Address of the web app, used for the link in the email.</summary>
    [Required]
    public string AppBaseUrl { get; set; } = "";
}