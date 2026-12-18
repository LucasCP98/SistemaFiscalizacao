using SistemaFiscalizacao.Application.DTOs.Dashboard;
using SistemaFiscalizacao.Domain.Entities;
using SistemaFiscalizacao.Domain.Enums;
using SistemaFiscalizacao.Infrastructure.Repositories;

namespace SistemaFiscalizacao.Application.Services.Implementation;

public class DashboardServiceImplementation : IDashboardService
{
    private readonly IRepository<Denuncia> _denunciaRepository;
    private readonly IRepository<Vistoria> _vistoriaRepository;
    private readonly IRepository<ProcessoInfracao> _processoRepository;

    public DashboardServiceImplementation(
        IRepository<Denuncia> denunciaRepository,
        IRepository<Vistoria> vistoriaRepository,
        IRepository<ProcessoInfracao> processoRepository)
    {
        _denunciaRepository = denunciaRepository;
        _vistoriaRepository = vistoriaRepository;
        _processoRepository = processoRepository;
    }

    public DashboardResumoDTO GetResumo()
    {
        var denuncias = _denunciaRepository.FindAll();
        var vistorias = _vistoriaRepository.FindAll();
        var processos = _processoRepository.FindAll();

        var denunciasPorStatus = Enum.GetValues<StatusDenuncia>()
            .Select(status => new DenunciasPorStatusDTO
            {
                Status = status.ToString(),
                Quantidade = denuncias.Count(d => d.Status == status)
            })
            .ToList();

        var denunciasRecentes = denuncias
            .OrderByDescending(d => d.DataCriacao)
            .Take(5)
            .Select(d => new DenunciaRecenteDTO
            {
                Id = d.Id,
                Protocolo = d.Protocolo,
                Descricao = d.Descricao,
                DataCriacao = d.DataCriacao,
                Status = d.Status.ToString()
            })
            .ToList();

        return new DashboardResumoDTO
        {
            TotalDenuncias = denuncias.Count,
            TotalVistorias = vistorias.Count,
            TotalPendentes = denuncias.Count(
                d => d.Status != StatusDenuncia.Encerrada),
            TotalProcessosInfracao = processos.Count,
            DenunciasPorStatus = denunciasPorStatus,
            DenunciasRecentes = denunciasRecentes
        };
    }
}
