
using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Pagamento;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers;

[ApiController]
[Route("api/processos-infracao/{processoInfracaoId:long}/pagamentos")]
public class PagamentoController : ControllerBase
{
    private readonly IPagamentoService _pagamentoService;
    private readonly ILogger<PagamentoController> _logger;

    public PagamentoController(
        IPagamentoService pagamentoService,
        ILogger<PagamentoController> logger)
    {
        _pagamentoService = pagamentoService;
        _logger = logger;
    }

    /// <summary>
    /// Registra o pagamento da multa.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(PagamentoDTO), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public IActionResult Create(
        long processoInfracaoId,
        [FromBody] CreatePagamentoDTO dto)
    {
        _logger.LogInformation(
            "Registrando pagamento para o processo de infração {ProcessoInfracaoId}",
            processoInfracaoId);

        var pagamento = _pagamentoService.Create(processoInfracaoId, dto);

        _logger.LogInformation(
            "Pagamento {PagamentoId} registrado com sucesso para o processo {ProcessoInfracaoId}",
            pagamento.Id,
            processoInfracaoId);

        return CreatedAtAction(
            nameof(FindByProcessoInfracaoId),
            new { processoInfracaoId },
            pagamento);
    }

    /// <summary>
    /// Busca o pagamento de um processo de infração.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagamentoDTO), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult FindByProcessoInfracaoId(long processoInfracaoId)
    {
        _logger.LogInformation(
            "Buscando pagamento do processo de infração {ProcessoInfracaoId}",
            processoInfracaoId);

        var pagamento = _pagamentoService.FindByProcessoInfracaoId(
            processoInfracaoId);

        if (pagamento == null)
        {
            _logger.LogWarning(
                "Pagamento não encontrado para o processo {ProcessoInfracaoId}",
                processoInfracaoId);

            return NotFound(new
            {
                mensagem = "Pagamento não encontrado."
            });
        }

        _logger.LogInformation(
            "Pagamento {PagamentoId} encontrado para o processo {ProcessoInfracaoId}",
            pagamento.Id,
            processoInfracaoId);

        return Ok(pagamento);
    }
}
