using System.ComponentModel.DataAnnotations;

namespace Kthema.API.DTOs.Items
{
    public class CreateItemRequestDto
    {
        [Required]
        public int ItemId { get; set; }

        [StringLength(500)]
        public string? Message { get; set; }
    }
}