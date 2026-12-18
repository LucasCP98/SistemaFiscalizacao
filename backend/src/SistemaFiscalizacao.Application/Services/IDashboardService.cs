
using SistemaFiscalizacao.Application.DTOs.Dashboard;

namespace SistemaFiscalizacao.Application.Services;

public interface IDashboardService
{
    DashboardResumoDTO GetResumo();
}
