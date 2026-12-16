using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Recurso;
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

    /// <summary>
    /// Registra um recurso contra a multa.
    /// </summary>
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

    /// <summary>
    /// Lista os recursos de um processo de infração.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(List<RecursoDTO>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult FindAllByProcessoInfracaoId(long processoInfracaoId)
    {
        _logger.LogInformation(
            "Buscando recursos do processo de infração {ProcessoInfracaoId}",
            processoInfracaoId);

        var recursos = _recursoService
            .FindAllByProcessoInfracaoId(processoInfracaoId);

        _logger.LogInformation(
            "Foram encontrados {QuantidadeRecursos} recursos para o processo {ProcessoInfracaoId}",
            recursos.Count,
            processoInfracaoId);

        return Ok(recursos);
    }

    /// <summary>
    /// Registra a decisão de um recurso.
    /// </summary>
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

        var recurso = _recursoService.Decidir(
            processoInfracaoId,
            recursoId,
            dto);

        _logger.LogInformation(
            "Decisão do recurso {RecursoId} registrada com sucesso",
            recursoId);

        return Ok(recurso);
    }
}
