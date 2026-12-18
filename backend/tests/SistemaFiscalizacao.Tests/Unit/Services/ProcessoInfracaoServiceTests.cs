using Moq;
using SistemaFiscalizacao.Application.DTOs.ProcessoInfracao;
using SistemaFiscalizacao.Application.Exceptions;
using SistemaFiscalizacao.Application.Services.Implementation;
using SistemaFiscalizacao.Domain.Entities;
using SistemaFiscalizacao.Domain.Enums;
using SistemaFiscalizacao.Infrastructure.Repositories;
using Xunit;

namespace SistemaFiscalizacao.Tests.Services;

public class ProcessoInfracaoServiceTests
{
    private readonly Mock<IRepository<Denuncia>> _denunciaRepository;
    private readonly Mock<IRepository<Vistoria>> _vistoriaRepository;
    private readonly Mock<IRepository<ProcessoInfracao>> _processoRepository;

    private readonly ProcessoInfracaoServiceImplementation _service;

    public ProcessoInfracaoServiceTests()
    {
        _denunciaRepository = new Mock<IRepository<Denuncia>>();
        _vistoriaRepository = new Mock<IRepository<Vistoria>>();
        _processoRepository = new Mock<IRepository<ProcessoInfracao>>();

        _service = new ProcessoInfracaoServiceImplementation(
            _denunciaRepository.Object,
            _vistoriaRepository.Object,
            _processoRepository.Object);
    }

    // Cenário 1: Criação de processo com sucesso
    [Fact]
    public void Create_WithValidData_ShouldCreateProcessoInfracao()
    {
        var denuncia = CriarDenuncia();

        var vistoria = CriarVistoria(
            id: 10,
            numeroVistoria: 2,
            irregularidadeIdentificada: true);

        ConfigurarDenuncia(denuncia);
        ConfigurarVistorias(vistoria);
        ConfigurarProcessos();

        var dto = CriarDTO();

        var resultado = _service.Create(denuncia.Id, dto);

        Assert.Equal(denuncia.Id, resultado.DenunciaId);
        Assert.Equal(vistoria.Id, resultado.VistoriaId);
        Assert.Equal(StatusProcessoInfracao.Aberto, resultado.Status);
        Assert.Equal(
            "Infração constatada durante a vistoria.",
            resultado.Descricao);

        Assert.Null(resultado.ValorMulta);
        Assert.StartsWith("PROC-", resultado.NumeroProcesso);

        _processoRepository.Verify(
            x => x.Create(It.Is<ProcessoInfracao>(
                p => p.DenunciaId == denuncia.Id &&
                     p.VistoriaId == vistoria.Id)),
            Times.Once);
    }

    // Cenário 2: Denúncia não encontrada
    [Fact]
    public void Create_WithNonexistentDenuncia_ShouldThrowException()
    {
        _denunciaRepository
            .Setup(x => x.FindById(1))
            .Returns((Denuncia)null!);

        var exception = Assert.Throws<KeyNotFoundException>(
            () => _service.Create(1, CriarDTO()));

        Assert.Equal("Denúncia não encontrada.", exception.Message);

        _processoRepository.Verify(
            x => x.Create(It.IsAny<ProcessoInfracao>()),
            Times.Never);
    }

    // Cenário 3: Denúncia com status inválido
    [Fact]
    public void Create_WithInvalidStatus_ShouldThrowException()
    {
        var denuncia = CriarDenuncia();
        denuncia.Status = StatusDenuncia.Encerrada;

        ConfigurarDenuncia(denuncia);

        var exception = Assert.Throws<InvalidOperationException>(
            () => _service.Create(denuncia.Id, CriarDTO()));

        Assert.Contains("status adequado", exception.Message);
    }

