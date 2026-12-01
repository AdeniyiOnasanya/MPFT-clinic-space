using Microsoft.Extensions.Options;

namespace ClinicSpace.Api.Features.Email;

/// <summary>Writes each email to a text file instead of sending it.</summary>
public class FileEmailSender(IOptions<EmailOptions> options, IHostEnvironment environment) : IEmailSender
{
    public async Task SendAsync(EmailMessage message, CancellationToken cancellationToken = default)
    {
        var settings = options.Value;
        var directory = Path.Combine(environment.ContentRootPath, settings.FileDirectory);
        Directory.CreateDirectory(directory);

        var fileName = $"{DateTime.UtcNow:yyyyMMdd-HHmmss}-{Guid.NewGuid():N}.txt";
        var text =
            $"From: {settings.FromName} <{settings.FromAddress}>\n" +
            $"To: {message.ToName} <{message.ToAddress}>\n" +
            $"Subject: {message.Subject}\n\n" +
            $"{message.Body}\n";

        await File.WriteAllTextAsync(Path.Combine(directory, fileName), text, cancellationToken);
    }
}