using SistemaFiscalizacao.Application.DTOs.Pagamento;

namespace SistemaFiscalizacao.Application.Services
{
    public interface IPagamentoService
    {
        PagamentoDTO Create(long processoInfracaoId, CreatePagamentoDTO dto);

        PagamentoDTO? FindByProcessoInfracaoId(long processoInfracaoId);
    }
}