    // Cenário 4: Processo já existente
    [Fact]
    public void Create_WhenProcessAlreadyExists_ShouldThrowConflictException()
    {
        var denuncia = CriarDenuncia();

        ConfigurarDenuncia(denuncia);

        _processoRepository
            .Setup(x => x.FindAll())
            .Returns(new List<ProcessoInfracao>
            {
                new()
                {
                    Id = 1,
                    DenunciaId = denuncia.Id
                }
            });

        var exception = Assert.Throws<ConflictException>(
            () => _service.Create(denuncia.Id, CriarDTO()));

        Assert.Equal(
            "Já existe um processo de infração para esta denúncia.",
            exception.Message);

        _processoRepository.Verify(
            x => x.Create(It.IsAny<ProcessoInfracao>()),
            Times.Never);
    }

    // Cenário 5: Descrição vazia
    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void Create_WithEmptyDescription_ShouldThrowException(string descricao)
    {
        var denuncia = CriarDenuncia();

        ConfigurarDenuncia(denuncia);
        ConfigurarProcessos();

        var dto = new CreateProcessoInfracaoDTO
        {
            Descricao = descricao
        };

        var exception = Assert.Throws<InvalidOperationException>(
            () => _service.Create(denuncia.Id, dto));

        Assert.Equal(
            "A descrição da infração é obrigatória.",
            exception.Message);
    }

    // Cenário 6: Nenhuma vistoria encontrada
    [Fact]
    public void Create_WithoutInspection_ShouldThrowException()
    {
        var denuncia = CriarDenuncia();

        ConfigurarDenuncia(denuncia);
        ConfigurarProcessos();
        ConfigurarVistorias();

        var exception = Assert.Throws<InvalidOperationException>(
            () => _service.Create(denuncia.Id, CriarDTO()));

        Assert.Contains("Nenhuma vistoria", exception.Message);
    }

    // Cenário 7: Última vistoria sem irregularidade
    [Fact]
    public void Create_WhenLastInspectionHasNoIrregularity_ShouldThrowException()
    {
        var denuncia = CriarDenuncia();

        var vistoria = CriarVistoria(
            id: 10,
            numeroVistoria: 2,
            irregularidadeIdentificada: false);

        ConfigurarDenuncia(denuncia);
        ConfigurarProcessos();
        ConfigurarVistorias(vistoria);

        var exception = Assert.Throws<InvalidOperationException>(
            () => _service.Create(denuncia.Id, CriarDTO()));

        Assert.Contains(
            "não identificou irregularidade",
            exception.Message);
    }

    // Cenário 8: Busca por ID com processo existente
    [Fact]
    public void FindById_WithExistingProcess_ShouldReturnDTO()
    {
        var processo = CriarProcesso();

        _processoRepository
            .Setup(x => x.FindById(processo.Id))
            .Returns(processo);

        var resultado = _service.FindById(processo.Id);

        Assert.NotNull(resultado);
        Assert.Equal(processo.Id, resultado.Id);
        Assert.Equal(processo.DenunciaId, resultado.DenunciaId);
    }

    // Cenário 9: Busca por ID sem processo
    [Fact]
    public void FindById_WithNonexistentProcess_ShouldReturnNull()
    {
        _processoRepository
            .Setup(x => x.FindById(999))
            .Returns((ProcessoInfracao)null!);

        var resultado = _service.FindById(999);

        Assert.Null(resultado);
    }

    // Cenário 10: Busca por denúncia com processo existente
    [Fact]
    public void FindByDenunciaId_WithExistingProcess_ShouldReturnList()
    {
        var denuncia = CriarDenuncia();
        var processo = CriarProcesso();

        ConfigurarDenuncia(denuncia);

        _processoRepository
            .Setup(x => x.FindAll())
            .Returns(new List<ProcessoInfracao> { processo });

        var resultado = _service.FindByDenunciaId(denuncia.Id);

        Assert.Single(resultado);
        Assert.Equal(processo.Id, resultado[0].Id);
        Assert.Equal(processo.DenunciaId, resultado[0].DenunciaId);
    }

    // Cenário 11: Busca por denúncia sem processo
    [Fact]
    public void FindByDenunciaId_WithoutProcess_ShouldReturnEmptyList()
    {
        var denuncia = CriarDenuncia();

        ConfigurarDenuncia(denuncia);

        _processoRepository
            .Setup(x => x.FindAll())
            .Returns(new List<ProcessoInfracao>());

        var resultado = _service.FindByDenunciaId(denuncia.Id);

        Assert.NotNull(resultado);
        Assert.Empty(resultado);
    }

