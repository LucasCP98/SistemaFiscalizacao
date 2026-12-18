import api from './api'

export interface Multa {
    id: number
    processoInfracaoId: number
    valor: number
    valorMinimo: number
    valorMaximo: number
    descricao: string
    dataAplicacao: string
    dataCriacao: string
}

export interface NovaMulta {
    valor: number
    descricao: string
}

const buscarMultaPorProcesso = async (
    processoInfracaoId: number
): Promise<Multa> => {
    const response = await api.get<Multa>(
        `/api/processos-infracao/${processoInfracaoId}/multas`
    )

    return response.data
}

const cadastrarMulta = async (
    processoInfracaoId: number,
    dados: NovaMulta
): Promise<Multa> => {
    const response = await api.post<Multa>(
        `/api/processos-infracao/${processoInfracaoId}/multas`,
        dados
    )

    return response.data
}

export default {
    buscarMultaPorProcesso,
    cadastrarMulta,
}
