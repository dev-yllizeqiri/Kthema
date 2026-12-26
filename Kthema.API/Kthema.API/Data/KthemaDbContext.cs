
using Microsoft.EntityFrameworkCore;

namespace Kthema.API.Data
{
    public class KthemaDbContext : DbContext
    {
        public KthemaDbContext(DbContextOptions<KthemaDbContext> options)
            : base(options)
        {
        }
    }
}
