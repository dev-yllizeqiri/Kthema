
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Kthema.API.Data;
using Kthema.API.Models;
using Kthema.API.Enums;
using Kthema.API.DTOs.Items;
using System.Data;

namespace Kthema.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ItemRequestsController : ControllerBase
    {
        private readonly KthemaDbContext _context;

        public ItemRequestsController(KthemaDbContext context)
        {
            _context = context;
        }

        private bool TryGetUserId(out int userId)
        {
            return int.TryParse(
                User.FindFirstValue(ClaimTypes.NameIdentifier),
                out userId
            );
        }

        private bool CanManageItem(int itemUserId, int userId)
        {
            return itemUserId == userId || User.IsInRole("ADMIN");
        }

        // POST: api/ItemRequests
        [HttpPost]
        public async Task<IActionResult> CreateRequest(
            [FromBody] CreateItemRequestDto request)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            if (request.ItemId <= 0)
                return BadRequest("ID e sendit është e pavlefshme.");

            var message = request.Message?.Trim();

            if (message != null && message.Length > 500)
                return BadRequest("Mesazhi nuk mund të jetë më i gjatë se 500 karaktere.");

            var item = await _context.Items
                .FirstOrDefaultAsync(i => i.Id == request.ItemId);

            if (item == null)
                return NotFound("Artikulli nuk u gjet.");

            if (item.UserId == userId)
                return BadRequest("Nuk mund të kërkosh sendin tënd.");

            if (item.Status != ItemStatus.Active)
                return BadRequest("Ky send nuk është më aktiv.");

            var existingRequest = await _context.ItemRequests
                .AnyAsync(r =>
                    r.ItemId == request.ItemId &&
                    r.UserId == userId &&
                    r.Status != ItemRequestStatus.Rejected
                );

            if (existingRequest)
                return BadRequest("Ke paraqitur tashmë kërkesë për këtë send.");

            var now = DateTime.UtcNow;

            var itemRequest = new ItemRequest
            {
                ItemId = request.ItemId,
                UserId = userId,
                Message = string.IsNullOrWhiteSpace(message) ? null : message,
                Status = ItemRequestStatus.Pending,
                CreatedAt = now,
                UpdatedAt = now
            };

            _context.ItemRequests.Add(itemRequest);
            await _context.SaveChangesAsync();

            return StatusCode(201, new
            {
                message = "Kërkesa u dërgua me sukses.",
                itemRequest.Id,
                itemRequest.ItemId,
                status = itemRequest.Status.ToString()
            });
        }

        // GET: api/ItemRequests/my-requests
        [HttpGet("my-requests")]
        public async Task<IActionResult> GetMyRequests()
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var requests = await _context.ItemRequests
                .AsNoTracking()
                .Where(r => r.UserId == userId)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new
                {
                    r.Id,
                    r.ItemId,
                    ItemTitle = r.Item!.Title,
                    ItemImage = r.Item.ImageUrl,
                    ItemLocation = r.Item.Location,
                    r.Message,
                    Status = r.Status.ToString(),
                    r.CreatedAt,
                    r.UpdatedAt
                })
                .ToListAsync();

            return Ok(requests);
        }

        // GET: api/ItemRequests/received
        [HttpGet("received")]
        public async Task<IActionResult> GetReceivedRequests()
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var requests = await _context.ItemRequests
                .AsNoTracking()
                .Where(r => r.Item!.UserId == userId)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new
                {
                    r.Id,
                    r.ItemId,
                    ItemTitle = r.Item!.Title,
                    RequesterId = r.UserId,
                    RequesterName = r.User!.FirstName + " " + r.User.LastName,
                    RequesterEmail = r.User.Email,
                    r.Message,
                    Status = r.Status.ToString(),
                    r.CreatedAt,
                    r.UpdatedAt
                })
                .ToListAsync();

            return Ok(requests);
        }

        [HttpPut("{id}/approve")]
        public async Task<IActionResult> ApproveRequest(int id)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable
                );

            var request = await _context.ItemRequests
                .Include(r => r.Item)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (request == null)
                return NotFound("Kërkesa nuk u gjet.");

            if (request.Item == null)
                return NotFound("Artikulli nuk u gjet.");

            if (!CanManageItem(request.Item.UserId, userId))
                return Forbid();

            if (request.Status != ItemRequestStatus.Pending)
                return BadRequest("Kjo kërkesë nuk është më në pritje.");

            if (request.Item.Status != ItemStatus.Active)
                return BadRequest("Ky send nuk është më aktiv.");

            var anotherApproved = await _context.ItemRequests
                .AnyAsync(r =>
                    r.ItemId == request.ItemId &&
                    r.Id != request.Id &&
                    r.Status == ItemRequestStatus.Approved
                );

            if (anotherApproved)
                return BadRequest("Ekziston një kërkesë tjetër e pranuar.");

            var now = DateTime.UtcNow;

            request.Status = ItemRequestStatus.Approved;
            request.UpdatedAt = now;

            var otherPendingRequests = await _context.ItemRequests
                .Where(r =>
                    r.ItemId == request.ItemId &&
                    r.Id != request.Id &&
                    r.Status == ItemRequestStatus.Pending
                )
                .ToListAsync();

            foreach (var otherRequest in otherPendingRequests)
            {
                otherRequest.Status = ItemRequestStatus.Rejected;
                otherRequest.UpdatedAt = now;
            }

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return Ok(new
            {
                message = "Kërkesa u pranua.",
                request.Id,
                status = request.Status.ToString()
            });
        }

        // PUT: api/ItemRequests/5/reject
        [HttpPut("{id}/reject")]
        public async Task<IActionResult> RejectRequest(int id)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var request = await _context.ItemRequests
                .Include(r => r.Item)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (request == null)
                return NotFound("Kërkesa nuk u gjet.");

            if (!CanManageItem(request.Item!.UserId, userId))
                return Forbid();

            if (request.Status != ItemRequestStatus.Pending)
                return BadRequest("Kjo kërkesë nuk është në pritje.");

            request.Status = ItemRequestStatus.Rejected;
            request.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Kërkesa u refuzua.",
                request.Id,
                status = request.Status.ToString()
            });
        }

        // PUT: api/ItemRequests/5/complete
        [HttpPut("{id}/complete")]
        public async Task<IActionResult> CompleteRequest(int id)
        {
            if (!TryGetUserId(out var userId))
                return Unauthorized();

            var request = await _context.ItemRequests
                .Include(r => r.Item)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (request == null)
                return NotFound("Kërkesa nuk u gjet.");

            if (!CanManageItem(request.Item!.UserId, userId))
                return Forbid();

            if (request.Status != ItemRequestStatus.Approved)
                return BadRequest(
                    "Vetëm kërkesa e pranuar mund të përfundohet."
                );

            if (request.Item.Status != ItemStatus.Active)
                return BadRequest("Ky send nuk është më aktiv.");

            var now = DateTime.UtcNow;

            request.Status = ItemRequestStatus.Completed;
            request.UpdatedAt = now;

            request.Item.Status = ItemStatus.Returned;

            // Sigurohu që kërkesat e tjera në pritje të refuzohen.
            var otherPendingRequests = await _context.ItemRequests
                .Where(r =>
                    r.ItemId == request.ItemId &&
                    r.Id != request.Id &&
                    r.Status == ItemRequestStatus.Pending
                )
                .ToListAsync();

            foreach (var otherRequest in otherPendingRequests)
            {
                otherRequest.Status = ItemRequestStatus.Rejected;
                otherRequest.UpdatedAt = now;
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Kthimi i sendit u përfundua me sukses.",
                requestId = request.Id,
                itemId = request.ItemId,
                itemStatus = request.Item.Status.ToString()
            });
        }
    }
}
