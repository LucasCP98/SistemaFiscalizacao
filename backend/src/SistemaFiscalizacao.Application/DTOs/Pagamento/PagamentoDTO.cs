using SistemaFiscalizacao.Domain.Enums;

namespace SistemaFiscalizacao.Application.DTOs.Pagamento
{
    public class PagamentoDTO
    {
        public long Id { get; set; }

        public long ProcessoInfracaoId { get; set; }

        public decimal ValorPago { get; set; }

        public DateTime DataPagamento { get; set; }

        public FormaPagamento FormaPagamento { get; set; }

        public string? Observacao { get; set; }

        public DateTime DataCriacao { get; set; }
    }
}