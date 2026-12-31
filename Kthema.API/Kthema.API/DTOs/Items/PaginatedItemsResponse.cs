namespace Kthema.API.DTOs.Items
{
    public class PaginatedItemsResponse
    {
        public List<ItemResponse> Items { get; set; } = new();

        public int TotalCount { get; set; }

        public int Page { get; set; }

        public int PageSize { get; set; }

        public int TotalPages { get; set; }
    }
}