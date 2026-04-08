using CsvHelper;
using CsvHelper.Configuration;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PesoApi.Data;
using PesoApi.Models;
using System.Globalization;

namespace PesoApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PesosController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<PesosController> _logger;

    public PesosController(ApplicationDbContext context, ILogger<PesosController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PesoRegistro>>> GetPesos(
        [FromQuery] string? dataInicio = null,
        [FromQuery] string? dataFim = null)
    {
        try
        {
            var query = _context.PesoRegistros.AsQueryable();

            if (!string.IsNullOrEmpty(dataInicio))
            {
                query = query.Where(p => p.Data.CompareTo(dataInicio) >= 0);
            }

            if (!string.IsNullOrEmpty(dataFim))
            {
                query = query.Where(p => p.Data.CompareTo(dataFim) <= 0);
            }

            var pesos = await query
                .OrderBy(p => p.Data)
                .ToListAsync();

            return Ok(pesos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao buscar pesos");
            return StatusCode(500, new { message = "Erro ao buscar pesos" });
        }
    }

    [HttpGet("{data}")]
    public async Task<ActionResult<PesoRegistro>> GetPesoByData(string data)
    {
        try
        {
            // Validate date format YYYY-MM-DD
            if (!DateTime.TryParseExact(data, "yyyy-MM-dd", CultureInfo.InvariantCulture, 
                DateTimeStyles.None, out _))
            {
                return BadRequest(new { message = "Formato de data inválido. Use YYYY-MM-DD" });
            }

            var peso = await _context.PesoRegistros.FindAsync(data);

            if (peso == null)
            {
                return NotFound(new { message = "Registro não encontrado" });
            }

            return Ok(peso);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao buscar peso pela data");
            return StatusCode(500, new { message = "Erro ao buscar peso" });
        }
    }

    [HttpPost]
    public async Task<ActionResult<PesoRegistro>> CreateOrUpdatePeso([FromBody] CreatePesoDto dto)
    {
        try
        {
            // Validate date format
            if (!DateTime.TryParseExact(dto.Data, "yyyy-MM-dd", CultureInfo.InvariantCulture, 
                DateTimeStyles.None, out _))
            {
                return BadRequest(new { message = "Formato de data inválido. Use YYYY-MM-DD" });
            }

            // Validate weight
            if (dto.Peso <= 0 || dto.Peso > 500)
            {
                return BadRequest(new { message = "Peso deve estar entre 0,1 e 500 kg" });
            }

            // Check if record exists
            var existingPeso = await _context.PesoRegistros.FindAsync(dto.Data);

            if (existingPeso != null)
            {
                // Update
                existingPeso.Peso = dto.Peso;
                existingPeso.DataAtualizacao = DateTime.UtcNow;
                // No need to call Update() - entity is already tracked
            }
            else
            {
                // Create
                var novoPeso = new PesoRegistro
                {
                    Data = dto.Data,
                    Peso = dto.Peso,
                    DataCriacao = DateTime.UtcNow
                };
                _context.PesoRegistros.Add(novoPeso);
            }

            await _context.SaveChangesAsync();
            var resultado = await _context.PesoRegistros.FindAsync(dto.Data);

            return CreatedAtAction(nameof(GetPesoByData), new { data = dto.Data }, resultado);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao salvar peso");
            return StatusCode(500, new { message = "Erro ao salvar peso" });
        }
    }

    [HttpDelete("{data}")]
    public async Task<IActionResult> DeletePeso(string data)
    {
        try
        {
            var peso = await _context.PesoRegistros.FindAsync(data);

            if (peso == null)
            {
                return NotFound(new { message = "Registro não encontrado" });
            }

            _context.PesoRegistros.Remove(peso);
            await _context.SaveChangesAsync();

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao deletar peso");
            return StatusCode(500, new { message = "Erro ao deletar peso" });
        }
    }

    [HttpPost("import")]
    public async Task<ActionResult<ImportResultDto>> ImportCsv(IFormFile file)
    {
        try
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { message = "Arquivo não fornecido" });
            }

            if (!file.FileName.EndsWith(".csv", StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { message = "Arquivo deve ser CSV" });
            }

            var importados = 0;
            var erros = new List<string>();

            using (var stream = file.OpenReadStream())
            using (var reader = new StreamReader(stream))
            {
                string? line;
                int lineNumber = 0;
                while ((line = reader.ReadLine()) != null)
                {
                    lineNumber++;
                    if (string.IsNullOrWhiteSpace(line))
                        continue;

                    try
                    {
                        var parts = line.Split(',');
                        if (parts.Length != 2)
                        {
                            erros.Add($"Linha {lineNumber}: Formato inválido (esperado 2 colunas)");
                            continue;
                        }

                        var data = parts[0].Trim().Trim('"');
                        var pesoStr = parts[1].Trim().Trim('"');

                        // Validate date
                        if (!DateTime.TryParseExact(data, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _))
                        {
                            erros.Add($"Linha {lineNumber}: Data inválida: {data}");
                            continue;
                        }

                        // Parse weight - handle comma as decimal separator
                        pesoStr = pesoStr.Replace(',', '.');
                        if (!decimal.TryParse(pesoStr, CultureInfo.InvariantCulture, out var peso))
                        {
                            erros.Add($"Linha {lineNumber}: Peso inválido: {pesoStr}");
                            continue;
                        }

                        if (peso <= 0 || peso > 500)
                        {
                            erros.Add($"Linha {lineNumber}: Peso fora do intervalo (0.1-500 kg)");
                            continue;
                        }

                        var existingPeso = await _context.PesoRegistros.FindAsync(data);
                        if (existingPeso != null)
                        {
                            existingPeso.Peso = peso;
                            existingPeso.DataAtualizacao = DateTime.UtcNow;
                            // No need to call Update() - entity is already tracked
                        }
                        else
                        {
                            _context.PesoRegistros.Add(new PesoRegistro
                            {
                                Data = data,
                                Peso = peso,
                                DataCriacao = DateTime.UtcNow
                            });
                        }

                        importados++;
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Erro ao processar linha");
                        erros.Add($"Linha {lineNumber}: Erro ao processar - {ex.Message}");
                    }
                }

                if (importados > 0)
                {
                    await _context.SaveChangesAsync();
                }
            }

            return Ok(new ImportResultDto
            {
                Importados = importados,
                Erros = erros
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro ao importar arquivo CSV");
            return StatusCode(500, new { message = "Erro ao importar arquivo" });
        }
    }
}

public class CreatePesoDto
{
    public string Data { get; set; } = string.Empty;
    public decimal Peso { get; set; }
}

public class ImportPesoDto
{
    public string Data { get; set; } = string.Empty;
    public decimal Peso { get; set; }
}

public class ImportResultDto
{
    public int Importados { get; set; }
    public List<string> Erros { get; set; } = new();
}
