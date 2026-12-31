
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Hosting;
using Kthema.API.Data;
using Kthema.API.Models;
using Kthema.API.DTOs.Items;
using Kthema.API.Enums;
using System.Security.Claims;

namespace Kthema.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ItemsController : ControllerBase
    {
        private readonly KthemaDbContext _context;
        private readonly IWebHostEnvironment _environment;

        private const int MaxImageSize = 5 * 1024 * 1024;
        private const int MaxPageSize = 50;

        public ItemsController(
            KthemaDbContext context,
            IWebHostEnvironment environment)
        {
            _context = context;
            _environment = environment;
        }

        // GET: api/items
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ItemResponse>>> GetItems()
        {
            var items = await _context.Items
                .AsNoTracking()
                .Where(i => i.Status == ItemStatus.Active)
                .OrderByDescending(i => i.CreatedAt)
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
                        : null,
                    ImageUrl = i.ImageUrl,
                    Status = i.Status
                })
                .ToListAsync();

            return Ok(items);
        }

        // GET: api/items/search
        [HttpGet("search")]
        public async Task<ActionResult<PaginatedItemsResponse>> SearchItems(
            [FromQuery] string? keyword,
            [FromQuery] int? categoryId,
            [FromQuery] string? location,
            [FromQuery] ItemType? type,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            if (page < 1 || page > 1000000)
                return BadRequest("Page nuk është valid.");

            if (pageSize < 1 || pageSize > MaxPageSize)
                return BadRequest("PageSize duhet të jetë nga 1 deri në 50.");

            if (categoryId.HasValue && categoryId.Value < 1)
                return BadRequest("CategoryId nuk është valid.");

            if (type.HasValue &&
                !Enum.IsDefined(typeof(ItemType), type.Value))
                return BadRequest("Lloji i artikullit nuk është valid.");

            var query = _context.Items
                .AsNoTracking()
                .Where(i => i.Status == ItemStatus.Active)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                keyword = keyword.Trim();

                if (keyword.Length > 100)
                    return BadRequest("Fjala e kërkimit është shumë e gjatë.");

                query = query.Where(i =>
                    i.Title.Contains(keyword) ||
                    i.Description.Contains(keyword));
            }

            if (categoryId.HasValue)
            {
                query = query.Where(i =>
                    i.CategoryId == categoryId.Value);
            }

            if (!string.IsNullOrWhiteSpace(location))
            {
                location = location.Trim();

                if (location.Length > 100)
                    return BadRequest("Lokacioni është shumë i gjatë.");

                query = query.Where(i =>
                    i.Location.Contains(location));
            }

            if (type.HasValue)
                query = query.Where(i => i.Type == type.Value);

            var totalCount = await query.CountAsync();

            var items = await query
                .OrderByDescending(i => i.CreatedAt)
                .ThenByDescending(i => i.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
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
                        : null,
                    ImageUrl = i.ImageUrl,
                    Status = i.Status
                })
                .ToListAsync();

            return Ok(new PaginatedItemsResponse
            {
                Items = items,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize,
                TotalPages = (int)Math.Ceiling(
                    totalCount / (double)pageSize)
            });
        }

        // GET: api/items/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<ItemResponse>> GetItem(int id)
        {
            if (id < 1)
                return BadRequest("ID nuk është valid.");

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
                        : null,
                    ImageUrl = i.ImageUrl,
                    Status = i.Status
                })
                .FirstOrDefaultAsync();

            if (item == null)
                return NotFound();

            return Ok(item);
        }

        // POST: api/items
        [Authorize]
        [HttpPost]
        public async Task<ActionResult<ItemResponse>> CreateItem(
            [FromBody] CreateItemRequest request)
        {
            var userId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userId, out var currentUserId))
                return Unauthorized();

            if (request == null ||
                string.IsNullOrWhiteSpace(request.Title) ||
                string.IsNullOrWhiteSpace(request.Description) ||
                string.IsNullOrWhiteSpace(request.Location))
            {
                return BadRequest("Titulli, përshkrimi dhe lokacioni janë të detyrueshëm.");
            }

            if (request.Title.Trim().Length > 150 ||
                request.Description.Trim().Length > 2000 ||
                request.Location.Trim().Length > 150)
            {
                return BadRequest("Një ose më shumë fusha tejkalojnë gjatësinë e lejuar.");
            }

            if (!Enum.IsDefined(typeof(ItemType), request.Type))
                return BadRequest("Lloji i artikullit nuk është valid.");

            var categoryExists = await _context.Categories
                .AnyAsync(c => c.Id == request.CategoryId);

            if (!categoryExists)
                return BadRequest("Kategoria e zgjedhur nuk ekziston.");

            var item = new Item
            {
                Title = request.Title.Trim(),
                Description = request.Description.Trim(),
                Type = request.Type,
                CategoryId = request.CategoryId,
                Location = request.Location.Trim(),
                UserId = currentUserId,
                CreatedAt = DateTime.UtcNow,
                Status = ItemStatus.Active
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
                        : null,
                    ImageUrl = i.ImageUrl,
                    Status = i.Status
                })
                .FirstAsync();

            return CreatedAtAction(
                nameof(GetItem),
                new { id = item.Id },
                response);
        }

        // PUT: api/items/5
        [Authorize]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateItem(
            int id,
            [FromBody] UpdateItemRequest request)
        {
            if (id < 1)
                return BadRequest("ID nuk është valid.");

            if (request == null ||
                string.IsNullOrWhiteSpace(request.Title) ||
                string.IsNullOrWhiteSpace(request.Description) ||
                string.IsNullOrWhiteSpace(request.Location))
            {
                return BadRequest("Titulli, përshkrimi dhe lokacioni janë të detyrueshëm.");
            }

            if (request.Title.Trim().Length > 150 ||
                request.Description.Trim().Length > 2000 ||
                request.Location.Trim().Length > 150)
            {
                return BadRequest("Një ose më shumë fusha tejkalojnë gjatësinë e lejuar.");
            }

            if (!Enum.IsDefined(typeof(ItemType), request.Type))
                return BadRequest("Lloji i artikullit nuk është valid.");

            var userId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userId, out var currentUserId))
                return Unauthorized();

            var item = await _context.Items.FindAsync(id);

            if (item == null)
                return NotFound();

            var isAdmin = User.IsInRole("ADMIN");

            if (!isAdmin && item.UserId != currentUserId)
                return Forbid();

            if (item.Status != ItemStatus.Active)
                return BadRequest("Nuk mund të ndryshohet një artikull që nuk është aktiv.");

            var categoryExists = await _context.Categories
                .AnyAsync(c => c.Id == request.CategoryId);

            if (!categoryExists)
                return BadRequest("Kategoria e zgjedhur nuk ekziston.");

            item.Title = request.Title.Trim();
            item.Description = request.Description.Trim();
            item.Type = request.Type;
            item.CategoryId = request.CategoryId;
            item.Location = request.Location.Trim();

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/items/5
        [Authorize]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteItem(int id)
        {
            if (id < 1)
                return BadRequest("ID nuk është valid.");

            var userId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userId, out var currentUserId))
                return Unauthorized();

            var item = await _context.Items.FindAsync(id);

            if (item == null)
                return NotFound();

            var isAdmin = User.IsInRole("ADMIN");

            if (!isAdmin && item.UserId != currentUserId)
                return Forbid();

            var oldImageUrl = item.ImageUrl;

            // ItemRequests përdor NoAction në databazë.
            // Prandaj kërkesat përkatëse fshihen shprehimisht.
            var relatedRequests = await _context.ItemRequests
                .Where(r => r.ItemId == id)
                .ToListAsync();

            _context.ItemRequests.RemoveRange(relatedRequests);
            _context.Items.Remove(item);

            await _context.SaveChangesAsync();

            DeleteStoredImage(oldImageUrl);

            return NoContent();
        }

        // PUT: api/items/5/status
        [Authorize]
        [HttpPut("{id:int}/status")]
        public async Task<IActionResult> ChangeStatus(
            int id,
            [FromBody] ItemStatus status)
        {
            if (id < 1)
                return BadRequest("ID nuk është valid.");

            if (!Enum.IsDefined(typeof(ItemStatus), status))
                return BadRequest("Statusi nuk është valid.");

            var userId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userId, out var currentUserId))
                return Unauthorized();

            var item = await _context.Items.FindAsync(id);

            if (item == null)
                return NotFound();

            var isAdmin = User.IsInRole("ADMIN");

            if (!isAdmin && item.UserId != currentUserId)
                return Forbid();

            // Returned vendoset vetëm nga procesi i përfundimit
            // të kërkesës në ItemRequestsController.
            if (status == ItemStatus.Returned)
            {
                return BadRequest(
                    "Për ta shënuar artikullin si të kthyer, përdor procesin e përfundimit të kërkesës.");
            }

            // Vetëm Admin mund ta riaktivizojë një artikull të kthyer.
            if (item.Status == ItemStatus.Returned && !isAdmin)
                return Forbid();

            item.Status = ItemStatus.Active;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Artikulli është aktiv.",
                itemId = item.Id,
                status = item.Status.ToString()
            });
        }

        // POST: api/items/5/upload-image
        [Authorize]
        [HttpPost("{id:int}/upload-image")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadImage(
    int id,
    IFormFile? file)
        {
            if (id < 1)
                return BadRequest("ID nuk është valid.");

            var userId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(userId, out var currentUserId))
                return Unauthorized();

            var item = await _context.Items.FindAsync(id);

            if (item == null)
                return NotFound("Artikulli nuk u gjet.");

            var isAdmin = User.IsInRole("ADMIN");

            if (!isAdmin && item.UserId != currentUserId)
                return Forbid();

            if (item.Status != ItemStatus.Active)
                return BadRequest("Fotografia mund të ndryshohet vetëm për artikuj aktivë.");

            if (file == null || file.Length == 0)
                return BadRequest("Zgjidh një fotografi.");

            if (file.Length > MaxImageSize)
                return BadRequest("Madhësia maksimale është 5 MB.");

            var extension = Path.GetExtension(file.FileName)
                .ToLowerInvariant();

            if (!await IsValidImageAsync(file, extension))
            {
                return BadRequest(
                    "Fotografia nuk është JPG, PNG ose WEBP valide.");
            }

            var uploadsFolder = GetUploadsFolder();
            Directory.CreateDirectory(uploadsFolder);

            var fileName = $"{Guid.NewGuid():N}{extension}";
            var filePath = Path.Combine(uploadsFolder, fileName);

            try
            {
                await using (var stream = new FileStream(
                    filePath,
                    FileMode.CreateNew,
                    FileAccess.Write,
                    FileShare.None))
                {
                    await file.CopyToAsync(stream);
                }

                var oldImageUrl = item.ImageUrl;

                item.ImageUrl = $"/uploads/{fileName}";

                await _context.SaveChangesAsync();

                // Fshi fotografinë e vjetër vetëm pasi ruajtja në DB
                // të ketë përfunduar me sukses.
                DeleteStoredImage(oldImageUrl);

                return Ok(new
                {
                    message = "Fotografia u ngarkua me sukses.",
                    imageUrl = item.ImageUrl
                });
            }
            catch
            {
                if (System.IO.File.Exists(filePath))
                    System.IO.File.Delete(filePath);

                throw;
            }
        }

        private string GetUploadsFolder()
        {
            var webRoot = _environment.WebRootPath;

            if (string.IsNullOrWhiteSpace(webRoot))
            {
                webRoot = Path.Combine(
                    _environment.ContentRootPath,
                    "wwwroot");
            }

            return Path.Combine(webRoot, "uploads");
        }

        private async Task<bool> IsValidImageAsync(
            IFormFile file,
            string extension)
        {
            var header = new byte[12];

            await using var stream = file.OpenReadStream();

            var bytesRead = await stream.ReadAsync(header.AsMemory());

            if (extension == ".jpg" || extension == ".jpeg")
            {
                return bytesRead >= 3 &&
                    header[0] == 0xFF &&
                    header[1] == 0xD8 &&
                    header[2] == 0xFF;
            }

            if (extension == ".png")
            {
                byte[] signature =
                {
                    0x89, 0x50, 0x4E, 0x47,
                    0x0D, 0x0A, 0x1A, 0x0A
                };

                return bytesRead >= 8 &&
                    header.Take(8).SequenceEqual(signature);
            }

            if (extension == ".webp")
            {
                return bytesRead >= 12 &&
                    header[0] == 'R' &&
                    header[1] == 'I' &&
                    header[2] == 'F' &&
                    header[3] == 'F' &&
                    header[8] == 'W' &&
                    header[9] == 'E' &&
                    header[10] == 'B' &&
                    header[11] == 'P';
            }

            return false;
        }

        private void DeleteStoredImage(string? imageUrl)
        {
            if (string.IsNullOrWhiteSpace(imageUrl))
                return;

            // Fshijmë vetëm skedarët e ruajtur në /uploads.
            if (!imageUrl.StartsWith(
                "/uploads/",
                StringComparison.OrdinalIgnoreCase))
                return;

            var fileName = Path.GetFileName(imageUrl);

            if (string.IsNullOrWhiteSpace(fileName))
                return;

            var filePath = Path.Combine(
                GetUploadsFolder(),
                fileName);

            if (System.IO.File.Exists(filePath))
                System.IO.File.Delete(filePath);
        }
    }
}
