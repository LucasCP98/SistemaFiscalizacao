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
    MenuItem,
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

import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import VisibilityIcon from '@mui/icons-material/Visibility'
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive'

import notificacaoService, {
    type Notificacao,
} from '../services/notificacaoService'

function Notificacoes() {
    const [denunciaId, setDenunciaId] = useState('')
    const [vistoriaId, setVistoriaId] = useState('')

    const [notificacoes, setNotificacoes] = useState<Notificacao[]>([])
    const [notificacaoSelecionada, setNotificacaoSelecionada] =
        useState<Notificacao | null>(null)

    const [modalCadastro, setModalCadastro] = useState(false)
    const [modalDetalhes, setModalDetalhes] = useState(false)

    const [descricao, setDescricao] = useState('')
    const [prazoDias, setPrazoDias] = useState('5')

    const [carregando, setCarregando] = useState(false)
    const [mensagem, setMensagem] = useState('')
    const [tipoMensagem, setTipoMensagem] =
        useState<'success' | 'error'>('success')

    const obterMensagemErro = (erro: unknown): string => {
        const resposta = erro as {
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

    const formatarData = (data: string) => {
        return new Date(data).toLocaleString('pt-BR')
    }

    const consultarNotificacoes = async () => {
        if (!denunciaId.trim() || Number(denunciaId) <= 0) {
            setTipoMensagem('error')
            setMensagem('Informe um ID de denúncia válido.')
            return
        }

        try {
            setCarregando(true)
            setMensagem('')
            setNotificacoes([])

            const resultado =
                await notificacaoService.listarNotificacoesPorDenuncia(
                    Number(denunciaId)
                )

            setNotificacoes(resultado)

            setTipoMensagem('success')
            setMensagem(
                resultado.length === 0
                    ? 'Denúncia encontrada, mas ainda não possui notificações.'
                    : `${resultado.length} notificação(ões) encontrada(s).`
            )
        } catch (erro) {
            setTipoMensagem('error')
            setMensagem(obterMensagemErro(erro))
        } finally {
            setCarregando(false)
        }
    }

    const abrirCadastro = () => {
        setVistoriaId('')
        setDescricao('')
        setPrazoDias('5')
        setMensagem('')
        setModalCadastro(true)
    }

    const cadastrarNotificacao = async () => {
        if (
            !vistoriaId.trim() ||
            Number(vistoriaId) <= 0 ||
            !descricao.trim() ||
            !prazoDias.trim() ||
            Number(prazoDias) <= 0
        ) {
            setTipoMensagem('error')
            setMensagem(
                'Informe uma vistoria válida, a descrição e um prazo maior que zero.'
            )
            return
        }

        try {
            setCarregando(true)

            await notificacaoService.cadastrarNotificacao(
                Number(denunciaId),
                Number(vistoriaId),
                {
                    descricao: descricao.trim(),
                    prazoDias: Number(prazoDias),
                }
            )

            setModalCadastro(false)
            setTipoMensagem('success')
            setMensagem('Notificação cadastrada com sucesso!')

            const resultado =
                await notificacaoService.listarNotificacoesPorDenuncia(
                    Number(denunciaId)
                )

            setNotificacoes(resultado)
        } catch (erro) {
            setTipoMensagem('error')
            setMensagem(obterMensagemErro(erro))
        } finally {
            setCarregando(false)
        }
    }

    const abrirDetalhes = (notificacao: Notificacao) => {
        setNotificacaoSelecionada(notificacao)
        setModalDetalhes(true)
    }

    return (
        <>
            <Typography
                variant="h4"
                sx={{ mb: 3, fontWeight: 'bold' }}
            >
                Notificações
            </Typography>

            <Paper sx={{ p: 3, mb: 3 }}>
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{
                        mb: 3,
                        justifyContent: 'space-between',
                        alignItems: { xs: 'stretch', sm: 'center' },
                    }}
                >
                    <Box>
                        <Typography
                            variant="h6"
                            sx={{ fontWeight: 'bold' }}
                        >
                            Gerenciamento de Notificações
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            Consulte e cadastre notificações relacionadas às denúncias.
                        </Typography>
                    </Box>

                    <NotificationsActiveIcon
                        sx={{ fontSize: 40, color: 'primary.main' }}
                    />
                </Stack>

                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{ alignItems: { sm: 'center' } }}
                >
                    <TextField
                        label="ID da denúncia"
                        type="number"
                        size="small"
                        value={denunciaId}
                        onChange={(e) => setDenunciaId(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') consultarNotificacoes()
                        }}
                        sx={{ maxWidth: { sm: 250 } }}
                    />

                    <Button
                        variant="contained"
                        startIcon={<SearchIcon />}
                        onClick={consultarNotificacoes}
                        disabled={carregando}
                    >
                        Consultar
                    </Button>

                    <Button
                        variant="outlined"
                        startIcon={<AddIcon />}
                        onClick={abrirCadastro}
                        disabled={
                            !denunciaId.trim() ||
                            Number(denunciaId) <= 0 ||
                            carregando
                        }
                    >
                        Nova notificação
                    </Button>
                </Stack>
            </Paper>

            {mensagem && (
                <Alert
                    severity={tipoMensagem}
                    sx={{ mb: 3 }}
                    onClose={() => setMensagem('')}
                >
                    {mensagem}
                </Alert>
            )}

            <Paper sx={{ p: 3 }}>
                <Typography
                    variant="h6"
                    sx={{ mb: 2, fontWeight: 'bold' }}
                >
                    Notificações cadastradas
                </Typography>

                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell><strong>ID</strong></TableCell>
                                <TableCell><strong>Denúncia</strong></TableCell>
                                <TableCell><strong>Vistoria</strong></TableCell>
                                <TableCell><strong>Emissão</strong></TableCell>
                                <TableCell><strong>Prazo</strong></TableCell>
                                <TableCell><strong>Data limite</strong></TableCell>
                                <TableCell align="center">
                                    <strong>Ações</strong>
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {notificacoes.length > 0 ? (
                                notificacoes.map((notificacao) => (
                                    <TableRow key={notificacao.id} hover>
                                        <TableCell>{notificacao.id}</TableCell>
                                        <TableCell>{notificacao.denunciaId}</TableCell>
                                        <TableCell>{notificacao.vistoriaId}</TableCell>
                                        <TableCell>
                                            {formatarData(notificacao.dataEmissao)}
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={`${notificacao.prazoDias} dias`}
                                                color="info"
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {formatarData(notificacao.dataLimite)}
                                        </TableCell>
                                        <TableCell align="center">
                                            <Button
                                                size="small"
                                                startIcon={<VisibilityIcon />}
                                                onClick={() =>
                                                    abrirDetalhes(notificacao)
                                                }
                                            >
                                                Detalhes
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <Typography
                                            color="text.secondary"
                                            sx={{ py: 3 }}
                                        >
                                            Consulte uma denúncia para visualizar
                                            suas notificações.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            {/* Modal de cadastro */}
            <Dialog
                open={modalCadastro}
                onClose={() => setModalCadastro(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Nova notificação</DialogTitle>

                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <TextField
                            label="ID da denúncia"
                            value={denunciaId}
                            disabled
                            fullWidth
                        />

                        <TextField
                            label="ID da vistoria"
                            type="number"
                            value={vistoriaId}
                            onChange={(e) => setVistoriaId(e.target.value)}
                            fullWidth
                        />

                        <TextField
                            label="Descrição da notificação"
                            value={descricao}
                            onChange={(e) => setDescricao(e.target.value)}
                            multiline
                            rows={4}
                            fullWidth
                        />

                        <TextField
                            select
                            label="Prazo em dias"
                            value={prazoDias}
                            onChange={(e) => setPrazoDias(e.target.value)}
                            fullWidth
                        >
                            <MenuItem value="5">5 dias</MenuItem>
                            <MenuItem value="10">10 dias</MenuItem>
                            <MenuItem value="15">15 dias</MenuItem>
                            <MenuItem value="30">30 dias</MenuItem>
                        </TextField>
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button
                        onClick={() => setModalCadastro(false)}
                        disabled={carregando}
                    >
                        Cancelar
                    </Button>

                    <Button
                        variant="contained"
                        onClick={cadastrarNotificacao}
                        disabled={carregando}
                    >
                        Cadastrar
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Modal de detalhes */}
            <Dialog
                open={modalDetalhes}
                onClose={() => setModalDetalhes(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Detalhes da notificação</DialogTitle>

                <DialogContent>
                    {notificacaoSelecionada && (
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            <Typography>
                                <strong>ID:</strong> {notificacaoSelecionada.id}
                            </Typography>

                            <Typography>
                                <strong>ID da denúncia:</strong>{' '}
                                {notificacaoSelecionada.denunciaId}
                            </Typography>

                            <Typography>
                                <strong>ID da vistoria:</strong>{' '}
                                {notificacaoSelecionada.vistoriaId}
                            </Typography>

                            <Typography>
                                <strong>Data de emissão:</strong>{' '}
                                {formatarData(notificacaoSelecionada.dataEmissao)}
                            </Typography>

                            <Typography>
                                <strong>Prazo:</strong>{' '}
                                {notificacaoSelecionada.prazoDias} dias
                            </Typography>

                            <Typography>
                                <strong>Data limite:</strong>{' '}
                                {formatarData(notificacaoSelecionada.dataLimite)}
                            </Typography>

                            <Typography>
                                <strong>Descrição:</strong>
                            </Typography>

                            <Paper variant="outlined" sx={{ p: 2 }}>
                                {notificacaoSelecionada.descricao}
                            </Paper>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                <strong>Criada em:</strong>{' '}
                                {formatarData(notificacaoSelecionada.dataCriacao)}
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

export default Notificacoes
