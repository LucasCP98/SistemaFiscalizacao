using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.ProcessoInfracao;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers;

[ApiController]
[Route("api")]
public class ProcessoInfracaoController : ControllerBase
{
    private readonly IProcessoInfracaoService _processoInfracaoService;
    private readonly ILogger<ProcessoInfracaoController> _logger;

    public ProcessoInfracaoController(
        IProcessoInfracaoService processoInfracaoService,
        ILogger<ProcessoInfracaoController> logger)
    {
        _processoInfracaoService = processoInfracaoService;
        _logger = logger;
    }

    /// <summary>
    /// Abre um processo de infração.
    /// </summary>
    [HttpPost("denuncias/{denunciaId:long}/processos-infracao")]
    [ProducesResponseType(typeof(ProcessoInfracaoDTO), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public IActionResult Create(
        long denunciaId,
        [FromBody] CreateProcessoInfracaoDTO dto)
    {
        _logger.LogInformation(
            "Criando processo de infração para a denúncia {DenunciaId}",
            denunciaId);

        var processo = _processoInfracaoService.Create(denunciaId, dto);

        _logger.LogInformation(
            "Processo de infração {ProcessoId} criado com sucesso",
            processo.Id);

        return CreatedAtAction(
            nameof(FindById),
            new { id = processo.Id },
            processo);
    }

    /// <summary>
    /// Busca um processo de infração pelo ID.
    /// </summary>
    [HttpGet("processos-infracao/{id:long}")]
    [ProducesResponseType(typeof(ProcessoInfracaoDTO), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult FindById(long id)
    {
        _logger.LogInformation(
            "Buscando processo de infração com ID {Id}",
            id);

        var processo = _processoInfracaoService.FindById(id);

        if (processo is null)
        {
            _logger.LogWarning(
                "Processo de infração com ID {Id} não encontrado",
                id);

            return NotFound(new
            {
                mensagem = "Processo de infração não encontrado."
            });
        }

        return Ok(processo);
    }

    /// <summary>
    /// Busca o processo de infração de uma denúncia.
    /// </summary>
    [HttpGet("denuncias/{denunciaId:long}/processos-infracao")]
    [ProducesResponseType(typeof(ProcessoInfracaoDTO), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult FindByDenunciaId(long denunciaId)
    {
        _logger.LogInformation(
            "Buscando processo de infração da denúncia {DenunciaId}",
            denunciaId);

        var processo = _processoInfracaoService.FindByDenunciaId(denunciaId);

        if (processo is null)
        {
            _logger.LogWarning(
                "Processo de infração não encontrado para a denúncia {DenunciaId}",
                denunciaId);

            return NotFound(new
            {
                mensagem = "Processo de infração não encontrado para esta denúncia."
            });
        }

        return Ok(processo);
    }
}
