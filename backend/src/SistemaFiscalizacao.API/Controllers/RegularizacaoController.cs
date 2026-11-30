
using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Regularizacao;
using SistemaFiscalizacao.Application.Exceptions;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers;

[ApiController]
[Route("api/denuncias/{denunciaId:long}/notificacoes/{notificacaoId:long}/regularizacoes")]
public class RegularizacaoController : ControllerBase
{
    private readonly IRegularizacaoService _regularizacaoService;
    private readonly ILogger<RegularizacaoController> _logger;

    public RegularizacaoController(
        IRegularizacaoService regularizacaoService,
        ILogger<RegularizacaoController> logger)
    {
        _regularizacaoService = regularizacaoService;
        _logger = logger;
    }

    [HttpPost]
    [ProducesResponseType(typeof(RegularizacaoDTO), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public IActionResult Create(
        [FromRoute] long denunciaId,
        [FromRoute] long notificacaoId,
        [FromBody] CreateRegularizacaoDTO dto)
    {
        _logger.LogInformation(
            "Registrando regularização para a denúncia {DenunciaId} e notificação {NotificacaoId}",
            denunciaId,
            notificacaoId);

        try
        {
            var regularizacao = _regularizacaoService.Create(
                denunciaId,
                notificacaoId,
                dto);

            _logger.LogInformation(
                "Regularização {RegularizacaoId} registrada com sucesso",
                regularizacao.Id);

            return StatusCode(
                StatusCodes.Status201Created,
                regularizacao);
        }
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning(
                ex,
                "Denúncia ou notificação não encontrada ao registrar regularização");

            return NotFound(new { mensagem = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(
                ex,
                "Não foi possível registrar regularização para a notificação {NotificacaoId}",
                notificacaoId);

            return BadRequest(new { mensagem = ex.Message });
        }
        catch (ConflictException ex)
        {
            _logger.LogWarning(
                ex,
                "Conflito ao registrar regularização para a notificação {NotificacaoId}",
                notificacaoId);

            return Conflict(new { mensagem = ex.Message });
        }
    }
}
