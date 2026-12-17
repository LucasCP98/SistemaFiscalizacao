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
import AssignmentIcon from '@mui/icons-material/Assignment'

import vistoriaService, {
    type Vistoria,
} from '../services/vistoriaService'

function Vistorias() {
    const [denunciaId, setDenunciaId] = useState('')
    const [vistorias, setVistorias] = useState<Vistoria[]>([])
    const [vistoriaSelecionada, setVistoriaSelecionada] =
        useState<Vistoria | null>(null)

    const [modalCadastro, setModalCadastro] = useState(false)
    const [modalDetalhes, setModalDetalhes] = useState(false)

    const [dataVistoria, setDataVistoria] = useState('')
    const [relato, setRelato] = useState('')
    const [irregularidadeIdentificada, setIrregularidadeIdentificada] =
        useState(true)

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

    const consultarVistorias = async () => {
        if (!denunciaId.trim() || Number(denunciaId) <= 0) {
            setTipoMensagem('error')
            setMensagem('Informe um ID de denúncia válido.')
            return
        }

        try {
            setCarregando(true)
            setMensagem('')
            setVistorias([])

            const resultado =
                await vistoriaService.listarVistoriasPorDenuncia(
                    Number(denunciaId)
                )

            setVistorias(resultado)

            setTipoMensagem('success')
            setMensagem(
                resultado.length === 0
                    ? 'Denúncia encontrada, mas ainda não possui vistorias.'
                    : `${resultado.length} vistoria(s) encontrada(s).`
            )
        } catch (erro) {
            setTipoMensagem('error')
            setMensagem(obterMensagemErro(erro))
        } finally {
            setCarregando(false)
        }
    }

    const abrirCadastro = () => {
        setDataVistoria('')
        setRelato('')
        setIrregularidadeIdentificada(true)
        setMensagem('')
        setModalCadastro(true)
    }

    const cadastrarVistoria = async () => {
        if (!dataVistoria || !relato.trim()) {
            setTipoMensagem('error')
            setMensagem('Preencha a data e o relato da vistoria.')
            return
        }

        try {
            setCarregando(true)

            await vistoriaService.cadastrarVistoria(
                Number(denunciaId),
                {
                    dataVistoria,
                    relato: relato.trim(),
                    irregularidadeIdentificada,
                }
            )

            setModalCadastro(false)
            setTipoMensagem('success')
            setMensagem('Vistoria cadastrada com sucesso!')

            const resultado =
                await vistoriaService.listarVistoriasPorDenuncia(
                    Number(denunciaId)
                )

            setVistorias(resultado)
        } catch (erro) {
            setTipoMensagem('error')
            setMensagem(obterMensagemErro(erro))
        } finally {
            setCarregando(false)
        }
    }

    const abrirDetalhes = (vistoria: Vistoria) => {
        setVistoriaSelecionada(vistoria)
        setModalDetalhes(true)
    }

    return (
        <>
            <Typography
                variant="h4"
                sx={{ mb: 3, fontWeight: 'bold' }}
            >
                Vistorias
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
                            Gerenciamento de Vistorias
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            Consulte e cadastre vistorias relacionadas às denúncias.
                        </Typography>
                    </Box>

                    <AssignmentIcon
                        sx={{ fontSize: 40, color: 'primary.main' }}
                    />
                </Stack>

                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{
                        alignItems: { sm: 'center' },
                    }}
                >
                    <TextField
                        label="ID da denúncia"
                        type="number"
                        size="small"
                        value={denunciaId}
                        onChange={(e) => setDenunciaId(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') consultarVistorias()
                        }}
                        sx={{ maxWidth: { sm: 250 } }}
                    />

                    <Button
                        variant="contained"
                        startIcon={<SearchIcon />}
                        onClick={consultarVistorias}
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
                        Nova vistoria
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
                    Vistorias cadastradas
                </Typography>

                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell><strong>ID</strong></TableCell>
                                <TableCell><strong>Denúncia</strong></TableCell>
                                <TableCell><strong>Data da vistoria</strong></TableCell>
                                <TableCell><strong>Irregularidade</strong></TableCell>
                                <TableCell align="center">
                                    <strong>Ações</strong>
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {vistorias.length > 0 ? (
                                vistorias.map((vistoria) => (
                                    <TableRow key={vistoria.id} hover>
                                        <TableCell>
                                            {vistoria.id}
                                        </TableCell>

                                        <TableCell>
                                            {vistoria.denunciaId}
                                        </TableCell>

                                        <TableCell>
                                            {formatarData(vistoria.dataVistoria)}
                                        </TableCell>

                                        <TableCell>
                                            <Chip
                                                label={
                                                    vistoria.irregularidadeIdentificada
                                                        ? 'Identificada'
                                                        : 'Não identificada'
                                                }
                                                color={
                                                    vistoria.irregularidadeIdentificada
                                                        ? 'warning'
                                                        : 'success'
                                                }
                                                size="small"
                                            />
                                        </TableCell>

                                        <TableCell align="center">
                                            <Button
                                                size="small"
                                                startIcon={<VisibilityIcon />}
                                                onClick={() =>
                                                    abrirDetalhes(vistoria)
                                                }
                                            >
                                                Detalhes
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={5} align="center">
                                        <Typography
                                            color="text.secondary"
                                            sx={{ py: 3 }}
                                        >
                                            Consulte uma denúncia para visualizar
                                            suas vistorias.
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
                <DialogTitle>Nova vistoria</DialogTitle>

                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <TextField
                            label="ID da denúncia"
                            value={denunciaId}
                            disabled
                            fullWidth
                        />

                        <TextField
                            label="Data da vistoria"
                            type="datetime-local"
                            value={dataVistoria}
                            onChange={(e) => setDataVistoria(e.target.value)}
                            slotProps={{
                                inputLabel: { shrink: true },
                            }}
                            fullWidth
                        />

                        <TextField
                            label="Relato da vistoria"
                            value={relato}
                            onChange={(e) => setRelato(e.target.value)}
                            multiline
                            rows={4}
                            fullWidth
                        />

                        <TextField
                            select
                            label="Irregularidade identificada?"
                            value={irregularidadeIdentificada ? 'true' : 'false'}
                            onChange={(e) =>
                                setIrregularidadeIdentificada(
                                    e.target.value === 'true'
                                )
                            }
                            fullWidth
                        >
                            <MenuItem value="true">Sim</MenuItem>
                            <MenuItem value="false">Não</MenuItem>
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
                        onClick={cadastrarVistoria}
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
                <DialogTitle>Detalhes da vistoria</DialogTitle>

                <DialogContent>
                    {vistoriaSelecionada && (
                        <Stack spacing={2} sx={{ mt: 1 }}>
                            <Typography>
                                <strong>ID:</strong> {vistoriaSelecionada.id}
                            </Typography>

                            <Typography>
                                <strong>ID da denúncia:</strong>{' '}
                                {vistoriaSelecionada.denunciaId}
                            </Typography>

                            <Typography>
                                <strong>Data da vistoria:</strong>{' '}
                                {formatarData(vistoriaSelecionada.dataVistoria)}
                            </Typography>

                            <Typography>
                                <strong>Irregularidade identificada:</strong>{' '}
                                {vistoriaSelecionada.irregularidadeIdentificada
                                    ? 'Sim'
                                    : 'Não'}
                            </Typography>

                            <Typography>
                                <strong>Relato:</strong>
                            </Typography>

                            <Paper variant="outlined" sx={{ p: 2 }}>
                                {vistoriaSelecionada.relato}
                            </Paper>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                <strong>Criada em:</strong>{' '}
                                {formatarData(vistoriaSelecionada.dataCriacao)}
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

export default Vistorias
