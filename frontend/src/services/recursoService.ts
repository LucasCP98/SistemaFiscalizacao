import api from './api'

export const StatusRecurso = {
    Pendente: 'Pendente',
    Deferido: 'Deferido',
    Indeferido: 'Indeferido',
} as const

export type StatusRecurso =
    (typeof StatusRecurso)[keyof typeof StatusRecurso]

export interface Recurso {
    id: number
    processoInfracaoId: number
    justificativa: string
    dataApresentacao: string
    status: StatusRecurso
    decisao: string | null
    dataDecisao: string | null
    dataCriacao: string
}

export interface NovoRecurso {
    justificativa: string
}

export interface DecisaoRecurso {
    status: StatusRecurso
    decisao: string
}

const listarRecursosPorProcesso = async (
    processoInfracaoId: number
): Promise<Recurso[]> => {
    const response = await api.get<Recurso[]>(
        `/api/processos-infracao/${processoInfracaoId}/recursos`
    )

    return response.data
}

const cadastrarRecurso = async (
    processoInfracaoId: number,
    dados: NovoRecurso
): Promise<Recurso> => {
    const response = await api.post<Recurso>(
        `/api/processos-infracao/${processoInfracaoId}/recursos`,
        dados
    )

    return response.data
}

const decidirRecurso = async (
    processoInfracaoId: number,
    recursoId: number,
    dados: DecisaoRecurso
): Promise<Recurso> => {
    const response = await api.put<Recurso>(
        `/api/processos-infracao/${processoInfracaoId}/recursos/${recursoId}/decisao`,
        dados
    )

    return response.data
}

export default {
    listarRecursosPorProcesso,
    cadastrarRecurso,
    decidirRecurso,
}
