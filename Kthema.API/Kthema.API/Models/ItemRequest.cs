using System.ComponentModel.DataAnnotations;
using Kthema.API.Enums;

namespace Kthema.API.Models
{
    public class ItemRequest
    {
        public int Id { get; set; }

        [Required]
        public int ItemId { get; set; }
        public Item? Item { get; set; }

        [Required]
        public int UserId { get; set; }
        public User? User { get; set; }

        [StringLength(500)]
        public string? Message { get; set; }

        public ItemRequestStatus Status { get; set; }
            = ItemRequestStatus.Pending;

        public DateTime CreatedAt { get; set; }
            = DateTime.UtcNow;

        public DateTime? UpdatedAt { get; set; }
    }
}