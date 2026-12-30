
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using Kthema.API.Enums;

namespace Kthema.API.DTOs.Items
{
    public class UpdateItemRequest
    {
        [Required]
        [StringLength(100)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [StringLength(1000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [JsonConverter(typeof(JsonStringEnumConverter))]
        [EnumDataType(typeof(ItemType))]
        public ItemType Type { get; set; }

        [Required]
        [Range(1, int.MaxValue)]
        public int CategoryId { get; set; }

        [Required]
        [StringLength(150)]
        public string Location { get; set; } = string.Empty;
    }
}
