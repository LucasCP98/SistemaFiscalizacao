import api from './api'

export interface Notificacao {
    id: number
    denunciaId: number
    vistoriaId: number
    descricao: string
    dataEmissao: string
    dataLimite: string
    dataCriacao: string
    prazoDias: number
}

export interface NovaNotificacao {
    descricao: string
    prazoDias: number
}

const listarNotificacoesPorDenuncia = async (
    denunciaId: number
): Promise<Notificacao[]> => {
    const response = await api.get<Notificacao[]>(
        `/api/denuncias/${denunciaId}/notificacoes`
    )

    return response.data
}

const cadastrarNotificacao = async (
    denunciaId: number,
    vistoriaId: number,
    dados: NovaNotificacao
): Promise<Notificacao> => {
    const response = await api.post<Notificacao>(
        `/api/denuncias/${denunciaId}/vistorias/${vistoriaId}/notificacoes`,
        dados
    )

    return response.data
}

export default {
    listarNotificacoesPorDenuncia,
    cadastrarNotificacao,
}
