
namespace SistemaFiscalizacao.Application.DTOs.Dashboard;

public class DashboardResumoDTO
{
    public int TotalDenuncias { get; set; }

    public int TotalVistorias { get; set; }

    public int TotalPendentes { get; set; }

    public int TotalProcessosInfracao { get; set; }

    public List<DenunciasPorStatusDTO> DenunciasPorStatus { get; set; } = new();

    public List<DenunciaRecenteDTO> DenunciasRecentes { get; set; } = new();
}

public class DenunciasPorStatusDTO
{
    public string Status { get; set; } = string.Empty;

    public int Quantidade { get; set; }
}

public class DenunciaRecenteDTO
{
    public long Id { get; set; }

    public string Protocolo { get; set; } = string.Empty;

    public string Descricao { get; set; } = string.Empty;

    public DateTime DataCriacao { get; set; }

    public string Status { get; set; } = string.Empty;
}
