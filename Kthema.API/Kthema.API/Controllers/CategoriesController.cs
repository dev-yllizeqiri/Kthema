
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Kthema.API.Data;

namespace Kthema.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoriesController : ControllerBase
    {
        private readonly KthemaDbContext _context;

        public CategoriesController(KthemaDbContext context)
        {
            _context = context;
        }

        // GET: api/categories
        [HttpGet]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.Categories
                .AsNoTracking()
                .Where(c => c.ParentCategoryId == null)
                .Select(c => new
                {
                    c.Id,
                    c.Name,
                    Subcategories = c.Subcategories
                        .Select(s => new
                        {
                            s.Id,
                            s.Name
                        })
                        .ToList()
                })
                .ToListAsync();

            return Ok(categories);
        }

        // GET: api/categories/1
        [HttpGet("{id}")]
        public async Task<IActionResult> GetCategory(int id)
        {
            var category = await _context.Categories
                .AsNoTracking()
                .Where(c => c.Id == id)
                .Select(c => new
                {
                    c.Id,
                    c.Name,
                    c.ParentCategoryId
                })
                .FirstOrDefaultAsync();

            if (category == null)
                return NotFound();

            return Ok(category);
        }
    }
}
