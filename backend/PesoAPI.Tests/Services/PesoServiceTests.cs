using Xunit;
using Moq;
using FluentAssertions;
using PesoAPI.Services;
using PesoAPI.Models;
using PesoAPI.Repositories;
using PesoAPI.Tests.Fixtures;

namespace PesoAPI.Tests.Services
{
    public class PesoServiceTests
    {
        private readonly Mock<IPesoRepository> _mockRepository;
        private readonly PesoService _service;

        public PesoServiceTests()
        {
            _mockRepository = new Mock<IPesoRepository>();
            _service = new PesoService(_mockRepository.Object);
        }

        #region GetDadosAsync Tests

        [Fact]
        public async Task GetDadosAsync_WithoutDateRange_ReturnsAllPesos()
        {
            // Arrange
            var pesos = TestDataBuilder.CreatePesoList(5);
            _mockRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(pesos);

            // Act
            var result = await _service.GetDadosAsync(null, null);

            // Assert
            result.Should().HaveCount(5);
            _mockRepository.Verify(r => r.GetAllAsync(), Times.Once);
        }

        [Fact]
        public async Task GetDadosAsync_WithDateRange_ReturnsFilteredPesos()
        {
            // Arrange
            var dataInicio = "2024-01-01";
            var dataFim = "2024-01-31";
            var pesos = TestDataBuilder.CreatePesoList(3);
            _mockRepository.Setup(r => r.GetByDateRangeAsync(dataInicio, dataFim))
                .ReturnsAsync(pesos);

            // Act
            var result = await _service.GetDadosAsync(dataInicio, dataFim);

            // Assert
            result.Should().HaveCount(3);
            _mockRepository.Verify(r => r.GetByDateRangeAsync(dataInicio, dataFim), Times.Once);
        }

        [Fact]
        public async Task GetDadosAsync_WithInvalidDateFormat_ThrowsException()
        {
            // Arrange
            var dataInicio = "invalid-date";
            var dataFim = "2024-01-31";

            // Act & Assert
            await Assert.ThrowsAsync<FormatException>(
                () => _service.GetDadosAsync(dataInicio, dataFim));
        }

        #endregion

        #region SalvarRegistroAsync Tests

        [Fact]
        public async Task SalvarRegistroAsync_WithValidData_ReturnsPeso()
        {
            // Arrange
            var data = "2024-01-15";
            var peso = 80.5;
            var expectedPeso = TestDataBuilder.CreatePeso(data, peso);
            _mockRepository.Setup(r => r.SaveAsync(It.IsAny<Peso>()))
                .ReturnsAsync(expectedPeso);

            // Act
            var result = await _service.SalvarRegistroAsync(data, peso);

            // Assert
            result.Should().NotBeNull();
            result.Peso.Should().Be(peso);
            _mockRepository.Verify(r => r.SaveAsync(It.IsAny<Peso>()), Times.Once);
        }

        [Fact]
        public async Task SalvarRegistroAsync_WithNegativeWeight_ThrowsException()
        {
            // Arrange
            var data = "2024-01-15";
            var peso = -10.0;

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentException>(
                () => _service.SalvarRegistroAsync(data, peso));
        }

        [Fact]
        public async Task SalvarRegistroAsync_WithWeightAboveMax_ThrowsException()
        {
            // Arrange
            var data = "2024-01-15";
            var peso = 600.0; // Above 500kg limit

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentException>(
                () => _service.SalvarRegistroAsync(data, peso));
        }

        [Fact]
        public async Task SalvarRegistroAsync_WithInvalidDate_ThrowsException()
        {
            // Arrange
            var data = "invalid-date";
            var peso = 80.0;

            // Act & Assert
            await Assert.ThrowsAsync<FormatException>(
                () => _service.SalvarRegistroAsync(data, peso));
        }

        #endregion

        #region DeletarRegistroAsync Tests

        [Fact]
        public async Task DeletarRegistroAsync_WithExistingData_ReturnsTrue()
        {
            // Arrange
            var data = "2024-01-15";
            _mockRepository.Setup(r => r.DeleteAsync(data))
                .ReturnsAsync(true);

            // Act
            var result = await _service.DeletarRegistroAsync(data);

            // Assert
            result.Should().BeTrue();
            _mockRepository.Verify(r => r.DeleteAsync(data), Times.Once);
        }

        [Fact]
        public async Task DeletarRegistroAsync_WithNonExistentData_ReturnsFalse()
        {
            // Arrange
            var data = "2024-01-15";
            _mockRepository.Setup(r => r.DeleteAsync(data))
                .ReturnsAsync(false);

            // Act
            var result = await _service.DeletarRegistroAsync(data);

            // Assert
            result.Should().BeFalse();
        }

        #endregion

        #region Validation Tests

        [Theory]
        [InlineData(0.1, true)]  // Min valid weight
        [InlineData(500, true)]  // Max valid weight
        [InlineData(80.5, true)] // Normal weight
        [InlineData(0.05, false)] // Below minimum
        [InlineData(500.1, false)] // Above maximum
        [InlineData(-10, false)]  // Negative
        public async Task SalvarRegistroAsync_ValidatesWeightCorrectly(double peso, bool shouldSucceed)
        {
            // Arrange
            var data = "2024-01-15";

            if (shouldSucceed)
            {
                _mockRepository.Setup(r => r.SaveAsync(It.IsAny<Peso>()))
                    .ReturnsAsync(TestDataBuilder.CreatePeso(data, peso));

                // Act
                var result = await _service.SalvarRegistroAsync(data, peso);

                // Assert
                result.Should().NotBeNull();
            }
            else
            {
                // Act & Assert
                await Assert.ThrowsAsync<ArgumentException>(
                    () => _service.SalvarRegistroAsync(data, peso));
            }
        }

        #endregion
    }
}
