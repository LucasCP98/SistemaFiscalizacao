import api from './api'

export interface Denuncia {
    id: number
    protocolo: string
    descricao: string
    canal: string
    anonima: boolean
    dataCriacao: string
    status: string
    resultado: string | null
}

const listarDenuncias = async (): Promise<Denuncia[]> => {
    const response = await api.get<Denuncia[]>('/api/denuncias')

    return response.data
}

export default {
    listarDenuncias,
}
