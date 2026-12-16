using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Denuncia;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers;

[ApiController]
[Route("api/denuncias")]
public class DenunciaController : ControllerBase
{
    private readonly IDenunciaService _denunciaService;
    private readonly ILogger<DenunciaController> _logger;

    public DenunciaController(
        IDenunciaService denunciaService,
        ILogger<DenunciaController> logger)
    {
        _denunciaService = denunciaService;
        _logger = logger;
    }
    /// <summary>
    /// Lista todas as denúncias.
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(List<DenunciaDTO>), StatusCodes.Status200OK)]
    public IActionResult Get()
    {
        _logger.LogInformation("Buscando todas as denúncias");

        return Ok(_denunciaService.FindAll());
    }

    /// <summary>
    /// Busca uma denúncia pelo ID.
    /// </summary>
    [HttpGet("{id:long}")]
    [ProducesResponseType(typeof(DenunciaDTO), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public IActionResult Get(long id)
    {
        _logger.LogInformation(
            "Buscando denúncia com ID: {Id}",
            id);

        var denuncia = _denunciaService.FindById(id);

        if (denuncia == null)
        {
            _logger.LogWarning(
                "Denúncia com ID {Id} não encontrada",
                id);

            return NotFound(new
            {
                mensagem = "Denúncia não encontrada."
            });
        }

        return Ok(denuncia);
    }

    /// <summary>
    /// Cadastra uma nova denúncia.
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(DenunciaDTO), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public IActionResult Post([FromBody] CreateDenunciaDTO denuncia)
    {
        _logger.LogInformation("Criando nova denúncia");

        var createdDenuncia = _denunciaService.Create(denuncia);

        _logger.LogInformation(
            "Denúncia criada com sucesso. ID: {Id}",
            createdDenuncia.Id);

        return CreatedAtAction(
            nameof(Get),
            new { id = createdDenuncia.Id },
            createdDenuncia);
    }

    /// <summary>
    /// Atualiza os dados de uma denúncia.
    /// </summary>
    [HttpPatch("{id:long}/status")]
    [ProducesResponseType(typeof(DenunciaDTO), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public IActionResult AlterarStatus(
        long id,
        [FromBody] AlterarStatusDenunciaDTO dto)
    {
        _logger.LogInformation(
            "Alterando status da denúncia {Id}",
            id);

        var denuncia = _denunciaService.AlterarStatus(id, dto);

        if (denuncia is null)
        {
            _logger.LogWarning(
                "Denúncia com ID {Id} não encontrada para alteração de status",
                id);

            return NotFound(new
            {
                mensagem = "Denúncia não encontrada."
            });
        }

        _logger.LogInformation(
            "Status da denúncia {Id} alterado com sucesso",
            id);

        return Ok(denuncia);
    }
}
