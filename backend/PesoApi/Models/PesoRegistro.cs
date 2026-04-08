using System.ComponentModel.DataAnnotations;

namespace PesoApi.Models;

public class PesoRegistro
{
    [Key]
    public string Data { get; set; } = string.Empty; // YYYY-MM-DD format

    [Required]
    [Range(0.1, 500, ErrorMessage = "O peso deve estar entre 0,1 e 500 kg")]
    public decimal Peso { get; set; }

    public DateTime DataCriacao { get; set; } = DateTime.UtcNow;
    public DateTime? DataAtualizacao { get; set; }
}
