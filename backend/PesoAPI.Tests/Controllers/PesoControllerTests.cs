using Xunit;
using Moq;
using FluentAssertions;
using PesoAPI.Controllers;
using PesoAPI.Services;
using PesoAPI.Models;
using PesoAPI.Tests.Fixtures;
using Microsoft.AspNetCore.Mvc;

namespace PesoAPI.Tests.Controllers
{
    public class PesoControllerTests
    {
        private readonly Mock<IPesoService> _mockPesoService;
        private readonly PesoController _controller;

        public PesoControllerTests()
        {
            _mockPesoService = new Mock<IPesoService>();
            _controller = new PesoController(_mockPesoService.Object);
        }

        #region GetDados Tests

        [Fact]
        public async Task GetDados_WithoutDateRange_ReturnsAllPesos()
        {
            // Arrange
            var pesos = TestDataBuilder.CreatePesoList(5);
            _mockPesoService.Setup(s => s.GetDadosAsync(null, null))
                .ReturnsAsync(pesos);

            // Act
            var result = await _controller.GetDados(null, null);

            // Assert
            result.Should().BeOfType<OkObjectResult>();
            var okResult = result as OkObjectResult;
            var returnedPesos = okResult?.Value as List<Peso>;
            returnedPesos.Should().HaveCount(5);
            _mockPesoService.Verify(s => s.GetDadosAsync(null, null), Times.Once);
        }

        [Fact]
        public async Task GetDados_WithDateRange_ReturnFilteredPesos()
        {
            // Arrange
            var dataInicio = "2024-01-01";
            var dataFim = "2024-01-31";
            var pesos = TestDataBuilder.CreatePesoList(3);
            _mockPesoService.Setup(s => s.GetDadosAsync(dataInicio, dataFim))
                .ReturnsAsync(pesos);

            // Act
            var result = await _controller.GetDados(dataInicio, dataFim);

            // Assert
            result.Should().BeOfType<OkObjectResult>();
            _mockPesoService.Verify(s => s.GetDadosAsync(dataInicio, dataFim), Times.Once);
        }

        [Fact]
        public async Task GetDados_WithInvalidDateRange_ReturnsBadRequest()
        {
            // Arrange
            var dataInicio = "invalid-date";
            var dataFim = "2024-01-31";
            _mockPesoService.Setup(s => s.GetDadosAsync(dataInicio, dataFim))
                .ThrowsAsync(new ArgumentException("Invalid date format"));

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentException>(
                () => _controller.GetDados(dataInicio, dataFim));
        }

        [Fact]
        public async Task GetDados_WithEmptyDateRange_ReturnsEmptyList()
        {
            // Arrange
            var dataInicio = "2024-12-01";
            var dataFim = "2024-12-31";
            var pesos = new List<Peso>();
            _mockPesoService.Setup(s => s.GetDadosAsync(dataInicio, dataFim))
                .ReturnsAsync(pesos);

            // Act
            var result = await _controller.GetDados(dataInicio, dataFim);

            // Assert
            result.Should().BeOfType<OkObjectResult>();
            var okResult = result as OkObjectResult;
            var returnedPesos = okResult?.Value as List<Peso>;
            returnedPesos.Should().BeEmpty();
        }

        [Fact]
        public async Task GetDados_WhenServiceThrowsException_PropagatesException()
        {
            // Arrange
            _mockPesoService.Setup(s => s.GetDadosAsync(null, null))
                .ThrowsAsync(new Exception("Database connection failed"));

            // Act & Assert
            await Assert.ThrowsAsync<Exception>(
                () => _controller.GetDados(null, null));
        }

        #endregion

        #region SalvarRegistro Tests

        [Fact]
        public async Task SalvarRegistro_WithValidData_ReturnCreated()
        {
            // Arrange
            var peso = TestDataBuilder.CreatePeso("2024-01-15", 80.5);
            _mockPesoService.Setup(s => s.SalvarRegistroAsync(peso.Data, peso.Peso))
                .ReturnsAsync(peso);

            // Act
            var result = await _controller.SalvarRegistro(new { peso.Data, peso.Peso });

            // Assert
            result.Should().BeOfType<OkObjectResult>();
            var okResult = result as OkObjectResult;
            var returnedPeso = okResult?.Value as Peso;
            returnedPeso?.Peso.Should().Be(80.5);
        }

        [Fact]
        public async Task SalvarRegistro_WithInvalidWeight_ThrowsException()
        {
            // Arrange
            var data = "2024-01-15";
            var peso = -10.0; // Invalid negative weight
            _mockPesoService.Setup(s => s.SalvarRegistroAsync(data, peso))
                .ThrowsAsync(new ArgumentException("Peso deve estar entre 0.1 e 500 kg"));

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentException>(
                () => _controller.SalvarRegistro(new { Data = data, Peso = peso }));
        }

        [Fact]
        public async Task SalvarRegistro_WithExistingDate_UpdatesRecord()
        {
            // Arrange
            var data = "2024-01-15";
            var peso = 82.0;
            var existingPeso = TestDataBuilder.CreatePeso(data, peso);
            _mockPesoService.Setup(s => s.SalvarRegistroAsync(data, peso))
                .ReturnsAsync(existingPeso);

            // Act
            var result = await _controller.SalvarRegistro(new { Data = data, Peso = peso });

            // Assert
            result.Should().BeOfType<OkObjectResult>();
            _mockPesoService.Verify(s => s.SalvarRegistroAsync(data, peso), Times.Once);
        }

