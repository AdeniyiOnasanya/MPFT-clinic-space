namespace ClinicSpace.Api.Domain;

public enum UserRole
{
    Requester,
    Admin
}

public class User
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string Email { get; set; }
    public string PasswordHash { get; set; } = "";
    public UserRole Role { get; set; }
}