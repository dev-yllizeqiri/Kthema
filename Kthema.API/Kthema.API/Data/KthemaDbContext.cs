using Kthema.API.Models;
using Microsoft.EntityFrameworkCore;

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

            modelBuilder.Entity<ItemRequest>()
                .HasOne(ir => ir.Item)
                .WithMany()
                .HasForeignKey(ir => ir.ItemId)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<ItemRequest>()
                .HasOne(ir => ir.User)
                .WithMany()
                .HasForeignKey(ir => ir.UserId)
                .OnDelete(DeleteBehavior.NoAction);
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Item> Items { get; set; }
        public DbSet<ItemRequest> ItemRequests { get; set; }
        public DbSet<Category> Categories { get; set; }
    }
}