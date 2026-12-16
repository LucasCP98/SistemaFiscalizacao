
using SistemaFiscalizacao.Application.DTOs.Pagamento;
using SistemaFiscalizacao.Application.Exceptions;
using SistemaFiscalizacao.Application.Services;
using SistemaFiscalizacao.Domain.Entities;
using SistemaFiscalizacao.Domain.Enums;
using SistemaFiscalizacao.Infrastructure.Repositories;
using SistemaFiscalizacao.Infrastructure.Transactions;

namespace SistemaFiscalizacao.Application.Services.Implementation
{
    public class PagamentoServiceImplementation : IPagamentoService
    {
        private readonly IRepository<ProcessoInfracao> _processoRepository;
        private readonly IRepository<Multa> _multaRepository;
        private readonly IRepository<Pagamento> _pagamentoRepository;
        private readonly IRepository<Denuncia> _denunciaRepository;
        private readonly ITransactionManager _transactionManager;

        public PagamentoServiceImplementation(
            IRepository<ProcessoInfracao> processoRepository,
            IRepository<Multa> multaRepository,
            IRepository<Pagamento> pagamentoRepository,
            IRepository<Denuncia> denunciaRepository,
            ITransactionManager transactionManager)
        {
            _processoRepository = processoRepository;
            _multaRepository = multaRepository;
            _pagamentoRepository = pagamentoRepository;
            _denunciaRepository = denunciaRepository;
            _transactionManager = transactionManager;
        }

        public PagamentoDTO Create(
            long processoInfracaoId,
            CreatePagamentoDTO dto)
        {
            var processo = _processoRepository.FindById(processoInfracaoId);

            if (processo == null)
                throw new KeyNotFoundException(
                    "Processo de infração não encontrado.");

            if (processo.Status != StatusProcessoInfracao.AguardandoPagamento)
                throw new InvalidOperationException(
                    "O processo não está aguardando pagamento.");

            var denuncia = _denunciaRepository.FindById(processo.DenunciaId);

            if (denuncia == null)
                throw new KeyNotFoundException(
                    "Denúncia vinculada ao processo não encontrada.");

            var multa = _multaRepository.FindAll()
                .FirstOrDefault(m => m.ProcessoInfracaoId == processoInfracaoId);

            if (multa == null)
                throw new InvalidOperationException(
                    "Não existe multa vinculada a este processo.");

            var pagamentoExistente = _pagamentoRepository.FindAll()
                .Any(p => p.ProcessoInfracaoId == processoInfracaoId);

            if (pagamentoExistente)
                throw new ConflictException(
                    "Já existe um pagamento registrado para este processo.");

            if (dto.ValorPago != multa.Valor)
                throw new InvalidOperationException(
                    "O valor pago deve ser igual ao valor da multa.");

            if (!Enum.IsDefined(typeof(FormaPagamento), dto.FormaPagamento))
                throw new InvalidOperationException(
                    "Forma de pagamento inválida.");

            var dataPagamento = DateTime.UtcNow;

            var pagamento = new Pagamento
            {
                ProcessoInfracaoId = processoInfracaoId,
                ValorPago = dto.ValorPago,
                DataPagamento = dataPagamento,
                FormaPagamento = dto.FormaPagamento,
                Observacao = string.IsNullOrWhiteSpace(dto.Observacao)
                    ? null
                    : dto.Observacao.Trim(),
                DataCriacao = dataPagamento
            };

            _transactionManager.ExecuteInTransaction(() =>
            {
                _pagamentoRepository.Create(pagamento);

                processo.Status = StatusProcessoInfracao.Pago;
                _processoRepository.Update(processo);

                denuncia.Status = StatusDenuncia.Encerrada;
                denuncia.Resultado = ResultadoDenuncia.EncerradaComInfracao;
                _denunciaRepository.Update(denuncia);
            });

            return MapearDTO(pagamento);
        }

        public PagamentoDTO? FindByProcessoInfracaoId(long processoInfracaoId)
        {
            var processo = _processoRepository.FindById(processoInfracaoId);

            if (processo == null)
                throw new KeyNotFoundException(
                    "Processo de infração não encontrado.");

            var pagamento = _pagamentoRepository.FindAll()
                .FirstOrDefault(p => p.ProcessoInfracaoId == processoInfracaoId);

            return pagamento == null ? null : MapearDTO(pagamento);
        }

        private static PagamentoDTO MapearDTO(Pagamento pagamento)
        {
            return new PagamentoDTO
            {
                Id = pagamento.Id,
                ProcessoInfracaoId = pagamento.ProcessoInfracaoId,
                ValorPago = pagamento.ValorPago,
                DataPagamento = pagamento.DataPagamento,
                FormaPagamento = pagamento.FormaPagamento,
                Observacao = pagamento.Observacao,
                DataCriacao = pagamento.DataCriacao
            };
        }
    }
}
