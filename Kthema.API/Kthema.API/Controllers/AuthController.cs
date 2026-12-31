
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Kthema.API.Data;
using Kthema.API.Models;
using Kthema.API.DTOs.Auth;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using System.Security.Cryptography;
using Kthema.API.Services;


namespace Kthema.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly KthemaDbContext _context;
        private readonly IPasswordHasher<User> _passwordHasher;
        private readonly IConfiguration _configuration;
        private readonly EmailService _emailService;

        public AuthController(
            KthemaDbContext context,
            IPasswordHasher<User> passwordHasher,
            IConfiguration configuration,
            EmailService emailService)
        {
            _context = context;
            _passwordHasher = passwordHasher;
            _configuration = configuration;
            _emailService = emailService;
        }

        // POST: api/Auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterRequest request)
        {
            var email = request.Email.Trim().ToLowerInvariant();

            var existingUser = await _context.Users
                .AnyAsync(u => u.Email.ToLower() == email);

            if (existingUser)
            {
                return BadRequest(new
                {
                    message = "Ky email është i regjistruar tashmë."
                });
            }

            var user = new User
            {
                FirstName = request.FirstName.Trim(),
                LastName = request.LastName.Trim(),
                Email = email,
                PhoneNumber = request.PhoneNumber.Trim(),
                EmailConfirmed = false
            };

            user.PasswordHash = _passwordHasher.HashPassword(
                user,
                request.Password
            );

            var verificationToken = Convert.ToBase64String(
                RandomNumberGenerator.GetBytes(32)
            )
            .Replace("+", "-")
            .Replace("/", "_")
            .Replace("=", "");

            user.EmailVerificationToken = Convert.ToHexString(
                SHA256.HashData(Encoding.UTF8.GetBytes(verificationToken))
            );

            user.EmailVerificationTokenExpiresAt =
                DateTime.UtcNow.AddHours(24);

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var frontendUrl = _configuration["Frontend:BaseUrl"]!.TrimEnd('/');

            var verificationLink =
                $"{frontendUrl}/verify-email?token={Uri.EscapeDataString(verificationToken)}";

            await _emailService.SendEmailAsync(
                user.Email,
                "Verifiko email-in - KTHEMA",
                $"""
                <h2>Mirë se erdhe në KTHEMA!</h2>
                <p>Për të aktivizuar llogarinë, kliko lidhjen më poshtë:</p>
                <p><a href="{verificationLink}">Verifiko email-in</a></p>
                <p>Ky link skadon pas 24 orësh.</p>
                """
            );

            return StatusCode(201, new
            {
                message = "Llogaria u krijua. Kontrollo email-in për ta verifikuar.",
                user.Id,
                user.FirstName,
                user.LastName,
                user.Email
            });
        }

        // POST: api/Auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginRequest request)
        {
            var email = request.Email.Trim().ToLowerInvariant();

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == email);

            if (user == null)
            {
                return Unauthorized(new
                {
                    message = "Email ose fjalëkalim i pasaktë."
                });
            }

            var result = _passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                request.Password
            );

            if (result == PasswordVerificationResult.Failed)
            {
                return Unauthorized(new
                {
                    message = "Email ose fjalëkalim i pasaktë."
                });
            }

            if (!user.EmailConfirmed)
            {
                return StatusCode(403, new
                {
                    message = "Duhet ta verifikosh email-in para se të kyçesh."
                });
            }

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(
                    ClaimTypes.Name,
                    user.FirstName + " " + user.LastName
                ),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!)
            );

            var credentials = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256
            );

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(
                    double.Parse(
                        _configuration["Jwt:ExpirationMinutes"]!
                    )
                ),
                signingCredentials: credentials
            );

            var jwtToken =
                new JwtSecurityTokenHandler().WriteToken(token);

            return Ok(new
            {
                message = "Kyçja u realizua me sukses.",
                token = jwtToken,
     user = new
{
    user.Id,
    user.FirstName,
    user.LastName,
    user.Email,
    role = user.Role
}
            });
        }


        // POST: api/Auth/forgot-password
        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword(
            [FromBody] ForgotPasswordRequest request)
        {
            var email = request.Email.Trim().ToLowerInvariant();

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == email);

            // Për siguri, nuk tregojmë nëse email-i ekziston.
            if (user == null)
            {
                return Ok(new
                {
                    message = "Nëse email-i është i regjistruar, do të dërgohet një email për rivendosjen e fjalëkalimit."
                });
            }

            var resetToken = Convert.ToBase64String(
                RandomNumberGenerator.GetBytes(32)
            )
            .Replace("+", "-")
            .Replace("/", "_")
            .Replace("=", "");

            user.PasswordResetToken = Convert.ToHexString(
                SHA256.HashData(Encoding.UTF8.GetBytes(resetToken))
            );

            user.PasswordResetTokenExpiresAt = DateTime.UtcNow.AddHours(1);

            await _context.SaveChangesAsync();

            var frontendUrl = _configuration["Frontend:BaseUrl"]!.TrimEnd('/');

            var resetLink =
      $"{frontendUrl}/reset-password?token={Uri.EscapeDataString(resetToken)}";

            await _emailService.SendEmailAsync(
                user.Email,
                "Rivendos fjalëkalimin - KTHEMA",
                $"""
        <h2>Rivendosja e fjalëkalimit</h2>
        <p>Kemi marrë një kërkesë për rivendosjen e fjalëkalimit.</p>
        <p><a href="{resetLink}">Rivendos fjalëkalimin</a></p>
        <p>Ky link skadon pas 1 ore.</p>
        <p>Nëse nuk e ke kërkuar këtë ndryshim, injoroje këtë email.</p>
        """
            );

            return Ok(new
            {
                message = "Nëse email-i është i regjistruar, do të dërgohet një email për rivendosjen e fjalëkalimit."
            });
        }



        // POST: api/Auth/reset-password
        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword(
            [FromBody] ResetPasswordRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Token) ||
                string.IsNullOrWhiteSpace(request.NewPassword))
            {
                return BadRequest(new
                {
                    message = "Token-i dhe fjalëkalimi i ri janë të detyrueshëm."
                });
            }

            if (request.NewPassword.Length < 8)
            {
                return BadRequest(new
                {
                    message = "Fjalëkalimi duhet të ketë së paku 8 karaktere."
                });
            }

            var tokenHash = Convert.ToHexString(
                SHA256.HashData(Encoding.UTF8.GetBytes(request.Token))
            );

            var user = await _context.Users.FirstOrDefaultAsync(u =>
                u.PasswordResetToken == tokenHash &&
                u.PasswordResetTokenExpiresAt > DateTime.UtcNow
            );

            if (user == null)
            {
                return BadRequest(new
                {
                    message = "Linku është i pavlefshëm ose ka skaduar."
                });
            }

            user.PasswordHash = _passwordHasher.HashPassword(
                user,
                request.NewPassword
            );

            user.PasswordResetToken = null;
            user.PasswordResetTokenExpiresAt = null;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Fjalëkalimi u ndryshua me sukses."
            });
        }



        // POST: api/Auth/change-password
        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword(
            [FromBody] ChangePasswordRequest request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userId, out var currentUserId))
                return Unauthorized();

            var user = await _context.Users.FindAsync(currentUserId);

            if (user == null)
                return NotFound();

            var result = _passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                request.CurrentPassword
            );

            if (result == PasswordVerificationResult.Failed)
            {
                return BadRequest(new
                {
                    message = "Fjalëkalimi aktual është i pasaktë."
                });
            }

            if (string.IsNullOrWhiteSpace(request.NewPassword) ||
                request.NewPassword.Length < 8)
            {
                return BadRequest(new
                {
                    message = "Fjalëkalimi i ri duhet të ketë së paku 8 karaktere."
                });
            }

            user.PasswordHash = _passwordHasher.HashPassword(
                user,
                request.NewPassword
            );

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Fjalëkalimi u ndryshua me sukses."
            });
        }



        // GET: api/Auth/verify-email
        [HttpGet("verify-email")]
        public async Task<IActionResult> VerifyEmail(
            [FromQuery] string token)
        {
            if (string.IsNullOrWhiteSpace(token))
            {
                return BadRequest(new
                {
                    message = "Token-i mungon."
                });
            }

            var tokenHash = Convert.ToHexString(
                SHA256.HashData(Encoding.UTF8.GetBytes(token))
            );

            var user = await _context.Users.FirstOrDefaultAsync(u =>
                u.EmailVerificationToken == tokenHash &&
                u.EmailVerificationTokenExpiresAt > DateTime.UtcNow
            );

            if (user == null)
            {
                return BadRequest(new
                {
                    message = "Linku është i pavlefshëm ose ka skaduar."
                });
            }

            user.EmailConfirmed = true;
            user.EmailVerificationToken = null;
            user.EmailVerificationTokenExpiresAt = null;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Email-i u verifikua me sukses."
            });
        }
    }
}
