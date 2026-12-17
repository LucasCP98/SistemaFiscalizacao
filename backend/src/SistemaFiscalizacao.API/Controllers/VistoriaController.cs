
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

    /// <summary>
    /// Registra uma vistoria para a denúncia.
    /// </summary>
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

        var vistoria = _vistoriaService.Create(denunciaId, dto);

        _logger.LogInformation(
            "Vistoria {VistoriaId} criada para a denúncia {DenunciaId}",
            vistoria.Id,
            denunciaId);

        return StatusCode(
            StatusCodes.Status201Created,
            vistoria);
    }

    /// <summary>
    /// Lista as vistorias vinculadas a uma denúncia.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(List<VistoriaDTO>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult FindVistoriasByDenunciaId(long denunciaId)
    {
        _logger.LogInformation(
            "Consultando vistorias da denúncia {DenunciaId}",
            denunciaId);

        var vistorias =
            _vistoriaService.FindVistoriasByDenunciaId(denunciaId);

        if (vistorias is null)
        {
            _logger.LogWarning(
                "Denúncia {DenunciaId} não encontrada ao consultar vistorias",
                denunciaId);

            return NotFound(new
            {
                mensagem = "Denúncia não encontrada."
            });
        }

        _logger.LogInformation(
            "Encontradas {Quantidade} vistorias para a denúncia {DenunciaId}",
            vistorias.Count,
            denunciaId);

        return Ok(vistorias);
    }
}
