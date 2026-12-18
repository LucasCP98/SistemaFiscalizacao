import { useState } from 'react'

import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Paper,
    TextField,
    Typography,
} from '@mui/material'

import pagamentoService, {
    FormaPagamento,
    type Pagamento,
    type NovoPagamento,
} from '../services/pagamentoService'

function Pagamentos() {
    const [processoInfracaoId, setProcessoInfracaoId] = useState('')
    const [pagamento, setPagamento] = useState<Pagamento | null>(null)
    const [pagamentoNaoEncontrado, setPagamentoNaoEncontrado] =
        useState(false)

    const [valorPago, setValorPago] = useState('')
    const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>(
        FormaPagamento.Pix
    )
    const [observacao, setObservacao] = useState('')

    const [modalAberto, setModalAberto] = useState(false)
    const [carregando, setCarregando] = useState(false)
    const [mensagem, setMensagem] = useState('')
    const [erro, setErro] = useState('')

    const formatarMoeda = (valor: number) =>
        valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        })

    const formatarData = (data: string) =>
        new Date(data).toLocaleString('pt-BR')

    const obterMensagemErro = (error: unknown) => {
        const resposta = error as {
            response?: {
                data?: {
                    mensagem?: string
                    title?: string
                }
            }
        }

        return (
            resposta.response?.data?.mensagem ||
            resposta.response?.data?.title ||
            'Não foi possível realizar a operação.'
        )
    }

    const buscarPagamento = async () => {
        if (!processoInfracaoId.trim() || Number(processoInfracaoId) <= 0) {
            setErro('Informe um ID de processo válido.')
            return
        }

        setCarregando(true)
        setErro('')
        setMensagem('')
        setPagamento(null)
        setPagamentoNaoEncontrado(false)

        try {
            const resultado =
                await pagamentoService.buscarPagamentoPorProcesso(
                    Number(processoInfracaoId)
                )

            setPagamento(resultado)
        } catch (error) {
            const resposta = error as {
                response?: {
                    status?: number
                }
            }

            if (resposta.response?.status === 404) {
                setPagamentoNaoEncontrado(true)
                setErro('')
            } else {
                setErro(obterMensagemErro(error))
            }
        } finally {
            setCarregando(false)
        }
    }

    const abrirModal = () => {
        setValorPago('')
        setFormaPagamento(FormaPagamento.Pix)
        setObservacao('')
        setErro('')
        setModalAberto(true)
    }

    const cadastrarPagamento = async () => {
        const valor = Number(valorPago.replace(',', '.'))

        if (!valorPago.trim() || !Number.isFinite(valor) || valor < 0.01) {
            setErro('Informe um valor de pagamento válido.')
            return
        }

        if (observacao.length > 500) {
            setErro('A observação deve ter no máximo 500 caracteres.')
            return
        }

        const dados: NovoPagamento = {
            valorPago: valor,
            formaPagamento,
            observacao: observacao.trim() || undefined,
        }

        setCarregando(true)
        setErro('')

        try {
            const resultado =
                await pagamentoService.cadastrarPagamento(
                    Number(processoInfracaoId),
                    dados
                )

            setPagamento(resultado)
            setPagamentoNaoEncontrado(false)
            setModalAberto(false)
            setMensagem('Pagamento cadastrado com sucesso.')
        } catch (error) {
            setErro(obterMensagemErro(error))
        } finally {
            setCarregando(false)
        }
    }

    return (
        <>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
                Pagamentos
            </Typography>

            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                    Consultar pagamento
                </Typography>

                <Box
                    sx={{
                        display: 'flex',
                        gap: 2,
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                    }}
                >
                    <TextField
                        label="ID do processo de infração"
                        type="number"
                        value={processoInfracaoId}
                        onChange={(event) => {
                            setProcessoInfracaoId(event.target.value)
                            setPagamento(null)
                            setPagamentoNaoEncontrado(false)
                            setErro('')
                            setMensagem('')
                        }}
                        sx={{ minWidth: 260 }}
                        slotProps={{
                            htmlInput: {
                                min: 1,
                            },
                        }}
                    />

                    <Button
                        variant="contained"
                        onClick={buscarPagamento}
                        disabled={carregando}
                        sx={{ minHeight: 56 }}
                    >
                        Consultar
                    </Button>
                </Box>
            </Paper>

            {mensagem && (
                <Alert
                    severity="success"
                    sx={{ mb: 3 }}
                    onClose={() => setMensagem('')}
                >
                    {mensagem}
                </Alert>
            )}

            {erro && (
                <Alert
                    severity="error"
                    sx={{ mb: 3 }}
                    onClose={() => setErro('')}
                >
                    {erro}
                </Alert>
            )}

            {pagamento && (
                <Paper sx={{ p: 3 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 2,
                            mb: 3,
                        }}
                    >
                        <Typography variant="h6">
                            Dados do pagamento
                        </Typography>

                        <Alert severity="success">Pagamento registrado</Alert>
                    </Box>

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                                xs: '1fr',
                                sm: 'repeat(2, 1fr)',
                            },
                            gap: 3,
                        }}
                    >
                        <Box>
                            <Typography color="text.secondary">
                                ID do pagamento
                            </Typography>
                            <Typography sx={{ fontWeight: 'bold' }}>
                                {pagamento.id}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography color="text.secondary">
                                Processo de infração
                            </Typography>
                            <Typography sx={{ fontWeight: 'bold' }}>
                                {pagamento.processoInfracaoId}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography color="text.secondary">
                                Valor pago
                            </Typography>
                            <Typography sx={{ fontWeight: 'bold' }}>
                                {formatarMoeda(pagamento.valorPago)}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography color="text.secondary">
                                Forma de pagamento
                            </Typography>
                            <Typography sx={{ fontWeight: 'bold' }}>
                                {pagamento.formaPagamento}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography color="text.secondary">
                                Data do pagamento
                            </Typography>
                            <Typography sx={{ fontWeight: 'bold' }}>
                                {formatarData(pagamento.dataPagamento)}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography color="text.secondary">
                                Data de cadastro
                            </Typography>
                            <Typography sx={{ fontWeight: 'bold' }}>
                                {formatarData(pagamento.dataCriacao)}
                            </Typography>
                        </Box>

                        <Box sx={{ gridColumn: '1 / -1' }}>
                            <Typography color="text.secondary">
                                Observação
                            </Typography>
                            <Typography>
                                {pagamento.observacao || 'Nenhuma observação.'}
                            </Typography>
                        </Box>
                    </Box>
                </Paper>
            )}

            {!pagamento && pagamentoNaoEncontrado && (
                <Paper sx={{ p: 3 }}>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                        Nenhum pagamento foi encontrado para este processo.
                        Você pode registrar um novo pagamento.
                    </Typography>

                    <Button
                        variant="contained"
                        onClick={abrirModal}
                        disabled={carregando}
                    >
                        Registrar pagamento
                    </Button>
                </Paper>
            )}

            <Dialog
                open={modalAberto}
                onClose={() => !carregando && setModalAberto(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Registrar pagamento</DialogTitle>

                <DialogContent>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                        Processo de infração: {processoInfracaoId}
                    </Typography>

                    <TextField
                        label="Valor pago"
                        type="number"
                        fullWidth
                        required
                        value={valorPago}
                        onChange={(event) => setValorPago(event.target.value)}
                        sx={{ mb: 2 }}
                        slotProps={{
                            htmlInput: {
                                min: 0.01,
                                step: 0.01,
                            },
                        }}
                    />

                    <TextField
                        select
                        label="Forma de pagamento"
                        fullWidth
                        required
                        value={formaPagamento}
                        onChange={(event) =>
                            setFormaPagamento(
                                event.target.value as FormaPagamento
                            )
                        }
                        sx={{ mb: 2 }}
                    >
                        <MenuItem value={FormaPagamento.Pix}>Pix</MenuItem>
                        <MenuItem value={FormaPagamento.Boleto}>
                            Boleto
                        </MenuItem>
                        <MenuItem value={FormaPagamento.Dinheiro}>
                            Dinheiro
                        </MenuItem>
                        <MenuItem value={FormaPagamento.Cartao}>
                            Cartão
                        </MenuItem>
                    </TextField>

                    <TextField
                        label="Observação"
                        fullWidth
                        multiline
                        rows={3}
                        value={observacao}
                        onChange={(event) =>
                            setObservacao(event.target.value)
                        }
                        slotProps={{
                            htmlInput: {
                                maxLength: 500,
                            },
                        }}
                        helperText={`${observacao.length}/500 caracteres`}
                    />
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        onClick={() => setModalAberto(false)}
                        disabled={carregando}
                    >
                        Cancelar
                    </Button>

                    <Button
                        variant="contained"
                        onClick={cadastrarPagamento}
                        disabled={carregando}
                    >
                        Salvar pagamento
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default Pagamentos
