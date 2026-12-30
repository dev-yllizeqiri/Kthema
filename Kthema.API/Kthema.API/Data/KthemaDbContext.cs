using Kthema.API.Models;
using Microsoft.EntityFrameworkCore;
using Kthema.API.Enums;



namespace Kthema.API.Data
{
    public class KthemaDbContext : DbContext
    {
        public KthemaDbContext(DbContextOptions<KthemaDbContext> options)
            : base(options)
        {
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Item>()
                .Property(i => i.Type)
                .HasConversion<string>();
        }
        public DbSet<User> Users { get; set; }

        public DbSet<Item> Items { get; set; }

        public DbSet<Category> Categories { get; set; }
    }
}
