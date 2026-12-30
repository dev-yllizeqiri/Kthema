
using System.ComponentModel.DataAnnotations;

namespace Kthema.API.Models
{
    public class Category
    {
        public int Id { get; set; }

        [Required]
        [StringLength(50)]
        public string Name { get; set; } = string.Empty;

        public int? ParentCategoryId { get; set; }

        public Category? ParentCategory { get; set; }

        public ICollection<Category> Subcategories { get; set; }
            = new List<Category>();
    }
}
