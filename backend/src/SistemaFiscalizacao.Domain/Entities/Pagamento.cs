using SistemaFiscalizacao.Domain.Enums;

namespace SistemaFiscalizacao.Domain.Entities
{
    public class Pagamento : BaseEntity
    {
        public long ProcessoInfracaoId { get; set; }

        public decimal ValorPago { get; set; }

        public DateTime DataPagamento { get; set; }

        public FormaPagamento FormaPagamento { get; set; }

        public string? Observacao { get; set; }

        public DateTime DataCriacao { get; set; }

        public ProcessoInfracao ProcessoInfracao { get; set; } = null!;
    }
}