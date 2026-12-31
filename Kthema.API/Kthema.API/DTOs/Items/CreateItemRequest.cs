using System.ComponentModel.DataAnnotations;
using Kthema.API.Enums;

namespace Kthema.API.DTOs.Items
{
    public class CreateItemRequest
    {
        [Required]
        [StringLength(150)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [StringLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [StringLength(150)]
        public string Location { get; set; } = string.Empty;

        public ItemType Type { get; set; }

        [Required]
        public int CategoryId { get; set; }
    }
}