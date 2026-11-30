
using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Multa;
using SistemaFiscalizacao.Application.Exceptions;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers;

[ApiController]
[Route("api/processos-infracao/{processoInfracaoId:long}/multas")]
public class MultaController : ControllerBase
{
    private readonly IMultaService _multaService;
    private readonly ILogger<MultaController> _logger;

    public MultaController(
        IMultaService multaService,
        ILogger<MultaController> logger)
    {
        _multaService = multaService;
        _logger = logger;
    }

    [HttpPost]
    [ProducesResponseType(typeof(MultaDTO), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public IActionResult Create(
        long processoInfracaoId,
        [FromBody] CreateMultaDTO dto)
    {
        _logger.LogInformation(
            "Criando multa para o processo de infração {ProcessoInfracaoId}",
            processoInfracaoId);

        try
        {
            var multa = _multaService.Create(processoInfracaoId, dto);

            _logger.LogInformation(
                "Multa {MultaId} criada com sucesso para o processo {ProcessoInfracaoId}",
                multa.Id,
                processoInfracaoId);

            return CreatedAtAction(
                nameof(FindByProcessoInfracaoId),
                new { processoInfracaoId },
                multa);
        }
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning(
                ex,
                "Processo de infração {ProcessoInfracaoId} não encontrado",
                processoInfracaoId);

            return NotFound(new { mensagem = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(
                ex,
                "Não foi possível criar multa para o processo {ProcessoInfracaoId}",
                processoInfracaoId);

            return BadRequest(new { mensagem = ex.Message });
        }
        catch (ConflictException ex)
        {
            _logger.LogWarning(
                ex,
                "Conflito ao criar multa para o processo {ProcessoInfracaoId}",
                processoInfracaoId);

            return Conflict(new { mensagem = ex.Message });
        }
    }

    [HttpGet]
    [ProducesResponseType(typeof(MultaDTO), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult FindByProcessoInfracaoId(long processoInfracaoId)
    {
        _logger.LogInformation(
            "Buscando multa do processo de infração {ProcessoInfracaoId}",
            processoInfracaoId);

        var multa = _multaService.FindByProcessoInfracaoId(processoInfracaoId);

        if (multa == null)
        {
            _logger.LogWarning(
                "Multa não encontrada para o processo {ProcessoInfracaoId}",
                processoInfracaoId);

            return NotFound(new
            {
                mensagem = "Multa não encontrada para este processo."
            });
        }

        return Ok(multa);
    }
}
