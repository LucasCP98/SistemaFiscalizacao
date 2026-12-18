import api from './api'

export interface ProcessoInfracao {
    id: number
    denunciaId: number
    vistoriaId: number
    numeroProcesso: string
    descricao: string
    dataAbertura: string
    status: string
    valorMulta: number | null
    dataCriacao: string
}

export interface NovoProcessoInfracao {
    descricao: string
}

const listarProcessosPorDenuncia = async (
    denunciaId: number
): Promise<ProcessoInfracao[]> => {
    const response = await api.get<ProcessoInfracao[]>(
        `/api/denuncias/${denunciaId}/processos-infracao`
    )

    return response.data
}

const buscarProcessoPorId = async (
    id: number
): Promise<ProcessoInfracao> => {
    const response = await api.get<ProcessoInfracao>(
        `/api/processos-infracao/${id}`
    )

    return response.data
}

const cadastrarProcesso = async (
    denunciaId: number,
    dados: NovoProcessoInfracao
): Promise<ProcessoInfracao> => {
    const response = await api.post<ProcessoInfracao>(
        `/api/denuncias/${denunciaId}/processos-infracao`,
        dados
    )

    return response.data
}

export default {
    listarProcessosPorDenuncia,
    buscarProcessoPorId,
    cadastrarProcesso,
}