    // Cenário 12: Busca por denúncia inexistente
    [Fact]
    public void FindByDenunciaId_WithNonexistentDenuncia_ShouldThrowException()
    {
        _denunciaRepository
            .Setup(x => x.FindById(999))
            .Returns((Denuncia)null!);

        var exception = Assert.Throws<KeyNotFoundException>(
            () => _service.FindByDenunciaId(999));

        Assert.Equal("Denúncia não encontrada.", exception.Message);

        _processoRepository.Verify(
            x => x.FindAll(),
            Times.Never);
    }

    // Cenário 13: Selecionar a última vistoria
    [Fact]
    public void Create_ShouldUseLatestInspection()
    {
        var denuncia = CriarDenuncia();

        var primeiraVistoria = CriarVistoria(
            id: 10,
            numeroVistoria: 1,
            irregularidadeIdentificada: false);

        var segundaVistoria = CriarVistoria(
            id: 11,
            numeroVistoria: 2,
            irregularidadeIdentificada: true);

        ConfigurarDenuncia(denuncia);
        ConfigurarProcessos();
        ConfigurarVistorias(primeiraVistoria, segundaVistoria);

        var resultado = _service.Create(denuncia.Id, CriarDTO());

        Assert.Equal(segundaVistoria.Id, resultado.VistoriaId);
    }

    // Cenário 14: Remover espaços da descrição
    [Fact]
    public void Create_ShouldTrimDescription()
    {
        var denuncia = CriarDenuncia();

        ConfigurarDenuncia(denuncia);
        ConfigurarProcessos();

        ConfigurarVistorias(
            CriarVistoria(
                id: 10,
                numeroVistoria: 2,
                irregularidadeIdentificada: true));

        var dto = new CreateProcessoInfracaoDTO
        {
            Descricao = "  Infração constatada durante a vistoria.  "
        };

        var resultado = _service.Create(denuncia.Id, dto);

        Assert.Equal(
            "Infração constatada durante a vistoria.",
            resultado.Descricao);
    }

    // Métodos auxiliares

    private void ConfigurarDenuncia(Denuncia denuncia)
    {
        _denunciaRepository
            .Setup(x => x.FindById(denuncia.Id))
            .Returns(denuncia);
    }

    private void ConfigurarVistorias(params Vistoria[] vistorias)
    {
        _vistoriaRepository
            .Setup(x => x.FindAll())
            .Returns(vistorias.ToList());
    }

    private void ConfigurarProcessos()
    {
        _processoRepository
            .Setup(x => x.FindAll())
            .Returns(new List<ProcessoInfracao>());
    }

    private static Denuncia CriarDenuncia()
    {
        return new Denuncia
        {
            Id = 9,
            Status = StatusDenuncia.EmProcessoDeInfracao
        };
    }

    private static Vistoria CriarVistoria(
        long id,
        int numeroVistoria,
        bool irregularidadeIdentificada)
    {
        return new Vistoria
        {
            Id = id,
            DenunciaId = 9,
            NumeroVistoria = numeroVistoria,
            IrregularidadeIdentificada = irregularidadeIdentificada,
            DataVistoria = DateTime.UtcNow,
            Relato = "Vistoria realizada."
        };
    }

    private static CreateProcessoInfracaoDTO CriarDTO()
    {
        return new CreateProcessoInfracaoDTO
        {
            Descricao = "Infração constatada durante a vistoria."
        };
    }

    private static ProcessoInfracao CriarProcesso()
    {
        return new ProcessoInfracao
        {
            Id = 1,
            DenunciaId = 9,
            VistoriaId = 10,
            NumeroProcesso = "PROC-2026-000009",
            Descricao = "Infração constatada.",
            DataAbertura = DateTime.UtcNow,
            Status = StatusProcessoInfracao.Aberto,
            DataCriacao = DateTime.UtcNow
        };
    }
}
