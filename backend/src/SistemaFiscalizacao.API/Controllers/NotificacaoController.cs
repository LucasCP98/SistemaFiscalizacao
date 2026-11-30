
using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Notificacao;
using SistemaFiscalizacao.Application.Exceptions;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers;

[ApiController]
[Route("api/denuncias/{denunciaId:long}/vistorias/{vistoriaId:long}/notificacoes")]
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

    [HttpPost]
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

        try
        {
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
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning(
                ex,
                "Recurso não encontrado ao criar notificação");

            return NotFound(new { mensagem = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(
                ex,
                "Não foi possível criar a notificação");

            return BadRequest(new { mensagem = ex.Message });
        }
        catch (ConflictException ex)
        {
            _logger.LogWarning(
                ex,
                "Conflito ao criar notificação para a vistoria {VistoriaId}",
                vistoriaId);

            return Conflict(new { mensagem = ex.Message });
        }
    }

    [HttpGet("/api/denuncias/{denunciaId:long}/notificacoes")]
    [ProducesResponseType(typeof(List<NotificacaoDTO>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult FindAllByDenunciaId(
        [FromRoute] long denunciaId)
    {
        _logger.LogInformation(
            "Buscando notificações da denúncia {DenunciaId}",
            denunciaId);

        try
        {
            var notificacoes = _notificacaoService
                .FindAllByDenunciaId(denunciaId);

            return Ok(notificacoes);
        }
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning(
                ex,
                "Denúncia {DenunciaId} não encontrada ao consultar notificações",
                denunciaId);

            return NotFound(new { mensagem = ex.Message });
        }
    }
}
