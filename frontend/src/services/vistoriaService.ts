import api from './api'

export interface Vistoria {
    id: number
    denunciaId: number
    dataVistoria: string
    relato: string
    irregularidadeIdentificada: boolean
    dataCriacao: string
}

export interface NovaVistoria {
    dataVistoria: string
    relato: string
    irregularidadeIdentificada: boolean
}

const listarVistoriasPorDenuncia = async (
    denunciaId: number
): Promise<Vistoria[]> => {
    const response = await api.get<Vistoria[]>(
        `/api/denuncias/${denunciaId}/vistorias`
    )

    return response.data
}

const cadastrarVistoria = async (
    denunciaId: number,
    dados: NovaVistoria
): Promise<Vistoria> => {
    const response = await api.post<Vistoria>(
        `/api/denuncias/${denunciaId}/vistorias`,
        dados
    )

    return response.data
}

export default {
    listarVistoriasPorDenuncia,
    cadastrarVistoria,
}
