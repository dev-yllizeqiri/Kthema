
using Microsoft.EntityFrameworkCore;
using Kthema.API.Data;

var builder = WebApplication.CreateBuilder(args);

// Register database context
builder.Services.AddDbContext<KthemaDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);

builder.Services.AddControllers();
builder.Services.AddOpenApi();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
