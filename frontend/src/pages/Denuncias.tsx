import { useEffect, useMemo, useState } from 'react'

import {
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    CircularProgress,
    Alert,
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControlLabel,
    Checkbox,
    MenuItem,
    Divider,
} from '@mui/material'

import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'

import denunciaService, {
    type Denuncia,
    type NovaDenuncia,
} from '../services/denunciaService'

const formularioInicial: NovaDenuncia = {
    descricao: '',
    canal: 'SITE',
    anonima: false,
}

function Denuncias() {
    const [denuncias, setDenuncias] = useState<Denuncia[]>([])
    const [carregando, setCarregando] = useState(true)
    const [salvando, setSalvando] = useState(false)
    const [erro, setErro] = useState('')
    const [erroDescricao, setErroDescricao] = useState('')
    const [sucesso, setSucesso] = useState('')

    const [modalAberto, setModalAberto] = useState(false)
    const [formulario, setFormulario] = useState<NovaDenuncia>(formularioInicial)

    // Estados da pesquisa e do filtro
    const [termoPesquisa, setTermoPesquisa] = useState('')
    const [statusFiltro, setStatusFiltro] = useState('Todos')

    // Estados da visualização dos detalhes
    const [modalDetalhesAberto, setModalDetalhesAberto] = useState(false)
    const [denunciaSelecionada, setDenunciaSelecionada] = useState<Denuncia | null>(null)
    const [carregandoDetalhe, setCarregandoDetalhe] = useState(false)
    const [erroDetalhe, setErroDetalhe] = useState('')

    const buscarDenuncias = async () => {
        try {
            setErro('')
            const dados = await denunciaService.listarDenuncias()
            setDenuncias(dados)
        } catch (error) {
            console.error('Erro ao buscar denúncias:', error)
            setErro('Não foi possível carregar as denúncias.')
        } finally {
            setCarregando(false)
        }
    }

    useEffect(() => {
        buscarDenuncias()
    }, [])

    // Obtém os status existentes na API para montar o filtro
    const statusDisponiveis = useMemo(() => {
        return [...new Set(denuncias.map(denuncia => denuncia.status))]
            .filter(Boolean)
            .sort()
    }, [denuncias])

    // Aplica a pesquisa e o filtro de status
    const denunciasFiltradas = useMemo(() => {
        const termo = termoPesquisa.trim().toLowerCase()

        return denuncias.filter(denuncia => {
            const correspondePesquisa =
                denuncia.protocolo.toLowerCase().includes(termo) ||
                denuncia.descricao.toLowerCase().includes(termo)

            const correspondeStatus =
                statusFiltro === 'Todos' ||
                denuncia.status === statusFiltro

            return correspondePesquisa && correspondeStatus
        })
    }, [denuncias, termoPesquisa, statusFiltro])

    const formatarData = (data: string) => {
        return new Date(data).toLocaleString('pt-BR')
    }

    const formatarTexto = (valor: string | number | null) => {
        if (valor === null || valor === undefined) {
            return 'Não informado'
        }

        return String(valor)
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .replace(/^./, letra => letra.toUpperCase())
    }

    const obterCorStatus = (status: string) => {
        switch (status) {
            case 'Encerrada':
                return 'success'
            case 'EmVistoria':
                return 'info'
            case 'EmProcessoDeInfracao':
                return 'warning'
            case 'Recebida':
                return 'default'
            default:
                return 'primary'
        }
    }

    const abrirModal = () => {
        setFormulario(formularioInicial)
        setErro('')
        setErroDescricao('')
        setModalAberto(true)
    }

    const fecharModal = () => {
        if (!salvando) {
            setModalAberto(false)
            setErroDescricao('')
        }
    }

    const atualizarFormulario = (
        campo: keyof NovaDenuncia,
        valor: string | boolean,
    ) => {
        setFormulario(atual => ({
            ...atual,
            [campo]: valor,
        }))

        if (campo === 'descricao') {
            setErroDescricao('')
        }
    }

    const cadastrarDenuncia = async (
        event: React.FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault()

        const descricao = formulario.descricao.trim()

        if (!descricao) {
            setErroDescricao('Informe a descrição da ocorrência.')
            return
        }

        try {
            setSalvando(true)
            setErro('')
            setSucesso('')

            await denunciaService.cadastrarDenuncia({
                ...formulario,
                descricao,
            })

            setModalAberto(false)
            setFormulario(formularioInicial)
            setSucesso('Denúncia cadastrada com sucesso!')

            // Limpa os filtros para facilitar a visualização do novo registro
            setTermoPesquisa('')
            setStatusFiltro('Todos')

            await buscarDenuncias()
        } catch (error) {
            console.error('Erro ao cadastrar denúncia:', error)
            setErro('Não foi possível cadastrar a denúncia. Verifique os dados e tente novamente.')
        } finally {
            setSalvando(false)
        }
    }

    const abrirDetalhes = async (id: number) => {
        setModalDetalhesAberto(true)
        setDenunciaSelecionada(null)
        setErroDetalhe('')

        try {
            setCarregandoDetalhe(true)

            const dados = await denunciaService.buscarDenunciaPorId(id)

            setDenunciaSelecionada(dados)
        } catch (error) {
            console.error('Erro ao buscar detalhes da denúncia:', error)
            setErroDetalhe('Não foi possível carregar os detalhes da denúncia.')
        } finally {
            setCarregandoDetalhe(false)
        }
    }

    const fecharDetalhes = () => {
        setModalDetalhesAberto(false)
        setDenunciaSelecionada(null)
        setErroDetalhe('')
    }

    return (
        <>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 3,
                    flexWrap: 'wrap',
                    gap: 2,
                }}
            >
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    Denúncias
                </Typography>

                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={abrirModal}
                >
                    Nova Denúncia
                </Button>
            </Box>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                    Gerenciamento de Denúncias
                </Typography>

                {sucesso && (
                    <Alert
                        severity="success"
                        sx={{ mb: 2 }}
                        onClose={() => setSucesso('')}
                    >
                        {sucesso}
                    </Alert>
                )}

                {erro && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {erro}
                    </Alert>
                )}

                {/* Pesquisa e filtro */}
                <Box
                    sx={{
                        display: 'flex',
                        gap: 2,
                        mb: 3,
                        flexWrap: 'wrap',
                    }}
                >
                    <TextField
                        label="Pesquisar denúncia"
                        placeholder="Protocolo ou descrição"
                        value={termoPesquisa}
                        onChange={(event) => setTermoPesquisa(event.target.value)}
                        size="small"
                        sx={{ flex: 1, minWidth: 220 }}
                        slotProps={{
                            input: {
                                startAdornment: <SearchIcon sx={{ mr: 1, color: 'action.active' }} />,
                            },
                        }}
                    />

                    <TextField
                        select
                        label="Filtrar por status"
                        value={statusFiltro}
                        onChange={(event) => setStatusFiltro(event.target.value)}
                        size="small"
                        sx={{ width: { xs: '100%', sm: 240 } }}
                    >
                        <MenuItem value="Todos">Todos os status</MenuItem>

                        {statusDisponiveis.map(status => (
                            <MenuItem key={status} value={status}>
                                {formatarTexto(status)}
                            </MenuItem>
                        ))}
                    </TextField>

                    <Button
                        variant="outlined"
                        color="inherit"
                        onClick={() => {
                            setTermoPesquisa('')
                            setStatusFiltro('Todos')
                        }}
                    >
                        Limpar filtros
                    </Button>
                </Box>

                {carregando ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                mb: 2,
                                flexWrap: 'wrap',
                                gap: 1,
                            }}
                        >
                            <Typography variant="body2">
                                Total de denúncias: <strong>{denuncias.length}</strong>
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                                Exibindo {denunciasFiltradas.length} registro(s)
                            </Typography>
                        </Box>

                        <TableContainer>
                            <Table sx={{ minWidth: 950 }}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>
                                            <strong>Protocolo</strong>
                                        </TableCell>
                                        <TableCell sx={{ minWidth: 280 }}>
                                            <strong>Descrição</strong>
                                        </TableCell>
                                        <TableCell>
                                            <strong>Canal</strong>
                                        </TableCell>
                                        <TableCell>
                                            <strong>Data</strong>
                                        </TableCell>
                                        <TableCell>
                                            <strong>Status</strong>
                                        </TableCell>
                                        <TableCell>
                                            <strong>Resultado</strong>
                                        </TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {denunciasFiltradas.map(denuncia => (
                                        <TableRow
                                            key={denuncia.id}
                                            hover
                                            onClick={() => abrirDetalhes(denuncia.id)}
                                            sx={{ cursor: 'pointer' }}
                                        >
                                            <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                                {denuncia.protocolo}
                                            </TableCell>

                                            <TableCell sx={{ minWidth: 280 }}>
                                                {denuncia.descricao}
                                            </TableCell>

                                            <TableCell>
                                                {denuncia.canal}
                                            </TableCell>

                                            <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                                {formatarData(denuncia.dataCriacao)}
                                            </TableCell>

                                            <TableCell>
                                                <Chip
                                                    label={formatarTexto(denuncia.status)}
                                                    color={obterCorStatus(denuncia.status)}
                                                    size="small"
                                                />
                                            </TableCell>

                                            <TableCell>
                                                {formatarTexto(denuncia.resultado)}
                                            </TableCell>
                                        </TableRow>
                                    ))}

                                    {denunciasFiltradas.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center">
                                                Nenhuma denúncia encontrada com os filtros informados.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: 'block', mt: 2 }}
                        >
                            Clique em uma denúncia para visualizar seus detalhes.
                        </Typography>
                    </>
                )}
            </Paper>

            {/* Modal de cadastro */}
            <Dialog
                open={modalAberto}
                onClose={fecharModal}
                fullWidth
                maxWidth="sm"
            >
                <Box component="form" onSubmit={cadastrarDenuncia}>
                    <DialogTitle>Nova Denúncia</DialogTitle>

                    <DialogContent>
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mb: 2 }}
                        >
                            Preencha os dados para registrar uma nova denúncia.
                        </Typography>

                        <TextField
                            label="Descrição da ocorrência"
                            value={formulario.descricao}
                            onChange={(event) =>
                                atualizarFormulario('descricao', event.target.value)
                            }
                            error={Boolean(erroDescricao)}
                            helperText={erroDescricao || 'Descreva a ocorrência.'}
                            fullWidth
                            required
                            multiline
                            rows={4}
                            margin="normal"
                        />

                        <TextField
                            select
                            label="Canal de recebimento"
                            value={formulario.canal}
                            onChange={(event) =>
                                atualizarFormulario('canal', event.target.value)
                            }
                            fullWidth
                            required
                            margin="normal"
                        >
                            <MenuItem value="SITE">Site</MenuItem>
                            <MenuItem value="WhatsApp">WhatsApp</MenuItem>
                            <MenuItem value="Presencial">Presencial</MenuItem>
                            <MenuItem value="Internet">Internet</MenuItem>
                        </TextField>

                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={formulario.anonima}
                                    onChange={(event) =>
                                        atualizarFormulario('anonima', event.target.checked)
                                    }
                                />
                            }
                            label="Denúncia anônima"
                            sx={{ mt: 1 }}
                        />
                    </DialogContent>

                    <DialogActions sx={{ p: 3, pt: 1 }}>
                        <Button
                            onClick={fecharModal}
                            color="inherit"
                            disabled={salvando}
                        >
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            variant="contained"
                            disabled={salvando}
                        >
                            {salvando ? 'Salvando...' : 'Cadastrar Denúncia'}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>

            {/* Modal de detalhes */}
            <Dialog
                open={modalDetalhesAberto}
                onClose={fecharDetalhes}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle>Detalhes da Denúncia</DialogTitle>

                <DialogContent dividers>
                    {carregandoDetalhe && (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 5 }}>
                            <CircularProgress />
                        </Box>
                    )}

                    {erroDetalhe && (
                        <Alert severity="error">
                            {erroDetalhe}
                        </Alert>
                    )}

                    {denunciaSelecionada && (
                        <Box>
                            <Typography variant="subtitle2" color="text.secondary">
                                Protocolo
                            </Typography>

                            <Typography variant="h6" sx={{ mb: 3 }}>
                                {denunciaSelecionada.protocolo}
                            </Typography>

                            <Divider sx={{ mb: 3 }} />

                            <Typography variant="subtitle2" color="text.secondary">
                                Descrição da ocorrência
                            </Typography>

                            <Typography sx={{ mb: 3, whiteSpace: 'pre-wrap' }}>
                                {denunciaSelecionada.descricao}
                            </Typography>

                            <Divider sx={{ mb: 3 }} />

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: {
                                        xs: '1fr',
                                        sm: '1fr 1fr',
                                    },
                                    gap: 3,
                                }}
                            >
                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        ID
                                    </Typography>
                                    <Typography>{denunciaSelecionada.id}</Typography>
                                </Box>

                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Canal de recebimento
                                    </Typography>
                                    <Typography>{denunciaSelecionada.canal}</Typography>
                                </Box>

                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Data de criação
                                    </Typography>
                                    <Typography>
                                        {formatarData(denunciaSelecionada.dataCriacao)}
                                    </Typography>
                                </Box>

                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Denúncia anônima
                                    </Typography>
                                    <Typography>
                                        {denunciaSelecionada.anonima ? 'Sim' : 'Não'}
                                    </Typography>
                                </Box>

                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Status atual
                                    </Typography>
                                    <Chip
                                        label={formatarTexto(denunciaSelecionada.status)}
                                        color={obterCorStatus(denunciaSelecionada.status)}
                                        size="small"
                                    />
                                </Box>

                                <Box>
                                    <Typography variant="subtitle2" color="text.secondary">
                                        Resultado final
                                    </Typography>
                                    <Typography>
                                        {formatarTexto(denunciaSelecionada.resultado)}
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>
                    )}
                </DialogContent>

                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={fecharDetalhes} variant="contained">
                        Fechar
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default Denuncias
