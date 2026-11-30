
using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Pagamento;
using SistemaFiscalizacao.Application.Exceptions;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers
{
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

        [HttpPost]
        [ProducesResponseType(typeof(PagamentoDTO), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public IActionResult Create(
            long processoInfracaoId,
            [FromBody] CreatePagamentoDTO dto)
        {
            try
            {
                var pagamento = _pagamentoService.Create(processoInfracaoId, dto);

                return CreatedAtAction(
                    nameof(FindByProcessoInfracaoId),
                    new { processoInfracaoId },
                    pagamento);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(
                    ex,
                    "Processo de infração {ProcessoInfracaoId} não encontrado.",
                    processoInfracaoId);

                return NotFound(new { mensagem = ex.Message });
            }
            catch (ConflictException ex)
            {
                _logger.LogWarning(
                    ex,
                    "Conflito ao registrar pagamento do processo {ProcessoInfracaoId}.",
                    processoInfracaoId);

                return Conflict(new { mensagem = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                _logger.LogWarning(
                    ex,
                    "Não foi possível registrar o pagamento do processo {ProcessoInfracaoId}.",
                    processoInfracaoId);

                return BadRequest(new { mensagem = ex.Message });
            }
        }

        [HttpGet]
        [ProducesResponseType(typeof(PagamentoDTO), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public IActionResult FindByProcessoInfracaoId(long processoInfracaoId)
        {
            try
            {
                var pagamento = _pagamentoService.FindByProcessoInfracaoId(
                    processoInfracaoId);

                if (pagamento == null)
                    return NotFound(new { mensagem = "Pagamento não encontrado." });

                return Ok(pagamento);
            }
            catch (KeyNotFoundException ex)
            {
                _logger.LogWarning(
                    ex,
                    "Processo de infração {ProcessoInfracaoId} não encontrado.",
                    processoInfracaoId);

                return NotFound(new { mensagem = ex.Message });
            }
        }
    }
}
