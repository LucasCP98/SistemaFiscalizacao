
using Moq;
using SistemaFiscalizacao.Application.DTOs.Pagamento;
using SistemaFiscalizacao.Application.Exceptions;
using SistemaFiscalizacao.Application.Services.Implementation;
using SistemaFiscalizacao.Domain.Entities;
using SistemaFiscalizacao.Domain.Enums;
using SistemaFiscalizacao.Infrastructure.Repositories;
using SistemaFiscalizacao.Infrastructure.Transactions;
using Xunit;

namespace SistemaFiscalizacao.Tests.Services
{
    public class PagamentoServiceTests
    {
        private readonly Mock<IRepository<ProcessoInfracao>> _processoRepository;
        private readonly Mock<IRepository<Multa>> _multaRepository;
        private readonly Mock<IRepository<Pagamento>> _pagamentoRepository;
        private readonly Mock<IRepository<Denuncia>> _denunciaRepository;
        private readonly Mock<ITransactionManager> _transactionManager;

        private readonly PagamentoServiceImplementation _service;

        public PagamentoServiceTests()
        {
            _processoRepository = new Mock<IRepository<ProcessoInfracao>>();
            _multaRepository = new Mock<IRepository<Multa>>();
            _pagamentoRepository = new Mock<IRepository<Pagamento>>();
            _denunciaRepository = new Mock<IRepository<Denuncia>>();
            _transactionManager = new Mock<ITransactionManager>();

            _transactionManager
                .Setup(t => t.ExecuteInTransaction(It.IsAny<Action>()))
                .Callback<Action>(operation => operation());

            _service = new PagamentoServiceImplementation(
                _processoRepository.Object,
                _multaRepository.Object,
                _pagamentoRepository.Object,
                _denunciaRepository.Object,
                _transactionManager.Object);
        }

        [Fact]
        public void Create_DeveRegistrarPagamentoComSucesso()
        {
            var processo = CriarProcesso();
            var multa = CriarMulta();
            var denuncia = CriarDenuncia();

            ConfigurarProcesso(processo);
            ConfigurarMulta(multa);
            ConfigurarPagamentos();
            ConfigurarDenuncia(denuncia);

            var dto = CriarDTO();

            var resultado = _service.Create(processo.Id, dto);

            Assert.NotNull(resultado);
            Assert.Equal(processo.Id, resultado.ProcessoInfracaoId);
            Assert.Equal(1500m, resultado.ValorPago);
            Assert.Equal(FormaPagamento.Pix, resultado.FormaPagamento);

            Assert.Equal(StatusProcessoInfracao.Pago, processo.Status);

            Assert.Equal(StatusDenuncia.Encerrada, denuncia.Status);
            Assert.Equal(
                ResultadoDenuncia.EncerradaComInfracao,
                denuncia.Resultado);

            _pagamentoRepository.Verify(
                r => r.Create(It.Is<Pagamento>(p =>
                    p.ProcessoInfracaoId == processo.Id &&
                    p.ValorPago == multa.Valor)),
                Times.Once);

            _processoRepository.Verify(
                r => r.Update(processo),
                Times.Once);

            _denunciaRepository.Verify(
                r => r.Update(denuncia),
                Times.Once);

            _transactionManager.Verify(
                t => t.ExecuteInTransaction(It.IsAny<Action>()),
                Times.Once);
        }

        [Fact]
        public void Create_DeveLancarExcecaoQuandoProcessoNaoExistir()
        {
            _processoRepository
                .Setup(r => r.FindById(1))
                .Returns((ProcessoInfracao)null!);

            Assert.Throws<KeyNotFoundException>(
                () => _service.Create(1, CriarDTO()));
        }

        [Fact]
        public void Create_DeveLancarExcecaoQuandoProcessoNaoEstiverAguardandoPagamento()
        {
            var processo = CriarProcesso();
            processo.Status = StatusProcessoInfracao.Aberto;

            ConfigurarProcesso(processo);

            Assert.Throws<InvalidOperationException>(
                () => _service.Create(processo.Id, CriarDTO()));
        }

        [Fact]
        public void Create_DeveLancarExcecaoQuandoMultaNaoExistir()
        {
            var processo = CriarProcesso();
            var denuncia = CriarDenuncia();

            ConfigurarProcesso(processo);
            ConfigurarMultas();
            ConfigurarDenuncia(denuncia);

            Assert.Throws<InvalidOperationException>(
                () => _service.Create(processo.Id, CriarDTO()));
        }

        [Fact]
        public void Create_DeveLancarExcecaoQuandoPagamentoJaExistir()
        {
            var processo = CriarProcesso();
            var denuncia = CriarDenuncia();

            ConfigurarProcesso(processo);
            ConfigurarMulta(CriarMulta());
            ConfigurarDenuncia(denuncia);

            _pagamentoRepository
                .Setup(r => r.FindAll())
                .Returns(new List<Pagamento>
                {
                    new Pagamento
                    {
                        Id = 1,
                        ProcessoInfracaoId = processo.Id,
                        ValorPago = 1500m
                    }
                });

            Assert.Throws<ConflictException>(
                () => _service.Create(processo.Id, CriarDTO()));
        }

