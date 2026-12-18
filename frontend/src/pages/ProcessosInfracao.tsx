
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
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from '@mui/material'

import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import VisibilityIcon from '@mui/icons-material/Visibility'
import GavelIcon from '@mui/icons-material/Gavel'

import processoInfracaoService from '../services/processoInfracaoService'
import type { ProcessoInfracao } from '../services/processoInfracaoService'

export default function ProcessosInfracao() {
    const [denunciaId, setDenunciaId] = useState('')
    const [processos, setProcessos] = useState<ProcessoInfracao[]>([])

    const [carregando, setCarregando] = useState(false)
    const [mensagem, setMensagem] = useState('')
    const [erro, setErro] = useState('')

    const [modalCadastroAberto, setModalCadastroAberto] = useState(false)
    const [modalDetalhesAberto, setModalDetalhesAberto] = useState(false)

    const [descricao, setDescricao] = useState('')
    const [processoSelecionado, setProcessoSelecionado] =
        useState<ProcessoInfracao | null>(null)

    const [salvando, setSalvando] = useState(false)

    const formatarData = (data: string) => {
        if (!data) return '-'

        return new Date(data).toLocaleString('pt-BR')
    }

    const formatarValor = (valor: number | null) => {
        if (valor === null || valor === undefined) return '-'

        return valor.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        })
    }

    const consultarProcessos = async () => {
        setMensagem('')
        setErro('')
        setProcessos([])
        setProcessoSelecionado(null)

        const id = Number(denunciaId)

        if (!denunciaId.trim() || !Number.isInteger(id) || id <= 0) {
            setErro('Informe um ID de denúncia válido.')
            return
        }

        try {
            setCarregando(true)

            const resultado =
                await processoInfracaoService.listarProcessosPorDenuncia(id)

            setProcessos(resultado)

            if (resultado.length === 0) {
                setMensagem(
                    'Denúncia encontrada, mas ainda não possui processos de infração.'
                )
            }
        } catch {
            setErro('Não foi possível consultar os processos de infração.')
        } finally {
            setCarregando(false)
        }
    }

    const abrirCadastro = () => {
        setDescricao('')
        setErro('')
        setMensagem('')
        setModalCadastroAberto(true)
    }

    const cadastrarProcesso = async () => {
        const id = Number(denunciaId)

        if (!denunciaId.trim() || !Number.isInteger(id) || id <= 0) {
            setErro('Informe um ID de denúncia válido.')
            return
        }

        if (!descricao.trim()) {
            setErro('Informe a descrição do processo.')
            return
        }

        try {
            setSalvando(true)
            setErro('')

            await processoInfracaoService.cadastrarProcesso(id, {
                descricao: descricao.trim(),
            })

            setModalCadastroAberto(false)
            setDescricao('')
            setMensagem('Processo de infração cadastrado com sucesso.')

            await consultarProcessos()
        } catch {
            setErro('Não foi possível cadastrar o processo de infração.')
        } finally {
            setSalvando(false)
        }
    }

    const visualizarDetalhes = async (processo: ProcessoInfracao) => {
        try {
            setErro('')

            const resultado =
                await processoInfracaoService.buscarProcessoPorId(processo.id)

            setProcessoSelecionado(resultado)
            setModalDetalhesAberto(true)
        } catch {
            setErro('Não foi possível consultar os detalhes do processo.')
        }
    }

    return (
        <Box>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    mb: 3,
                }}
            >
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                        Processos de Infração
                    </Typography>

                    <Typography color="text.secondary">
                        Consulte e acompanhe os processos vinculados às denúncias.
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={abrirCadastro}
                    disabled={
                        !denunciaId.trim() ||
                        !Number.isInteger(Number(denunciaId)) ||
                        Number(denunciaId) <= 0
                    }
                >
                    Novo processo
                </Button>
            </Stack>

            {erro && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {erro}
                </Alert>
            )}

            {mensagem && (
                <Alert severity="success" sx={{ mb: 2 }}>
                    {mensagem}
                </Alert>
            )}

            <Paper sx={{ p: 2, mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Consultar processos
                </Typography>

                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                >
                    <TextField
                        label="ID da denúncia"
                        type="number"
                        value={denunciaId}
                        onChange={(event) => setDenunciaId(event.target.value)}
                        fullWidth
                    />

                    <Button
                        variant="contained"
                        startIcon={<SearchIcon />}
                        onClick={consultarProcessos}
                        disabled={carregando}
                    >
                        {carregando ? 'Consultando...' : 'Consultar'}
                    </Button>
                </Stack>
            </Paper>

            <Paper>
                <Box sx={{ p: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Processos encontrados
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                        Total: {processos.length}
                    </Typography>
                </Box>

                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>Número do processo</TableCell>
                                <TableCell>Data de abertura</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Valor da multa</TableCell>
                                <TableCell align="center">Ações</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {processos.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        Nenhum processo para exibir.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                processos.map((processo) => (
                                    <TableRow key={processo.id} hover>
                                        <TableCell>{processo.id}</TableCell>

                                        <TableCell>
                                            {processo.numeroProcesso}
                                        </TableCell>

                                        <TableCell>
                                            {formatarData(processo.dataAbertura)}
                                        </TableCell>

                                        <TableCell>
                                            <Chip
                                                label={processo.status}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                            />
                                        </TableCell>

                                        <TableCell>
                                            {formatarValor(processo.valorMulta)}
                                        </TableCell>

                                        <TableCell align="center">
                                            <Button
                                                size="small"
                                                startIcon={<VisibilityIcon />}
                                                onClick={() =>
                                                    visualizarDetalhes(processo)
                                                }
                                            >
                                                Detalhes
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            <Dialog
                open={modalCadastroAberto}
                onClose={() => setModalCadastroAberto(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Novo processo de infração</DialogTitle>

                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <Alert severity="info">
                            Denúncia: {denunciaId}
                        </Alert>

                        <TextField
                            label="Descrição"
                            value={descricao}
                            onChange={(event) => setDescricao(event.target.value)}
                            multiline
                            rows={4}
                            fullWidth
                            required
                        />
                    </Stack>
                </DialogContent>

                <DialogActions>
                    <Button
                        onClick={() => setModalCadastroAberto(false)}
                        disabled={salvando}
                    >
                        Cancelar
                    </Button>

                    <Button
                        variant="contained"
                        onClick={cadastrarProcesso}
                        disabled={salvando}
                    >
                        {salvando ? 'Salvando...' : 'Cadastrar'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={modalDetalhesAberto}
                onClose={() => setModalDetalhesAberto(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: 'center' }}
                    >
                        <GavelIcon />
                        <Typography variant="h6">
                            Detalhes do processo
                        </Typography>
                    </Stack>
                </DialogTitle>

                <DialogContent>
                    {processoSelecionado && (
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            <Typography>
                                <strong>ID:</strong> {processoSelecionado.id}
                            </Typography>

                            <Typography>
                                <strong>Denúncia:</strong>{' '}
                                {processoSelecionado.denunciaId}
                            </Typography>

                            <Typography>
                                <strong>Vistoria:</strong>{' '}
                                {processoSelecionado.vistoriaId}
                            </Typography>

                            <Typography>
                                <strong>Número:</strong>{' '}
                                {processoSelecionado.numeroProcesso}
                            </Typography>

                            <Typography>
                                <strong>Descrição:</strong>
                            </Typography>

                            <Typography color="text.secondary">
                                {processoSelecionado.descricao}
                            </Typography>

                            <Typography>
                                <strong>Data de abertura:</strong>{' '}
                                {formatarData(processoSelecionado.dataAbertura)}
                            </Typography>

                            <Typography>
                                <strong>Status:</strong>{' '}
                                {processoSelecionado.status}
                            </Typography>

                            <Typography>
                                <strong>Valor da multa:</strong>{' '}
                                {formatarValor(processoSelecionado.valorMulta)}
                            </Typography>

                            <Typography>
                                <strong>Data de criação:</strong>{' '}
                                {formatarData(processoSelecionado.dataCriacao)}
                            </Typography>
                        </Stack>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setModalDetalhesAberto(false)}>
                        Fechar
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}
