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

export interface NovaDenuncia {
    descricao: string
    canal: string
    anonima: boolean
}

const listarDenuncias = async (): Promise<Denuncia[]> => {
    const response = await api.get<Denuncia[]>('/api/denuncias')

    return response.data
}

const buscarDenunciaPorId = async (id: number): Promise<Denuncia> => {
    const response = await api.get<Denuncia>(`/api/denuncias/${id}`)

    return response.data
}

const cadastrarDenuncia = async (dados: NovaDenuncia): Promise<void> => {
    await api.post('/api/denuncias', dados)
}

export default {
    listarDenuncias,
    buscarDenunciaPorId,
    cadastrarDenuncia,
}
