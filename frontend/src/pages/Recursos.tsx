import { useState } from 'react'
import {
    Box,
    Button,
    Paper,
    TextField,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Alert,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    MenuItem,
} from '@mui/material'

import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import GavelIcon from '@mui/icons-material/Gavel'

import recursoService, {
    type Recurso,
    StatusRecurso,
} from '../services/recursoService'

function Recursos() {
    const [processoInfracaoId, setProcessoInfracaoId] = useState('')
    const [recursos, setRecursos] = useState<Recurso[]>([])
    const [consultado, setConsultado] = useState(false)
    const [carregando, setCarregando] = useState(false)
    const [erro, setErro] = useState('')
    const [sucesso, setSucesso] = useState('')

    const [modalAberto, setModalAberto] = useState(false)
    const [justificativa, setJustificativa] = useState('')
    const [salvando, setSalvando] = useState(false)

    const [modalDecisaoAberto, setModalDecisaoAberto] = useState(false)
    const [recursoSelecionado, setRecursoSelecionado] = useState<Recurso | null>(null)
    const [statusDecisao, setStatusDecisao] = useState<StatusRecurso>(
        StatusRecurso.Indeferido
    )
    const [textoDecisao, setTextoDecisao] = useState('')
    const [salvandoDecisao, setSalvandoDecisao] = useState(false)

    const formatarData = (data: string | null) => {
        if (!data) return '-'

        return new Date(data).toLocaleString('pt-BR')
    }

    const obterStatus = (status: StatusRecurso) => {
        switch (status) {
            case StatusRecurso.Pendente:
                return { texto: 'Pendente', cor: 'warning' as const }

            case StatusRecurso.Deferido:
                return { texto: 'Deferido', cor: 'success' as const }

            case StatusRecurso.Indeferido:
                return { texto: 'Indeferido', cor: 'error' as const }

            default:
                return { texto: 'Desconhecido', cor: 'default' as const }
        }
    }

    const consultarRecursos = async () => {
        const id = Number(processoInfracaoId)

        if (!processoInfracaoId.trim() || !Number.isInteger(id) || id <= 0) {
            setErro('Informe um ID de processo válido.')
            return
        }

        try {
            setCarregando(true)
            setErro('')
            setSucesso('')
            setConsultado(false)
            setRecursos([])

            const resultado =
                await recursoService.listarRecursosPorProcesso(id)

            setRecursos(resultado)
            setConsultado(true)
        } catch (error) {
            console.error('Erro ao consultar recursos:', error)
            setErro('Não foi possível consultar os recursos deste processo.')
        } finally {
            setCarregando(false)
        }
    }

    const abrirCadastro = () => {
        setJustificativa('')
        setErro('')
        setSucesso('')
        setModalAberto(true)
    }

    const cadastrarRecurso = async () => {
        const id = Number(processoInfracaoId)

        if (!Number.isInteger(id) || id <= 0) {
            setErro('Informe um ID de processo válido antes de cadastrar.')
            return
        }

        if (justificativa.trim().length < 10) {
            setErro('A justificativa deve ter pelo menos 10 caracteres.')
            return
        }

        if (justificativa.trim().length > 2000) {
            setErro('A justificativa deve ter no máximo 2000 caracteres.')
            return
        }

        try {
            setSalvando(true)
            setErro('')
            setSucesso('')

            await recursoService.cadastrarRecurso(id, {
                justificativa: justificativa.trim(),
            })

            const resultado =
                await recursoService.listarRecursosPorProcesso(id)

            setRecursos(resultado)
            setConsultado(true)
            setModalAberto(false)
            setJustificativa('')
            setSucesso('Recurso cadastrado com sucesso!')
        } catch (error) {
            console.error('Erro ao cadastrar recurso:', error)
            setErro(
                'Não foi possível cadastrar o recurso. Verifique o processo e as regras do backend.'
            )
        } finally {
            setSalvando(false)
        }
    }

    const abrirDecisao = (recurso: Recurso) => {
        setRecursoSelecionado(recurso)
        setStatusDecisao(StatusRecurso.Indeferido)
        setTextoDecisao('')
        setErro('')
        setSucesso('')
        setModalDecisaoAberto(true)
    }

    const registrarDecisao = async () => {
        const processoId = Number(processoInfracaoId)

        if (!recursoSelecionado) return

        if (textoDecisao.trim().length < 5) {
            setErro('A decisão deve ter pelo menos 5 caracteres.')
            return
        }

        if (textoDecisao.trim().length > 2000) {
            setErro('A decisão deve ter no máximo 2000 caracteres.')
            return
        }

        try {
            setSalvandoDecisao(true)
            setErro('')
            setSucesso('')

            await recursoService.decidirRecurso(
                processoId,
                recursoSelecionado.id,
                {
                    status: statusDecisao,
                    decisao: textoDecisao.trim(),
                }
            )

            const resultado =
                await recursoService.listarRecursosPorProcesso(processoId)

            setRecursos(resultado)
            setModalDecisaoAberto(false)
            setRecursoSelecionado(null)
            setTextoDecisao('')
            setSucesso('Decisão do recurso registrada com sucesso!')
        } catch (error) {
            console.error('Erro ao registrar decisão:', error)
            setErro(
                'Não foi possível registrar a decisão. Verifique as regras do processo.'
            )
        } finally {
            setSalvandoDecisao(false)
        }
    }

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Gerenciamento de Recursos
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
                Consulte e gerencie os recursos apresentados pelos cidadãos contra as multas.
            </Typography>

            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                    Consultar recursos por processo
                </Typography>

                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        gap: 2,
                        alignItems: { sm: 'center' },
                    }}
                >
                    <TextField
                        label="ID do processo de infração"
                        type="number"
                        value={processoInfracaoId}
                        onChange={(e) => setProcessoInfracaoId(e.target.value)}
                        slotProps={{
                            htmlInput: { min: 1 },
                        }}
                        sx={{ flex: 1 }}
                    />

                    <Button
                        variant="contained"
                        startIcon={<SearchIcon />}
                        onClick={consultarRecursos}
                        disabled={carregando}
                    >
                        Consultar
                    </Button>

                    <Button
                        variant="outlined"
                        startIcon={<AddIcon />}
                        onClick={abrirCadastro}
                        disabled={!consultado || carregando}
                    >
                        Novo Recurso
                    </Button>
                </Box>
            </Paper>

            {erro && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {erro}
                </Alert>
            )}

            {sucesso && (
                <Alert severity="success" sx={{ mb: 3 }}>
                    {sucesso}
                </Alert>
            )}

            {carregando && (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                    <CircularProgress />
                </Box>
            )}

            {consultado && !carregando && recursos.length === 0 && (
                <Alert severity="info">
                    Nenhum recurso foi encontrado para este processo.
                </Alert>
            )}

            {consultado && recursos.length > 0 && (
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Recursos encontrados: {recursos.length}
                    </Typography>

                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>ID</TableCell>
                                    <TableCell>Justificativa</TableCell>
                                    <TableCell>Data de apresentação</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Data da decisão</TableCell>
                                    <TableCell align="center">Ações</TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {recursos.map((recurso) => {
                                    const status = obterStatus(recurso.status)

                                    return (
                                        <TableRow key={recurso.id}>
                                            <TableCell>{recurso.id}</TableCell>

                                            <TableCell
                                                sx={{
                                                    maxWidth: 350,
                                                    whiteSpace: 'normal',
                                                }}
                                            >
                                                {recurso.justificativa}
                                            </TableCell>

                                            <TableCell>
                                                {formatarData(recurso.dataApresentacao)}
                                            </TableCell>

                                            <TableCell>
                                                <Chip
                                                    label={status.texto}
                                                    color={status.cor}
                                                    size="small"
                                                />
                                            </TableCell>

                                            <TableCell>
                                                {formatarData(recurso.dataDecisao)}
                                            </TableCell>

                                            <TableCell align="center">
                                                {recurso.status === StatusRecurso.Pendente && (
                                                    <Button
                                                        size="small"
                                                        variant="outlined"
                                                        startIcon={<GavelIcon />}
                                                        onClick={() => abrirDecisao(recurso)}
                                                    >
                                                        Analisar
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}

            <Dialog
                open={modalAberto}
                onClose={() => !salvando && setModalAberto(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Novo Recurso</DialogTitle>

                <DialogContent>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                        Processo de infração: {processoInfracaoId}
                    </Typography>

                    <TextField
                        label="Justificativa"
                        multiline
                        rows={5}
                        fullWidth
                        required
                        value={justificativa}
                        onChange={(e) => setJustificativa(e.target.value)}
                        helperText={`${justificativa.length}/2000 caracteres. Mínimo de 10.`}
                        slotProps={{
                            htmlInput: { maxLength: 2000 },
                        }}
                    />
                </DialogContent>

                <DialogActions>
                    <Button
                        onClick={() => setModalAberto(false)}
                        disabled={salvando}
                    >
                        Cancelar
                    </Button>

                    <Button
                        variant="contained"
                        onClick={cadastrarRecurso}
                        disabled={
                            salvando ||
                            justificativa.trim().length < 10
                        }
                    >
                        {salvando ? 'Salvando...' : 'Cadastrar'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={modalDecisaoAberto}
                onClose={() => !salvandoDecisao && setModalDecisaoAberto(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>Analisar Recurso</DialogTitle>

                <DialogContent>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                        Recurso: {recursoSelecionado?.id}
                    </Typography>

                    <TextField
                        select
                        label="Decisão"
                        fullWidth
                        value={statusDecisao}
                        onChange={(e) =>
                            setStatusDecisao(e.target.value as StatusRecurso)
                        }
                        sx={{ mb: 3, mt: 1 }}
                    >
                        <MenuItem value={StatusRecurso.Deferido}>
                            Deferir
                        </MenuItem>

                        <MenuItem value={StatusRecurso.Indeferido}>
                            Indeferir
                        </MenuItem>
                    </TextField>

                    <TextField
                        label="Justificativa da decisão"
                        multiline
                        rows={5}
                        fullWidth
                        required
                        value={textoDecisao}
                        onChange={(e) => setTextoDecisao(e.target.value)}
                        helperText={`${textoDecisao.length}/2000 caracteres. Mínimo de 5.`}
                        slotProps={{
                            htmlInput: { maxLength: 2000 },
                        }}
                    />
                </DialogContent>

                <DialogActions>
                    <Button
                        onClick={() => setModalDecisaoAberto(false)}
                        disabled={salvandoDecisao}
                    >
                        Cancelar
                    </Button>

                    <Button
                        variant="contained"
                        onClick={registrarDecisao}
                        disabled={
                            salvandoDecisao ||
                            textoDecisao.trim().length < 5
                        }
                    >
                        {salvandoDecisao ? 'Salvando...' : 'Registrar decisão'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}

export default Recursos
