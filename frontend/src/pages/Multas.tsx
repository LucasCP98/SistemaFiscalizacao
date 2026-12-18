import { useState } from 'react'
import {
    Alert,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material'

import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import VisibilityIcon from '@mui/icons-material/Visibility'

import multaService from '../services/multaService'
import type {
    Multa,
    NovaMulta,
} from '../services/multaService'

function Multas() {
    const [processoInfracaoId, setProcessoInfracaoId] = useState('')
    const [multa, setMulta] = useState<Multa | null>(null)

    const [carregando, setCarregando] = useState(false)
    const [erro, setErro] = useState('')
    const [mensagem, setMensagem] = useState('')

    const [modalCadastro, setModalCadastro] = useState(false)
    const [modalDetalhes, setModalDetalhes] = useState(false)

    const [valor, setValor] = useState('')
    const [descricao, setDescricao] = useState('')

    const formatarMoeda = (valor: number) =>
        valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        })

    const formatarData = (data: string) =>
        new Date(data).toLocaleString('pt-BR')

    const consultarMulta = async () => {
        const id = Number(processoInfracaoId)

        if (!id || id <= 0) {
            setErro('Informe um ID de processo válido.')
            return
        }

        setCarregando(true)
        setErro('')
        setMensagem('')
        setMulta(null)

        try {
            const resultado =
                await multaService.buscarMultaPorProcesso(id)

            setMulta(resultado)
        } catch {
            setMensagem(
                'Não foi possível encontrar uma multa para este processo.'
            )
        } finally {
            setCarregando(false)
        }
    }

    const abrirCadastro = () => {
        setValor('')
        setDescricao('')
        setErro('')
        setModalCadastro(true)
    }

    const cadastrarMulta = async () => {
        const valorNumerico = Number(valor.replace(',', '.'))

        if (!valorNumerico || valorNumerico <= 0) {
            setErro('Informe um valor válido para a multa.')
            return
        }

        if (descricao.trim().length < 5) {
            setErro('A descrição deve possuir pelo menos 5 caracteres.')
            return
        }

        setCarregando(true)
        setErro('')

        const dados: NovaMulta = {
            valor: valorNumerico,
            descricao: descricao.trim(),
        }

        try {
            await multaService.cadastrarMulta(
                Number(processoInfracaoId),
                dados
            )

            setModalCadastro(false)
            setMensagem('Multa cadastrada com sucesso!')

            const resultado =
                await multaService.buscarMultaPorProcesso(
                    Number(processoInfracaoId)
                )

            setMulta(resultado)
        } catch {
            setErro(
                'Não foi possível cadastrar a multa. Verifique as regras do processo.'
            )
        } finally {
            setCarregando(false)
        }
    }

    return (
        <>
            <Typography
                variant="h4"
                sx={{ mb: 3, fontWeight: 'bold' }}
            >
                Multas
            </Typography>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                    Gerenciamento de Multas
                </Typography>

                <Stack
                    sx={{
                        direction: { xs: 'column', sm: 'row' },
                        gap: 2,
                        mb: 3,
                    }}
                >
                    <TextField
                        label="ID do processo de infração"
                        type="number"
                        value={processoInfracaoId}
                        onChange={(e) => {
                            setProcessoInfracaoId(e.target.value)
                            setMulta(null)
                            setMensagem('')
                            setErro('')
                        }}
                        fullWidth
                    />

                    <Button
                        variant="contained"
                        startIcon={<SearchIcon />}
                        onClick={consultarMulta}
                        disabled={carregando}
                    >
                        Consultar
                    </Button>
                </Stack>

                {erro && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {erro}
                    </Alert>
                )}

                {mensagem && (
                    <Alert severity="info" sx={{ mb: 2 }}>
                        {mensagem}
                    </Alert>
                )}

                {multa ? (
                    <Box>
                        <Stack
                            sx={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                mb: 2,
                            }}
                        >
                            <Typography variant="h6">
                                Multa encontrada
                            </Typography>

                            <Chip label="Aplicada" color="success" />
                        </Stack>

                        <Typography>
                            <strong>ID da multa:</strong> {multa.id}
                        </Typography>

                        <Typography>
                            <strong>Processo:</strong>{' '}
                            {multa.processoInfracaoId}
                        </Typography>

                        <Typography>
                            <strong>Valor:</strong>{' '}
                            {formatarMoeda(multa.valor)}
                        </Typography>

                        <Button
                            sx={{ mt: 2 }}
                            variant="outlined"
                            startIcon={<VisibilityIcon />}
                            onClick={() => setModalDetalhes(true)}
                        >
                            Ver detalhes
                        </Button>
                    </Box>
                ) : (
                    <Box>
                        <Typography
                            color="text.secondary"
                            sx={{ mb: 2 }}
                        >
                            Consulte um processo para verificar se já existe
                            uma multa aplicada.
                        </Typography>

                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={abrirCadastro}
                            disabled={
                                !Number(processoInfracaoId) || carregando
                            }
                        >
                            Nova Multa
                        </Button>
                    </Box>
                )}
            </Paper>

            <Dialog
                open={modalCadastro}
                onClose={() => setModalCadastro(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Aplicar Multa</DialogTitle>

                <DialogContent>
                    <Typography sx={{ mb: 2 }}>
                        Processo de infração: {processoInfracaoId}
                    </Typography>

                    <TextField
                        label="Valor da multa"
                        type="number"
                        value={valor}
                        onChange={(e) => setValor(e.target.value)}
                        fullWidth
                        sx={{ mb: 2, mt: 1 }}
                        slotProps={{
                            htmlInput: {
                                min: 0.01,
                                step: 0.01,
                            },
                        }}
                    />

                    <TextField
                        label="Descrição"
                        value={descricao}
                        onChange={(e) => setDescricao(e.target.value)}
                        fullWidth
                        multiline
                        rows={4}
                        slotProps={{
                            htmlInput: {
                                maxLength: 2000,
                            },
                        }}
                    />

                    {erro && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            {erro}
                        </Alert>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setModalCadastro(false)}>
                        Cancelar
                    </Button>

                    <Button
                        variant="contained"
                        onClick={cadastrarMulta}
                        disabled={carregando}
                    >
                        Aplicar Multa
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={modalDetalhes}
                onClose={() => setModalDetalhes(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Detalhes da Multa</DialogTitle>

                <DialogContent>
                    {multa && (
                        <Stack spacing={1}>
                            <Typography>
                                <strong>ID:</strong> {multa.id}
                            </Typography>

                            <Typography>
                                <strong>Processo:</strong>{' '}
                                {multa.processoInfracaoId}
                            </Typography>

                            <Typography>
                                <strong>Valor aplicado:</strong>{' '}
                                {formatarMoeda(multa.valor)}
                            </Typography>

                            <Typography>
                                <strong>Valor mínimo:</strong>{' '}
                                {formatarMoeda(multa.valorMinimo)}
                            </Typography>

                            <Typography>
                                <strong>Valor máximo:</strong>{' '}
                                {formatarMoeda(multa.valorMaximo)}
                            </Typography>

                            <Typography>
                                <strong>Descrição:</strong> {multa.descricao}
                            </Typography>

                            <Typography>
                                <strong>Data da aplicação:</strong>{' '}
                                {formatarData(multa.dataAplicacao)}
                            </Typography>

                            <Typography>
                                <strong>Data de criação:</strong>{' '}
                                {formatarData(multa.dataCriacao)}
                            </Typography>
                        </Stack>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setModalDetalhes(false)}>
                        Fechar
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default Multas
