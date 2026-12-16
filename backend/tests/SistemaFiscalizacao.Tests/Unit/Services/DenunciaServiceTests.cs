
using Moq;
using SistemaFiscalizacao.Application.DTOs.Denuncia;
using SistemaFiscalizacao.Application.Services.Implementation;
using SistemaFiscalizacao.Domain.Entities;
using SistemaFiscalizacao.Domain.Enums;
using SistemaFiscalizacao.Infrastructure.Repositories;

namespace SistemaFiscalizacao.Tests.Unit.Services;

public class DenunciaServiceTests
{
    private readonly Mock<IRepository<Denuncia>> _repositoryMock;
    private readonly DenunciaServiceImplementation _service;

    public DenunciaServiceTests()
    {
        _repositoryMock = new Mock<IRepository<Denuncia>>();
        _service = new DenunciaServiceImplementation(_repositoryMock.Object);
    }

    [Fact]
    public void Create_DenunciaValida_DeveRetornarDenunciaCriada()
    {
        var dto = new CreateDenunciaDTO
        {
            Descricao = "Construção irregular",
            Canal = "Site",
            Anonima = true
        };

        _repositoryMock
            .Setup(repository => repository.Create(It.IsAny<Denuncia>()))
            .Returns((Denuncia denuncia) =>
            {
                denuncia.Id = 1;
                return denuncia;
            });

        var resultado = _service.Create(dto);

        Assert.NotNull(resultado);
        Assert.Equal(1, resultado.Id);
        Assert.Equal(dto.Descricao, resultado.Descricao);
        Assert.Equal(dto.Canal, resultado.Canal);
        Assert.Equal(dto.Anonima, resultado.Anonima);
        Assert.False(string.IsNullOrWhiteSpace(resultado.Protocolo));

        _repositoryMock.Verify(
            repository => repository.Create(
                It.Is<Denuncia>(denuncia =>
                    denuncia.Descricao == dto.Descricao &&
                    denuncia.Canal == dto.Canal &&
                    denuncia.Anonima == dto.Anonima)),
            Times.Once);
    }

    [Fact]
    public void FindById_IdExistente_DeveRetornarDenuncia()
    {
        var denuncia = new Denuncia
        {
            Id = 1,
            Protocolo = "DEN-TESTE-001",
            Descricao = "Construção irregular",
            Canal = "Site",
            Anonima = true,
            DataCriacao = DateTime.UtcNow
        };

        _repositoryMock
            .Setup(repository => repository.FindById(1))
            .Returns(denuncia);

        var resultado = _service.FindById(1);

        Assert.NotNull(resultado);
        Assert.Equal(denuncia.Id, resultado.Id);
        Assert.Equal(denuncia.Protocolo, resultado.Protocolo);
        Assert.Equal(denuncia.Descricao, resultado.Descricao);

        _repositoryMock.Verify(
            repository => repository.FindById(1),
            Times.Once);
    }

    [Fact]
    public void FindById_IdInexistente_DeveRetornarNull()
    {
        _repositoryMock
            .Setup(repository => repository.FindById(999))
            .Returns((Denuncia?)null);

        var resultado = _service.FindById(999);

        Assert.Null(resultado);

        _repositoryMock.Verify(
            repository => repository.FindById(999),
            Times.Once);
    }

    [Fact]
    public void FindAll_ComDenunciasCadastradas_DeveRetornarLista()
    {
        var denuncias = new List<Denuncia>
        {
            new()
            {
                Id = 1,
                Protocolo = "DEN-TESTE-001",
                Descricao = "Construção irregular",
                Canal = "Site",
                Anonima = true,
                DataCriacao = DateTime.UtcNow
            },
            new()
            {
                Id = 2,
                Protocolo = "DEN-TESTE-002",
                Descricao = "Descarte irregular de resíduos",
                Canal = "Telefone",
                Anonima = false,
                DataCriacao = DateTime.UtcNow
            }
        };

        _repositoryMock
            .Setup(repository => repository.FindAll())
            .Returns(denuncias);

        var resultado = _service.FindAll();

        Assert.NotNull(resultado);
        Assert.Equal(2, resultado.Count);
        Assert.Equal(1, resultado[0].Id);
        Assert.Equal(2, resultado[1].Id);

        _repositoryMock.Verify(
            repository => repository.FindAll(),
            Times.Once);
    }

    [Fact]
    public void FindAll_SemDenuncias_DeveRetornarListaVazia()
    {
        _repositoryMock
            .Setup(repository => repository.FindAll())
            .Returns(new List<Denuncia>());

        var resultado = _service.FindAll();

        Assert.NotNull(resultado);
        Assert.Empty(resultado);

        _repositoryMock.Verify(
            repository => repository.FindAll(),
            Times.Once);
    }

    [Fact]
    public void AlterarStatus_TransicaoValida_DeveAtualizarStatus()
    {
        var denuncia = CriarDenuncia(StatusDenuncia.Recebida);

        ConfigurarDenuncia(denuncia);

        var dto = new AlterarStatusDenunciaDTO
        {
            Status = StatusDenuncia.EmTriagem,
            Resultado = null
        };

        var resultado = _service.AlterarStatus(denuncia.Id, dto);

        Assert.NotNull(resultado);
        Assert.Equal(StatusDenuncia.EmTriagem, resultado.Status);
        Assert.Null(resultado.Resultado);

        _repositoryMock.Verify(
            repository => repository.Update(denuncia),
            Times.Once);
    }

