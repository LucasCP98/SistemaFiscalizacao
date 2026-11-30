
using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Vistoria;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers;

[ApiController]
[Route("api/denuncias/{denunciaId:long}/vistorias")]
public class VistoriaController : ControllerBase
{
    private readonly IVistoriaService _vistoriaService;
    private readonly ILogger<VistoriaController> _logger;

    public VistoriaController(
        IVistoriaService vistoriaService,
        ILogger<VistoriaController> logger)
    {
        _vistoriaService = vistoriaService;
        _logger = logger;
    }

    [HttpPost]
    [ProducesResponseType(typeof(VistoriaDTO), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult Create(
        long denunciaId,
        [FromBody] CreateVistoriaDTO dto)
    {
        _logger.LogInformation(
            "Criando vistoria para a denúncia {DenunciaId}",
            denunciaId);

        try
        {
            var vistoria = _vistoriaService.Create(denunciaId, dto);

            _logger.LogInformation(
                "Vistoria {VistoriaId} criada para a denúncia {DenunciaId}",
                vistoria.Id,
                denunciaId);

            return Created(
                $"/api/denuncias/{denunciaId}/vistorias/{vistoria.Id}",
                vistoria);
        }
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning(
                ex,
                "Recurso não encontrado ao criar vistoria para a denúncia {DenunciaId}",
                denunciaId);

            return NotFound(new { mensagem = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            _logger.LogWarning(
                ex,
                "Não foi possível criar vistoria para a denúncia {DenunciaId}",
                denunciaId);

            return BadRequest(new { mensagem = ex.Message });
        }
    }
}
