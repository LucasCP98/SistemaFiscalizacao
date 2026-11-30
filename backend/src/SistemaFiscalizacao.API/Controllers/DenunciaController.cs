
using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Denuncia;
using SistemaFiscalizacao.Application.Exceptions;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers;

[ApiController]
[Route("api/denuncias")]
public class DenunciaController : ControllerBase
{
    private readonly IDenunciaService _denunciaService;
    private readonly ILogger<DenunciaController> _logger;

    public DenunciaController(
        IDenunciaService denunciaService,
        ILogger<DenunciaController> logger)
    {
        _denunciaService = denunciaService;
        _logger = logger;
    }

    [HttpGet]
    [ProducesResponseType(typeof(List<DenunciaDTO>), StatusCodes.Status200OK)]
    public IActionResult Get()
    {
        _logger.LogInformation("Buscando todas as denúncias");

        return Ok(_denunciaService.FindAll());
    }

    [HttpGet("{id:long}")]
    [ProducesResponseType(typeof(DenunciaDTO), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult Get(long id)
    {
        _logger.LogInformation(
            "Buscando denúncia com ID: {Id}",
            id);

        var denuncia = _denunciaService.FindById(id);

        if (denuncia == null)
        {
            _logger.LogWarning(
                "Denúncia com ID {Id} não encontrada",
                id);

            return NotFound();
        }

        return Ok(denuncia);
    }

    [HttpPost]
    [ProducesResponseType(typeof(DenunciaDTO), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public IActionResult Post([FromBody] CreateDenunciaDTO denuncia)
    {
        _logger.LogInformation("Criando nova denúncia");

        var createdDenuncia = _denunciaService.Create(denuncia);

        _logger.LogInformation(
            "Denúncia criada com sucesso. ID: {Id}",
            createdDenuncia.Id);

        return CreatedAtAction(
            nameof(Get),
            new { id = createdDenuncia.Id },
            createdDenuncia);
    }

    [HttpPatch("{id:long}/status")]
    [ProducesResponseType(typeof(DenunciaDTO), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult AlterarStatus(
        long id,
        [FromBody] AlterarStatusDenunciaDTO dto)
    {
        _logger.LogInformation(
            "Alterando status da denúncia {Id}",
            id);

        try
        {
            var denuncia = _denunciaService.AlterarStatus(id, dto);

            if (denuncia is null)
            {
                _logger.LogWarning(
                    "Denúncia com ID {Id} não encontrada para alteração de status",
                    id);

                return NotFound();
            }

            _logger.LogInformation(
                "Status da denúncia {Id} alterado com sucesso",
                id);

            return Ok(denuncia);
        }
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning(
                "Denúncia com ID {Id} não encontrada: {Mensagem}",
                id,
                ex.Message);

            return NotFound(new { mensagem = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(
                "Não foi possível alterar o status da denúncia {Id}: {Mensagem}",
                id,
                ex.Message);

            return BadRequest(new { mensagem = ex.Message });
        }
        catch (ConflictException ex)
        {
            _logger.LogWarning(
                "Conflito ao alterar status da denúncia {Id}: {Mensagem}",
                id,
                ex.Message);

            return Conflict(new { mensagem = ex.Message });
        }
    }
}
