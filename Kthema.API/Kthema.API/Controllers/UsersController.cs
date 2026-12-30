
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Kthema.API.Data;
using Kthema.API.Models;

namespace Kthema.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly KthemaDbContext _context;

        public UsersController(KthemaDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<User>>> GetUsers()
        {
            var users = await _context.Users.ToListAsync();
            return Ok(users);
        }

        [HttpPost]
        public async Task<ActionResult<User>> CreateUser(User user)
        {
            _context.Users.Add(user);

            await _context.SaveChangesAsync();

            return StatusCode(201, user);
        }
    }
}
