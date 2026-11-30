
using Moq;
using SistemaFiscalizacao.Application.DTOs.Regularizacao;
using SistemaFiscalizacao.Application.Services.Implementation;
using SistemaFiscalizacao.Domain.Entities;
using SistemaFiscalizacao.Domain.Enums;
using SistemaFiscalizacao.Infrastructure.Repositories;
using SistemaFiscalizacao.Infrastructure.Transactions;
using Xunit;

namespace SistemaFiscalizacao.Tests.Services;

public class RegularizacaoServiceTests
{
    private readonly Mock<IRepository<Denuncia>> _denunciaRepository;
    private readonly Mock<IRepository<Notificacao>> _notificacaoRepository;
    private readonly Mock<IRepository<Regularizacao>> _regularizacaoRepository;
    private readonly Mock<ITransactionManager> _transactionManager;

    private readonly RegularizacaoServiceImplementation _service;

    public RegularizacaoServiceTests()
    {
        _denunciaRepository = new Mock<IRepository<Denuncia>>();
        _notificacaoRepository = new Mock<IRepository<Notificacao>>();
        _regularizacaoRepository = new Mock<IRepository<Regularizacao>>();
        _transactionManager = new Mock<ITransactionManager>();

        // Simula a execução da operação dentro da transação.
        _transactionManager
            .Setup(x => x.ExecuteInTransaction(It.IsAny<Action>()))
            .Callback<Action>(action => action());

        _service = new RegularizacaoServiceImplementation(
            _denunciaRepository.Object,
            _notificacaoRepository.Object,
            _regularizacaoRepository.Object,
            _transactionManager.Object);
    }

    // Cenário 1: Criação de regularização com sucesso
    [Fact]
    public void Create_DeveCriarRegularizacao_QuandoDadosForemValidos()
    {
        ConfigurarDadosValidos();

        _regularizacaoRepository
            .Setup(x => x.FindAll())
            .Returns(new List<Regularizacao>());

        _regularizacaoRepository
            .Setup(x => x.Create(It.IsAny<Regularizacao>()))
            .Callback<Regularizacao>(r => r.Id = 1);

        var resultado = _service.Create(1, 1, CriarDTO());

        Assert.NotNull(resultado);
        Assert.Equal(1, resultado.Id);
        Assert.Equal(1, resultado.NotificacaoId);
        Assert.Equal("A construção foi regularizada.", resultado.Descricao);
        Assert.True(resultado.DentroDoPrazo);

        _regularizacaoRepository.Verify(
            x => x.Create(It.IsAny<Regularizacao>()),
            Times.Once);

        _denunciaRepository.Verify(
            x => x.Update(It.Is<Denuncia>(
                d => d.Status == StatusDenuncia.AguardandoNovaVistoria)),
            Times.Once);

        _transactionManager.Verify(
            x => x.ExecuteInTransaction(It.IsAny<Action>()),
            Times.Once);
    }

    // Cenário 2: Denúncia não encontrada
    [Fact]
    public void Create_DeveLancarExcecao_QuandoDenunciaNaoExistir()
    {
        _denunciaRepository
            .Setup(x => x.FindById(1))
            .Returns((Denuncia)null!);

        var exception = Assert.Throws<KeyNotFoundException>(
            () => _service.Create(1, 1, CriarDTO()));

        Assert.Equal("Denúncia não encontrada.", exception.Message);

        _regularizacaoRepository.Verify(
            x => x.Create(It.IsAny<Regularizacao>()),
            Times.Never);
    }

    // Cenário 3: Notificação não encontrada
    [Fact]
    public void Create_DeveLancarExcecao_QuandoNotificacaoNaoExistir()
    {
        _denunciaRepository
            .Setup(x => x.FindById(1))
            .Returns(CriarDenuncia());

        _notificacaoRepository
            .Setup(x => x.FindById(1))
            .Returns((Notificacao)null!);

        var exception = Assert.Throws<KeyNotFoundException>(
            () => _service.Create(1, 1, CriarDTO()));

        Assert.Equal("Notificação não encontrada.", exception.Message);
    }

    // Cenário 4: Notificação não pertence à denúncia
    [Fact]
    public void Create_DeveLancarExcecao_QuandoNotificacaoNaoPertencerADenuncia()
    {
        ConfigurarDadosValidos();

        var notificacao = CriarNotificacao();
        notificacao.DenunciaId = 2;

        _notificacaoRepository
            .Setup(x => x.FindById(1))
            .Returns(notificacao);

        var exception = Assert.Throws<InvalidOperationException>(
            () => _service.Create(1, 1, CriarDTO()));

        Assert.Equal(
            "A notificação informada não pertence à denúncia.",
            exception.Message);
    }

