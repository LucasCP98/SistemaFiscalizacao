
import api from './api'

export const FormaPagamento = {
    Pix: 'Pix',
    Boleto: 'Boleto',
    Dinheiro: 'Dinheiro',
    Cartao: 'Cartao',
} as const

export type FormaPagamento =
    (typeof FormaPagamento)[keyof typeof FormaPagamento]

export interface Pagamento {
    id: number
    processoInfracaoId: number
    valorPago: number
    dataPagamento: string
    formaPagamento: FormaPagamento
    observacao: string | null
    dataCriacao: string
}

export interface NovoPagamento {
    valorPago: number
    formaPagamento: FormaPagamento
    observacao?: string
}

const buscarPagamentoPorProcesso = async (
    processoInfracaoId: number
): Promise<Pagamento> => {
    const response = await api.get<Pagamento>(
        `/api/processos-infracao/${processoInfracaoId}/pagamentos`
    )

    return response.data
}

const cadastrarPagamento = async (
    processoInfracaoId: number,
    dados: NovoPagamento
): Promise<Pagamento> => {
    const response = await api.post<Pagamento>(
        `/api/processos-infracao/${processoInfracaoId}/pagamentos`,
        dados
    )

    return response.data
}

export default {
    buscarPagamentoPorProcesso,
    cadastrarPagamento,
}
