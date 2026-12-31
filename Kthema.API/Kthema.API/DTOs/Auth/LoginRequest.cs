
using System.ComponentModel.DataAnnotations;

namespace Kthema.API.DTOs.Auth
{
    public class LoginRequest
    {
        [Required, EmailAddress, StringLength(254)]
        public string Email { get; set; } = string.Empty;

        [Required, MaxLength(128)]
        public string Password { get; set; } = string.Empty;
    }
}
