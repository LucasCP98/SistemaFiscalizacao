
using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Notificacao;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers;

[ApiController]
[Route("api/denuncias/{denunciaId:long}")]
public class NotificacaoController : ControllerBase
{
    private readonly INotificacaoService _notificacaoService;
    private readonly ILogger<NotificacaoController> _logger;

    public NotificacaoController(
        INotificacaoService notificacaoService,
        ILogger<NotificacaoController> logger)
    {
        _notificacaoService = notificacaoService;
        _logger = logger;
    }

    /// <summary>
    /// Emite uma notificação para a denúncia.
    /// </summary>
    [HttpPost("vistorias/{vistoriaId:long}/notificacoes")]
    [ProducesResponseType(typeof(NotificacaoDTO), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public IActionResult Create(
        [FromRoute] long denunciaId,
        [FromRoute] long vistoriaId,
        [FromBody] CreateNotificacaoDTO dto)
    {
        _logger.LogInformation(
            "Criando notificação para a denúncia {DenunciaId} e vistoria {VistoriaId}",
            denunciaId,
            vistoriaId);

        var notificacao = _notificacaoService.Create(
            denunciaId,
            vistoriaId,
            dto);

        _logger.LogInformation(
            "Notificação {NotificacaoId} criada com sucesso",
            notificacao.Id);

        return StatusCode(
            StatusCodes.Status201Created,
            notificacao);
    }

    /// <summary>
    /// Lista as notificações da denúncia.
    /// </summary>
    [HttpGet("notificacoes")]
    [ProducesResponseType(typeof(List<NotificacaoDTO>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult FindAllByDenunciaId(
        [FromRoute] long denunciaId)
    {
        _logger.LogInformation(
            "Buscando notificações da denúncia {DenunciaId}",
            denunciaId);

        var notificacoes = _notificacaoService
            .FindAllByDenunciaId(denunciaId);

        return Ok(notificacoes);
    }
}
