using ClinicSpace.Api.Features.Email;

namespace ClinicSpace.Api.Tests;

public class FakeEmailSender : IEmailSender
{
    public List<EmailMessage> Sent { get; } = [];

    public bool FailNextSend { get; set; }

    public Task SendAsync(EmailMessage message, CancellationToken cancellationToken = default)
    {
        if (FailNextSend)
        {
            FailNextSend = false;
            throw new InvalidOperationException("Simulated mail server failure");
        }

        Sent.Add(message);
        return Task.CompletedTask;
    }
}