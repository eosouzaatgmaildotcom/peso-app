using Xunit;
using Moq;
using FluentAssertions;
using PesoAPI.Data;
using PesoAPI.Repositories;
using PesoAPI.Models;
using PesoAPI.Tests.Fixtures;
using Microsoft.EntityFrameworkCore;

namespace PesoAPI.Tests.Repositories
{
    public class PesoRepositoryTests : IDisposable
    {
        private readonly DbContextOptions<PesoContext> _dbContextOptions;
        private readonly PesoContext _context;
        private readonly PesoRepository _repository;

        public PesoRepositoryTests()
        {
            _dbContextOptions = new DbContextOptionsBuilder<PesoContext>()
                .UseInMemoryDatabase(databaseName: "PesoTestDb_" + Guid.NewGuid())
                .Options;

            _context = new PesoContext(_dbContextOptions);
            _context.Database.EnsureCreated();
            _repository = new PesoRepository(_context);
        }

        #region GetAllAsync Tests

        [Fact]
        public async Task GetAllAsync_WithPesos_ReturnsAll()
        {
            // Arrange
            var pesos = TestDataBuilder.CreatePesoList(5);
            _context.Pesos.AddRange(pesos);
            await _context.SaveChangesAsync();

            // Act
            var result = await _repository.GetAllAsync();

            // Assert
            result.Should().HaveCount(5);
        }

        [Fact]
        public async Task GetAllAsync_EmptyDatabase_ReturnsEmpty()
        {
            // Act
            var result = await _repository.GetAllAsync();

            // Assert
            result.Should().BeEmpty();
        }

        #endregion

        #region GetByDateRangeAsync Tests

        [Fact]
        public async Task GetByDateRangeAsync_WithValidRange_ReturnsFiltered()
        {
            // Arrange
            var pesos = new List<Peso>
            {
                TestDataBuilder.CreatePeso("2024-01-01", 80),
                TestDataBuilder.CreatePeso("2024-01-15", 79),
                TestDataBuilder.CreatePeso("2024-02-01", 78),
            };
            _context.Pesos.AddRange(pesos);
            await _context.SaveChangesAsync();

            // Act
            var result = await _repository.GetByDateRangeAsync("2024-01-01", "2024-01-31");

            // Assert
            result.Should().HaveCount(2);
            result.Should().AllSatisfy(p => 
                p.Data.Should().BeGreaterThanOrEqualTo("2024-01-01").And
                    .BeLessThanOrEqualTo("2024-01-31"));
        }

        [Fact]
        public async Task GetByDateRangeAsync_NoMatches_ReturnsEmpty()
        {
            // Arrange
            var pesos = TestDataBuilder.CreatePesoList(3);
            _context.Pesos.AddRange(pesos);
            await _context.SaveChangesAsync();

            // Act
            var result = await _repository.GetByDateRangeAsync("2025-01-01", "2025-01-31");

            // Assert
            result.Should().BeEmpty();
        }

        #endregion

        #region SaveAsync Tests

        [Fact]
        public async Task SaveAsync_WithNewPeso_CreatesRecord()
        {
            // Arrange
            var peso = TestDataBuilder.CreatePeso("2024-01-15", 80.5);

            // Act
            var result = await _repository.SaveAsync(peso);

            // Assert
            result.Should().NotBeNull();
            result.Data.Should().Be("2024-01-15");
            result.Peso.Should().Be(80.5);
            _context.Pesos.Should().HaveCount(1);
        }

        [Fact]
        public async Task SaveAsync_WithExistingDate_UpdatesRecord()
        {
            // Arrange
            var originalPeso = TestDataBuilder.CreatePeso("2024-01-15", 80);
            _context.Pesos.Add(originalPeso);
            await _context.SaveChangesAsync();

            var updatedPeso = TestDataBuilder.CreatePeso("2024-01-15", 82);

            // Act
            var result = await _repository.SaveAsync(updatedPeso);

            // Assert
            result.Peso.Should().Be(82);
            _context.Pesos.Should().HaveCount(1);
        }

        #endregion

        #region DeleteAsync Tests

        [Fact]
        public async Task DeleteAsync_WithExistingData_DeletesRecord()
        {
            // Arrange
            var peso = TestDataBuilder.CreatePeso("2024-01-15", 80);
            _context.Pesos.Add(peso);
            await _context.SaveChangesAsync();

            // Act
            var result = await _repository.DeleteAsync("2024-01-15");

            // Assert
            result.Should().BeTrue();
            _context.Pesos.Should().BeEmpty();
        }

        [Fact]
        public async Task DeleteAsync_WithNonExistentData_ReturnsFalse()
        {
            // Act
            var result = await _repository.DeleteAsync("2024-01-15");

            // Assert
            result.Should().BeFalse();
        }

        #endregion

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
        }
    }
}