        [Fact]
        public void Create_DeveLancarExcecaoQuandoValorForDiferenteDaMulta()
        {
            var processo = CriarProcesso();
            var denuncia = CriarDenuncia();

            ConfigurarProcesso(processo);
            ConfigurarMulta(CriarMulta());
            ConfigurarPagamentos();
            ConfigurarDenuncia(denuncia);

            var dto = CriarDTO();
            dto.ValorPago = 1000m;

            Assert.Throws<InvalidOperationException>(
                () => _service.Create(processo.Id, dto));
        }

        [Fact]
        public void Create_DeveLancarExcecaoQuandoFormaPagamentoForInvalida()
        {
            var processo = CriarProcesso();
            var denuncia = CriarDenuncia();

            ConfigurarProcesso(processo);
            ConfigurarMulta(CriarMulta());
            ConfigurarPagamentos();
            ConfigurarDenuncia(denuncia);

            var dto = CriarDTO();
            dto.FormaPagamento = (FormaPagamento)99;

            Assert.Throws<InvalidOperationException>(
                () => _service.Create(processo.Id, dto));
        }

        [Fact]
        public void FindByProcessoInfracaoId_DeveRetornarPagamentoQuandoExistir()
        {
            var processo = CriarProcesso();
            var pagamento = CriarPagamento();

            ConfigurarProcesso(processo);

            _pagamentoRepository
                .Setup(r => r.FindAll())
                .Returns(new List<Pagamento> { pagamento });

            var resultado = _service.FindByProcessoInfracaoId(processo.Id);

            Assert.NotNull(resultado);
            Assert.Equal(pagamento.Id, resultado.Id);
            Assert.Equal(pagamento.ProcessoInfracaoId, resultado.ProcessoInfracaoId);
            Assert.Equal(pagamento.ValorPago, resultado.ValorPago);
            Assert.Equal(pagamento.FormaPagamento, resultado.FormaPagamento);
        }

        [Fact]
        public void FindByProcessoInfracaoId_DeveRetornarNullQuandoPagamentoNaoExistir()
        {
            var processo = CriarProcesso();

            ConfigurarProcesso(processo);
            ConfigurarPagamentos();

            var resultado = _service.FindByProcessoInfracaoId(processo.Id);

            Assert.Null(resultado);
        }

        [Fact]
        public void FindByProcessoInfracaoId_DeveLancarExcecaoQuandoProcessoNaoExistir()
        {
            _processoRepository
                .Setup(r => r.FindById(1))
                .Returns((ProcessoInfracao)null!);

            Assert.Throws<KeyNotFoundException>(
                () => _service.FindByProcessoInfracaoId(1));
        }

        private void ConfigurarProcesso(ProcessoInfracao processo)
        {
            _processoRepository
                .Setup(r => r.FindById(processo.Id))
                .Returns(processo);
        }

        private void ConfigurarMulta(Multa multa)
        {
            _multaRepository
                .Setup(r => r.FindAll())
                .Returns(new List<Multa> { multa });
        }

        private void ConfigurarMultas()
        {
            _multaRepository
                .Setup(r => r.FindAll())
                .Returns(new List<Multa>());
        }

        private void ConfigurarPagamentos()
        {
            _pagamentoRepository
                .Setup(r => r.FindAll())
                .Returns(new List<Pagamento>());
        }

        private void ConfigurarDenuncia(Denuncia denuncia)
        {
            _denunciaRepository
                .Setup(r => r.FindById(denuncia.Id))
                .Returns(denuncia);
        }

        private static ProcessoInfracao CriarProcesso()
        {
            return new ProcessoInfracao
            {
                Id = 1,
                DenunciaId = 1,
                Status = StatusProcessoInfracao.AguardandoPagamento,
                ValorMulta = 1500m
            };
        }

        private static Multa CriarMulta()
        {
            return new Multa
            {
                Id = 1,
                ProcessoInfracaoId = 1,
                Valor = 1500m,
                ValorMinimo = 500m,
                ValorMaximo = 5000m
            };
        }

        private static Denuncia CriarDenuncia()
        {
            return new Denuncia
            {
                Id = 1,
                Status = StatusDenuncia.EmProcessoDeInfracao,
                Resultado = null
            };
        }

        private static Pagamento CriarPagamento()
        {
            return new Pagamento
            {
                Id = 1,
                ProcessoInfracaoId = 1,
                ValorPago = 1500m,
                DataPagamento = DateTime.UtcNow,
                FormaPagamento = FormaPagamento.Pix,
                DataCriacao = DateTime.UtcNow
            };
        }

        private static CreatePagamentoDTO CriarDTO()
        {
            return new CreatePagamentoDTO
            {
                ValorPago = 1500m,
                FormaPagamento = FormaPagamento.Pix,
                Observacao = "Pagamento realizado via PIX."
            };
        }
    }
}
