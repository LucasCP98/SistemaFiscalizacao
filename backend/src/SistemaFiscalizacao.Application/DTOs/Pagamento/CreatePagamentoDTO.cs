using System.ComponentModel.DataAnnotations;
using SistemaFiscalizacao.Domain.Enums;

namespace SistemaFiscalizacao.Application.DTOs.Pagamento
{
    public class CreatePagamentoDTO
    {
        [Range(0.01, double.MaxValue)]
        public decimal ValorPago { get; set; }

        [Required]
        public FormaPagamento FormaPagamento { get; set; }

        [StringLength(500)]
        public string? Observacao { get; set; }
    }
}