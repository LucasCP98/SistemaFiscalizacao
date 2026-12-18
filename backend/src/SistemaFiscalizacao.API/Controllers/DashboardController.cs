using Microsoft.AspNetCore.Mvc;
using SistemaFiscalizacao.Application.DTOs.Dashboard;
using SistemaFiscalizacao.Application.Services;

namespace SistemaFiscalizacao.API.Controllers;

[ApiController]
[Route("api/dashboard")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("resumo")]
    [ProducesResponseType(typeof(DashboardResumoDTO), StatusCodes.Status200OK)]
    public ActionResult<DashboardResumoDTO> GetResumo()
    {
        var resumo = _dashboardService.GetResumo();

        return Ok(resumo);
    }
}
