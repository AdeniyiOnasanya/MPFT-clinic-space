using System.ComponentModel.DataAnnotations;

namespace ClinicSpace.Api.Features.Auth;

public class LoginRequest
{
    [Required(ErrorMessage = "Enter your email address")]
    public string? Email { get; set; }

    [Required(ErrorMessage = "Enter your password")]
    public string? Password { get; set; }
}

public record UserDto(int Id, string Name, string Email, string Role);