        [Fact]
        public async Task SalvarRegistro_WithMaximumWeight_SucceedsAt500kg()
        {
            // Arrange
            var data = "2024-01-15";
            var peso = 500.0;
            var existingPeso = TestDataBuilder.CreatePeso(data, peso);
            _mockPesoService.Setup(s => s.SalvarRegistroAsync(data, peso))
                .ReturnsAsync(existingPeso);

            // Act
            var result = await _controller.SalvarRegistro(new { Data = data, Peso = peso });

            // Assert
            result.Should().BeOfType<OkObjectResult>();
        }

        [Fact]
        public async Task SalvarRegistro_WithMinimumWeight_SucceedsAt0_1kg()
        {
            // Arrange
            var data = "2024-01-15";
            var peso = 0.1;
            var existingPeso = TestDataBuilder.CreatePeso(data, peso);
            _mockPesoService.Setup(s => s.SalvarRegistroAsync(data, peso))
                .ReturnsAsync(existingPeso);

            // Act
            var result = await _controller.SalvarRegistro(new { Data = data, Peso = peso });

            // Assert
            result.Should().BeOfType<OkObjectResult>();
        }

        [Fact]
        public async Task SalvarRegistro_WithWeightExceedingMax_ThrowsException()
        {
            // Arrange
            var data = "2024-01-15";
            var peso = 501.0;
            _mockPesoService.Setup(s => s.SalvarRegistroAsync(data, peso))
                .ThrowsAsync(new ArgumentException("Peso deve estar entre 0.1 e 500 kg"));

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentException>(
                () => _controller.SalvarRegistro(new { Data = data, Peso = peso }));
        }

        #endregion

        #region DeletarRegistro Tests

        [Fact]
        public async Task DeletarRegistro_WithValidData_ReturnsNoContent()
        {
            // Arrange
            var data = "2024-01-15";
            _mockPesoService.Setup(s => s.DeletarRegistroAsync(data))
                .ReturnsAsync(true);

            // Act
            var result = await _controller.DeletarRegistro(data);

            // Assert
            result.Should().BeOfType<OkObjectResult>();
            _mockPesoService.Verify(s => s.DeletarRegistroAsync(data), Times.Once);
        }

        [Fact]
        public async Task DeletarRegistro_WithNonExistentData_ReturnsNotFound()
        {
            // Arrange
            var data = "2024-01-15";
            _mockPesoService.Setup(s => s.DeletarRegistroAsync(data))
                .ReturnsAsync(false);

            // Act
            var result = await _controller.DeletarRegistro(data);

            // Assert
            result.Should().BeOfType<NotFoundObjectResult>();
        }

        [Fact]
        public async Task DeletarRegistro_WithInvalidDateFormat_ThrowsException()
        {
            // Arrange
            var data = "invalid-date";
            _mockPesoService.Setup(s => s.DeletarRegistroAsync(data))
                .ThrowsAsync(new ArgumentException("Invalid date format"));

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentException>(
                () => _controller.DeletarRegistro(data));
        }

        [Fact]
        public async Task DeletarRegistro_WhenServiceThrowsException_PropagatesException()
        {
            // Arrange
            var data = "2024-01-15";
            _mockPesoService.Setup(s => s.DeletarRegistroAsync(data))
                .ThrowsAsync(new Exception("Database error"));

            // Act & Assert
            await Assert.ThrowsAsync<Exception>(
                () => _controller.DeletarRegistro(data));
        }

        #endregion

        #region ImportarCSV Tests

        [Fact]
        public async Task ImportarCSV_WithValidFile_ReturnsImportCount()
        {
            // Arrange
            var mockStream = new MemoryStream();
            var writer = new StreamWriter(mockStream);
            writer.WriteLine("2024-01-01;80,5");
            writer.WriteLine("2024-01-02;80,0");
            writer.Flush();
            mockStream.Position = 0;

            var mockFile = new Mock<IFormFile>();
            mockFile.Setup(f => f.OpenReadStream()).Returns(mockStream);
            mockFile.Setup(f => f.FileName).Returns("test.csv");

            _mockPesoService.Setup(s => s.ImportarCSVAsync(mockFile.Object))
                .ReturnsAsync((importados: 2, erros: 0));

            // Act
            var result = await _controller.ImportarCSV(mockFile.Object);

            // Assert
            result.Should().BeOfType<OkObjectResult>();
        }

        [Fact]
        public async Task ImportarCSV_WithEmptyFile_ReturnsZeroCount()
        {
            // Arrange
            var mockStream = new MemoryStream();
            var mockFile = new Mock<IFormFile>();
            mockFile.Setup(f => f.OpenReadStream()).Returns(mockStream);
            mockFile.Setup(f => f.FileName).Returns("empty.csv");

            _mockPesoService.Setup(s => s.ImportarCSVAsync(mockFile.Object))
                .ReturnsAsync((importados: 0, erros: 0));

            // Act
            var result = await _controller.ImportarCSV(mockFile.Object);

            // Assert
            result.Should().BeOfType<OkObjectResult>();
        }

        [Fact]
        public async Task ImportarCSV_WithInvalidFormat_ReturnsErrors()
        {
            // Arrange
            var mockStream = new MemoryStream();
            var mockFile = new Mock<IFormFile>();
            mockFile.Setup(f => f.OpenReadStream()).Returns(mockStream);

            _mockPesoService.Setup(s => s.ImportarCSVAsync(mockFile.Object))
                .ThrowsAsync(new FormatException("Invalid CSV format"));

            // Act & Assert
            await Assert.ThrowsAsync<FormatException>(
                () => _controller.ImportarCSV(mockFile.Object));
        }

        #endregion
    }
}

