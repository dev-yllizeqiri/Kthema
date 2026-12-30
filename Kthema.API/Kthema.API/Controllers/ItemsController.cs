
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Kthema.API.Data;
using Kthema.API.Models;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Kthema.API.DTOs.Items;

namespace Kthema.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ItemsController : ControllerBase
    {
        private readonly KthemaDbContext _context;

        public ItemsController(KthemaDbContext context)
        {
            _context = context;
        }

        // GET: api/items
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ItemResponse>>> GetItems()
        {
            var items = await _context.Items
                .AsNoTracking()
                .Select(item => new ItemResponse
                {
                    Id = item.Id,
                    Title = item.Title,
                    Description = item.Description,
                    Type = item.Type,
                    CategoryId = item.CategoryId,
                    CategoryName = item.Category != null
                        ? item.Category.Name
                        : string.Empty,
                    Location = item.Location,
                    CreatedAt = item.CreatedAt,
                    UserId = item.UserId,
                    PublishedBy = item.User != null
                        ? item.User.FirstName + " " + item.User.LastName
                        : null
                })
                .ToListAsync();

            return Ok(items);
        }

        // GET: api/items/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ItemResponse>> GetItem(int id)
        {
            var item = await _context.Items
                .AsNoTracking()
                .Where(i => i.Id == id)
                .Select(i => new ItemResponse
                {
                    Id = i.Id,
                    Title = i.Title,
                    Description = i.Description,
                    Type = i.Type,
                    CategoryId = i.CategoryId,
                    CategoryName = i.Category != null
                        ? i.Category.Name
                        : string.Empty,
                    Location = i.Location,
                    CreatedAt = i.CreatedAt,
                    UserId = i.UserId,
                    PublishedBy = i.User != null
                        ? i.User.FirstName + " " + i.User.LastName
                        : null
                })
                .FirstOrDefaultAsync();

            if (item == null)
                return NotFound();

            return Ok(item);
        }

        // POST: api/items
        [Authorize]
        [HttpPost]
        public async Task<ActionResult<ItemResponse>> CreateItem(CreateItemRequest request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userId, out var currentUserId))
                return Unauthorized();

            var categoryExists = await _context.Categories
                .AnyAsync(c => c.Id == request.CategoryId);

            if (!categoryExists)
            {
                return BadRequest(new
                {
                    message = "Kategoria e zgjedhur nuk ekziston."
                });
            }

            var item = new Item
            {
                Title = request.Title,
                Description = request.Description,
                Type = request.Type,
                CategoryId = request.CategoryId,
                Location = request.Location,
                UserId = currentUserId,
                CreatedAt = DateTime.UtcNow
            };

            _context.Items.Add(item);
            await _context.SaveChangesAsync();

            var response = await _context.Items
                .AsNoTracking()
                .Where(i => i.Id == item.Id)
                .Select(i => new ItemResponse
                {
                    Id = i.Id,
                    Title = i.Title,
                    Description = i.Description,
                    Type = i.Type,
                    CategoryId = i.CategoryId,
                    CategoryName = i.Category != null
                        ? i.Category.Name
                        : string.Empty,
                    Location = i.Location,
                    CreatedAt = i.CreatedAt,
                    UserId = i.UserId,
                    PublishedBy = i.User != null
                        ? i.User.FirstName + " " + i.User.LastName
                        : null
                })
                .FirstAsync();

            return StatusCode(201, response);
        }

        // PUT: api/items/5
        [Authorize]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateItem(int id, UpdateItemRequest request)
        {
            var item = await _context.Items.FindAsync(id);

            if (item == null)
                return NotFound();

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var isAdmin = User.IsInRole("ADMIN");

            if (!int.TryParse(userId, out var currentUserId))
                return Unauthorized();

            if (!isAdmin && item.UserId != currentUserId)
                return Forbid();

            var categoryExists = await _context.Categories
                .AnyAsync(c => c.Id == request.CategoryId);

            if (!categoryExists)
            {
                return BadRequest(new
                {
                    message = "Kategoria e zgjedhur nuk ekziston."
                });
            }

            item.Title = request.Title;
            item.Description = request.Description;
            item.Type = request.Type;
            item.CategoryId = request.CategoryId;
            item.Location = request.Location;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/items/5
        [Authorize]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteItem(int id)
        {
            var item = await _context.Items.FindAsync(id);

            if (item == null)
                return NotFound();

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var isAdmin = User.IsInRole("ADMIN");

            if (!int.TryParse(userId, out var currentUserId))
                return Unauthorized();

            if (!isAdmin && item.UserId != currentUserId)
                return Forbid();

            _context.Items.Remove(item);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
