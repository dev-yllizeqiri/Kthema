using System.ComponentModel.DataAnnotations;
using Kthema.API.Enums;


namespace Kthema.API.Models
{
    public class Item
    {
        public int Id { get; set; }

        public int UserId { get; set; }

        public User? User { get; set; }

        [Required(ErrorMessage = "Titulli eshte i detyrueshem.")]
        [StringLength(100)]
        public string Title { get; set; } = string.Empty;

        [Required(ErrorMessage = "Pershkrimi eshte i detyrueshem.")]
        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;

        [Required(ErrorMessage = "Lloji eshte i detyrueshem.")]
        public ItemType Type { get; set; }

        [Required(ErrorMessage = "Kategoria eshte e detyrueshme.")]
        public int CategoryId { get; set; }

        public Category? Category { get; set; }

        [Required(ErrorMessage = "Lokacioni eshte i detyrueshem.")]
        [StringLength(150)]
        public string Location { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        [StringLength(500)]
        public string? ImageUrl { get; set; }

        public ItemStatus Status { get; set; } = ItemStatus.Active;

    }
}