    // Cenário 5: Denúncia com status inválido
    [Fact]
    public void Create_DeveLancarExcecao_QuandoDenunciaNaoEstiverAguardandoRegularizacao()
    {
        var denuncia = CriarDenuncia();
        denuncia.Status = StatusDenuncia.EmTriagem;

        _denunciaRepository
            .Setup(x => x.FindById(1))
            .Returns(denuncia);

        _notificacaoRepository
            .Setup(x => x.FindById(1))
            .Returns(CriarNotificacao());

        var exception = Assert.Throws<InvalidOperationException>(
            () => _service.Create(1, 1, CriarDTO()));

        Assert.Equal(
            "A denúncia não está aguardando regularização.",
            exception.Message);
    }

    // Cenário 6: Descrição vazia
    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void Create_DeveLancarExcecao_QuandoDescricaoForVazia(string descricao)
    {
        ConfigurarDadosValidos();

        var dto = new CreateRegularizacaoDTO
        {
            Descricao = descricao
        };

        var exception = Assert.Throws<InvalidOperationException>(
            () => _service.Create(1, 1, dto));

        Assert.Equal(
            "A descrição da regularização é obrigatória.",
            exception.Message);
    }

    // Cenário 7: Regularização já existente
    [Fact]
    public void Create_DeveLancarExcecao_QuandoJaExistirRegularizacaoParaNotificacao()
    {
        ConfigurarDadosValidos();

        _regularizacaoRepository
            .Setup(x => x.FindAll())
            .Returns(new List<Regularizacao>
            {
                new()
                {
                    Id = 1,
                    NotificacaoId = 1,
                    Descricao = "Regularização anterior."
                }
            });

        var exception = Assert.Throws<InvalidOperationException>(
            () => _service.Create(1, 1, CriarDTO()));

        Assert.Equal(
            "Já existe uma regularização registrada para essa notificação.",
            exception.Message);

        _regularizacaoRepository.Verify(
            x => x.Create(It.IsAny<Regularizacao>()),
            Times.Never);

        _transactionManager.Verify(
            x => x.ExecuteInTransaction(It.IsAny<Action>()),
            Times.Never);
    }

    // Cenário 8: Regularização realizada fora do prazo
    [Fact]
    public void Create_DeveRegistrarForaDoPrazo_QuandoDataLimiteJaTiverPassado()
    {
        ConfigurarDadosValidos();

        var notificacao = CriarNotificacao();
        notificacao.DataLimite = DateTime.UtcNow.AddDays(-1);

        _notificacaoRepository
            .Setup(x => x.FindById(1))
            .Returns(notificacao);

        _regularizacaoRepository
            .Setup(x => x.FindAll())
            .Returns(new List<Regularizacao>());

        var resultado = _service.Create(1, 1, CriarDTO());

        Assert.False(resultado.DentroDoPrazo);

        _regularizacaoRepository.Verify(
            x => x.Create(It.IsAny<Regularizacao>()),
            Times.Once);
    }

    // Cenário 9: Descrição deve ser armazenada sem espaços nas extremidades
    [Fact]
    public void Create_DeveRemoverEspacosDaDescricao_QuandoDadosForemValidos()
    {
        ConfigurarDadosValidos();

        _regularizacaoRepository
            .Setup(x => x.FindAll())
            .Returns(new List<Regularizacao>());

        var dto = new CreateRegularizacaoDTO
        {
            Descricao = "  A construção foi regularizada.  "
        };

        var resultado = _service.Create(1, 1, dto);

        Assert.Equal(
            "A construção foi regularizada.",
            resultado.Descricao);
    }

    // Métodos auxiliares

    private static Denuncia CriarDenuncia()
    {
        return new Denuncia
        {
            Id = 1,
            Status = StatusDenuncia.AguardandoRegularizacao
        };
    }

    private static Notificacao CriarNotificacao()
    {
        return new Notificacao
        {
            Id = 1,
            DenunciaId = 1,
            DataLimite = DateTime.UtcNow.AddDays(15)
        };
    }

    private static CreateRegularizacaoDTO CriarDTO()
    {
        return new CreateRegularizacaoDTO
        {
            Descricao = "A construção foi regularizada."
        };
    }

    private void ConfigurarDadosValidos()
    {
        _denunciaRepository
            .Setup(x => x.FindById(1))
            .Returns(CriarDenuncia());

        _notificacaoRepository
            .Setup(x => x.FindById(1))
            .Returns(CriarNotificacao());
    }
}
