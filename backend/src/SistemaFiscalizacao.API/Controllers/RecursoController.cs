
using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Recurso;
using SistemaFiscalizacao.Application.Exceptions;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers;

[ApiController]
[Route("api/processos-infracao/{processoInfracaoId:long}/recursos")]
public class RecursoController : ControllerBase
{
    private readonly IRecursoService _recursoService;
    private readonly ILogger<RecursoController> _logger;

    public RecursoController(
        IRecursoService recursoService,
        ILogger<RecursoController> logger)
    {
        _recursoService = recursoService;
        _logger = logger;
    }

    [HttpPost]
    [ProducesResponseType(typeof(RecursoDTO), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public IActionResult Create(
        long processoInfracaoId,
        [FromBody] CreateRecursoDTO dto)
    {
        _logger.LogInformation(
            "Criando recurso para o processo de infração {ProcessoInfracaoId}",
            processoInfracaoId);

        try
        {
            var recurso = _recursoService.Create(processoInfracaoId, dto);

            _logger.LogInformation(
                "Recurso {RecursoId} criado com sucesso para o processo {ProcessoInfracaoId}",
                recurso.Id,
                processoInfracaoId);

            return CreatedAtAction(
                nameof(FindAllByProcessoInfracaoId),
                new { processoInfracaoId },
                recurso);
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
                "Não foi possível criar recurso para o processo {ProcessoInfracaoId}",
                processoInfracaoId);

            return BadRequest(new { mensagem = ex.Message });
        }
        catch (ConflictException ex)
        {
            _logger.LogWarning(
                ex,
                "Conflito ao criar recurso para o processo {ProcessoInfracaoId}",
                processoInfracaoId);

            return Conflict(new { mensagem = ex.Message });
        }
    }

    [HttpGet]
    [ProducesResponseType(typeof(List<RecursoDTO>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult FindAllByProcessoInfracaoId(long processoInfracaoId)
    {
        _logger.LogInformation(
            "Buscando recursos do processo de infração {ProcessoInfracaoId}",
            processoInfracaoId);

        try
        {
            var recursos = _recursoService
                .FindAllByProcessoInfracaoId(processoInfracaoId);

            return Ok(recursos);
        }
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning(
                ex,
                "Processo de infração {ProcessoInfracaoId} não encontrado ao consultar recursos",
                processoInfracaoId);

            return NotFound(new { mensagem = ex.Message });
        }
    }

    [HttpPut("{recursoId:long}/decisao")]
    [ProducesResponseType(typeof(RecursoDTO), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult Decidir(
        long processoInfracaoId,
        long recursoId,
        [FromBody] DecidirRecursoDTO dto)
    {
        _logger.LogInformation(
            "Registrando decisão do recurso {RecursoId} do processo {ProcessoInfracaoId}",
            recursoId,
            processoInfracaoId);

        try
        {
            var recurso = _recursoService.Decidir(
                processoInfracaoId,
                recursoId,
                dto);

            _logger.LogInformation(
                "Decisão do recurso {RecursoId} registrada com sucesso",
                recursoId);

            return Ok(recurso);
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
                "Não foi possível decidir o recurso {RecursoId}",
                recursoId);

            return BadRequest(new { mensagem = ex.Message });
        }
    }
}