    [Fact]
    public void AlterarStatus_TransicaoInvalida_DeveLancarExcecao()
    {
        var denuncia = CriarDenuncia(StatusDenuncia.Recebida);

        ConfigurarDenuncia(denuncia);

        var dto = new AlterarStatusDenunciaDTO
        {
            Status = StatusDenuncia.Encerrada,
            Resultado = ResultadoDenuncia.Improcedente
        };

        Assert.Throws<InvalidOperationException>(
            () => _service.AlterarStatus(denuncia.Id, dto));

        _repositoryMock.Verify(
            repository => repository.Update(It.IsAny<Denuncia>()),
            Times.Never);
    }

    [Fact]
    public void AlterarStatus_IdInexistente_DeveRetornarNull()
    {
        _repositoryMock
            .Setup(repository => repository.FindById(999))
            .Returns((Denuncia?)null);

        var dto = new AlterarStatusDenunciaDTO
        {
            Status = StatusDenuncia.EmTriagem
        };

        var resultado = _service.AlterarStatus(999, dto);

        Assert.Null(resultado);

        _repositoryMock.Verify(
            repository => repository.Update(It.IsAny<Denuncia>()),
            Times.Never);
    }

    [Fact]
    public void AlterarStatus_EncerrarSemResultado_DeveLancarExcecao()
    {
        var denuncia = CriarDenuncia(StatusDenuncia.EmVistoria);

        ConfigurarDenuncia(denuncia);

        var dto = new AlterarStatusDenunciaDTO
        {
            Status = StatusDenuncia.Encerrada,
            Resultado = null
        };

        Assert.Throws<InvalidOperationException>(
            () => _service.AlterarStatus(denuncia.Id, dto));

        _repositoryMock.Verify(
            repository => repository.Update(It.IsAny<Denuncia>()),
            Times.Never);
    }

    [Fact]
    public void AlterarStatus_ResultadoInvalido_DeveLancarExcecao()
    {
        var denuncia = CriarDenuncia(StatusDenuncia.EmVistoria);

        ConfigurarDenuncia(denuncia);

        var dto = new AlterarStatusDenunciaDTO
        {
            Status = StatusDenuncia.Encerrada,
            Resultado = (ResultadoDenuncia)99
        };

        Assert.Throws<InvalidOperationException>(
            () => _service.AlterarStatus(denuncia.Id, dto));

        _repositoryMock.Verify(
            repository => repository.Update(It.IsAny<Denuncia>()),
            Times.Never);
    }

    [Fact]
    public void AlterarStatus_EncerrarComResultadoValido_DeveAtualizarDenuncia()
    {
        var denuncia = CriarDenuncia(StatusDenuncia.EmVistoria);

        ConfigurarDenuncia(denuncia);

        var dto = new AlterarStatusDenunciaDTO
        {
            Status = StatusDenuncia.Encerrada,
            Resultado = ResultadoDenuncia.Improcedente
        };

        var resultado = _service.AlterarStatus(denuncia.Id, dto);

        Assert.NotNull(resultado);
        Assert.Equal(StatusDenuncia.Encerrada, resultado.Status);
        Assert.Equal(ResultadoDenuncia.Improcedente, resultado.Resultado);

        _repositoryMock.Verify(
            repository => repository.Update(denuncia),
            Times.Once);
    }

    [Fact]
    public void AlterarStatus_EncerrarComInfracao_DeveLancarExcecao()
    {
        var denuncia = CriarDenuncia(StatusDenuncia.EmVistoria);

        ConfigurarDenuncia(denuncia);

        var dto = new AlterarStatusDenunciaDTO
        {
            Status = StatusDenuncia.Encerrada,
            Resultado = ResultadoDenuncia.EncerradaComInfracao
        };

        Assert.Throws<InvalidOperationException>(
            () => _service.AlterarStatus(denuncia.Id, dto));

        _repositoryMock.Verify(
            repository => repository.Update(It.IsAny<Denuncia>()),
            Times.Never);
    }

    [Fact]
    public void AlterarStatus_InformarResultadoSemEncerrar_DeveLancarExcecao()
    {
        var denuncia = CriarDenuncia(StatusDenuncia.Recebida);

        ConfigurarDenuncia(denuncia);

        var dto = new AlterarStatusDenunciaDTO
        {
            Status = StatusDenuncia.EmTriagem,
            Resultado = ResultadoDenuncia.Improcedente
        };

        Assert.Throws<InvalidOperationException>(
            () => _service.AlterarStatus(denuncia.Id, dto));

        _repositoryMock.Verify(
            repository => repository.Update(It.IsAny<Denuncia>()),
            Times.Never);
    }

    [Fact]
    public void AlterarStatus_StatusInvalido_DeveLancarExcecao()
    {
        var denuncia = CriarDenuncia(StatusDenuncia.Recebida);

        ConfigurarDenuncia(denuncia);

        var dto = new AlterarStatusDenunciaDTO
        {
            Status = (StatusDenuncia)99
        };

        Assert.Throws<InvalidOperationException>(
            () => _service.AlterarStatus(denuncia.Id, dto));

        _repositoryMock.Verify(
            repository => repository.Update(It.IsAny<Denuncia>()),
            Times.Never);
    }

    private void ConfigurarDenuncia(Denuncia denuncia)
    {
        _repositoryMock
            .Setup(repository => repository.FindById(denuncia.Id))
            .Returns(denuncia);
    }

    private static Denuncia CriarDenuncia(StatusDenuncia status)
    {
        return new Denuncia
        {
            Id = 1,
            Protocolo = "DEN-TESTE-001",
            Descricao = "Construção irregular",
            Canal = "Site",
            Anonima = true,
            DataCriacao = DateTime.UtcNow,
            Status = status,
            Resultado = null
        };
    }
}
