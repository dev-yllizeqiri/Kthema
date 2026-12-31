using Kthema.API.Enums;

namespace Kthema.API.DTOs.Items
{
    public class ItemResponse
    {
        public int Id { get; set; }

        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public ItemType Type { get; set; }

        public int CategoryId { get; set; }

        public string CategoryName { get; set; } = string.Empty;

        public string Location { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public int UserId { get; set; }

        public string? PublishedBy { get; set; }

        public string? ImageUrl { get; set; }

        public ItemStatus Status { get; set; }
    }
}