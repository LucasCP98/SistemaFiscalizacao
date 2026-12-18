import { useEffect, useState } from 'react'

import {
    Alert,
    Box,
    CircularProgress,
    Grid,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
} from '@mui/material'

import AssignmentIcon from '@mui/icons-material/Assignment'
import FactCheckIcon from '@mui/icons-material/FactCheck'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import GavelIcon from '@mui/icons-material/Gavel'

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts'

import api from '../services/api'

interface DenunciasPorStatus {
    status: string
    quantidade: number
}

interface DenunciaRecente {
    id: number
    protocolo: string
    descricao: string
    dataCriacao: string
    status: string
}

interface DashboardResumo {
    totalDenuncias: number
    totalVistorias: number
    totalPendentes: number
    totalProcessosInfracao: number
    denunciasPorStatus: DenunciasPorStatus[]
    denunciasRecentes: DenunciaRecente[]
}

const statusLabels: Record<string, string> = {
    Recebida: 'Recebidas',
    EmTriagem: 'Em triagem',
    AguardandoAtribuicao: 'Aguardando atribuição',
    EmVistoria: 'Em vistoria',
    AguardandoRegularizacao: 'Aguardando regularização',
    AguardandoNovaVistoria: 'Aguardando nova vistoria',
    EmProcessoDeInfracao: 'Em processo de infração',
    Encerrada: 'Encerradas',
}

function formatarData(data: string) {
    return new Date(data).toLocaleDateString('pt-BR')
}

function Dashboard() {
    const [resumo, setResumo] = useState<DashboardResumo | null>(null)
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState('')

    useEffect(() => {
        async function carregarResumo() {
            try {
                setCarregando(true)
                setErro('')

                const response = await api.get<DashboardResumo>(
                    '/api/dashboard/resumo'
                )

                setResumo(response.data)
            } catch (error) {
                console.error('Erro ao carregar o Dashboard:', error)

                setErro(
                    'Não foi possível carregar os dados do Dashboard. Verifique a conexão com a API.'
                )
            } finally {
                setCarregando(false)
            }
        }

        carregarResumo()
    }, [])

    const indicators = [
        {
            title: 'Denúncias recebidas',
            value: resumo?.totalDenuncias ?? 0,
            icon: <AssignmentIcon />,
            color: '#1976D2',
        },
        {
            title: 'Vistorias realizadas',
            value: resumo?.totalVistorias ?? 0,
            icon: <FactCheckIcon />,
            color: '#2E7D32',
        },
        {
            title: 'Pendentes',
            value: resumo?.totalPendentes ?? 0,
            icon: <AccessTimeIcon />,
            color: '#ED6C02',
        },
        {
            title: 'Processos de infração',
            value: resumo?.totalProcessosInfracao ?? 0,
            icon: <GavelIcon />,
            color: '#9C27B0',
        },
    ]

    const chartData = (resumo?.denunciasPorStatus ?? []).map((item) => ({
        situacao: statusLabels[item.status] ?? item.status,
        quantidade: item.quantidade,
    }))

    return (
        <Box>
            <Typography
                variant="h4"
                sx={{ mb: 1, fontWeight: 'bold' }}
            >
                Dashboard
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Visão geral do Sistema de Fiscalização.
            </Typography>

            {carregando && (
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        py: 4,
                    }}
                >
                    <CircularProgress />
                </Box>
            )}

            {erro && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {erro}
                </Alert>
            )}

            {!carregando && !erro && resumo && (
                <>
                    <Grid container spacing={3}>
                        {indicators.map((indicator) => (
                            <Grid
                                size={{ xs: 12, sm: 6, md: 3 }}
                                key={indicator.title}
                            >
                                <Paper
                                    elevation={2}
                                    sx={{
                                        p: 3,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 2,
                                    }}
                                >
                                    <Box
                                        sx={{
                                            color: indicator.color,
                                            display: 'flex',
                                            fontSize: 40,
                                        }}
                                    >
                                        {indicator.icon}
                                    </Box>

                                    <Box>
                                        <Typography
                                            variant="h4"
                                            sx={{ fontWeight: 'bold' }}
                                        >
                                            {indicator.value}
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                        >
                                            {indicator.title}
                                        </Typography>
                                    </Box>
                                </Paper>
                            </Grid>
                        ))}
                    </Grid>

                    <Paper elevation={2} sx={{ p: 3, mt: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                            Bem-vindo ao Sistema de Fiscalização!
                        </Typography>

                        <Typography
                            variant="body1"
                            color="text.secondary"
                            sx={{ mt: 1 }}
                        >
                            Acompanhe as denúncias, vistorias, notificações,
                            processos de infração, multas, recursos e pagamentos.
                        </Typography>
                    </Paper>

                    <Paper elevation={2} sx={{ p: 3, mt: 3 }}>
                        <Typography
                            variant="h6"
                            sx={{ fontWeight: 'bold', mb: 3 }}
                        >
                            Denúncias por situação
                        </Typography>

                        <Box sx={{ width: '100%', height: 400 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={chartData}
                                    margin={{
                                        top: 10,
                                        right: 20,
                                        left: 0,
                                        bottom: 65,
                                    }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />

                                    <XAxis
                                        dataKey="situacao"
                                        interval={0}
                                        angle={-25}
                                        textAnchor="end"
                                        height={80}
                                        tick={{ fontSize: 11 }}
                                    />

                                    <YAxis allowDecimals={false} />

                                    <Tooltip />

                                    <Bar
                                        dataKey="quantidade"
                                        name="Denúncias"
                                        fill="#1976D2"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </Box>
                    </Paper>

                    <Paper elevation={2} sx={{ p: 3, mt: 3 }}>
                        <Typography
                            variant="h6"
                            sx={{ fontWeight: 'bold', mb: 2 }}
                        >
                            Denúncias recentes
                        </Typography>

                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>
                                            <strong>Protocolo</strong>
                                        </TableCell>

                                        <TableCell>
                                            <strong>Descrição</strong>
                                        </TableCell>

                                        <TableCell>
                                            <strong>Data</strong>
                                        </TableCell>

                                        <TableCell>
                                            <strong>Status</strong>
                                        </TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {resumo.denunciasRecentes.length > 0 ? (
                                        resumo.denunciasRecentes.map((denuncia) => (
                                            <TableRow key={denuncia.id}>
                                                <TableCell>
                                                    {denuncia.protocolo}
                                                </TableCell>

                                                <TableCell>
                                                    {denuncia.descricao}
                                                </TableCell>

                                                <TableCell>
                                                    {formatarData(denuncia.dataCriacao)}
                                                </TableCell>

                                                <TableCell>
                                                    <Chip
                                                        label={
                                                            statusLabels[denuncia.status]
                                                            ?? denuncia.status
                                                        }
                                                        size="small"
                                                        color={
                                                            denuncia.status === 'Encerrada'
                                                                ? 'success'
                                                                : 'primary'
                                                        }
                                                        variant="outlined"
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center">
                                                Nenhuma denúncia encontrada.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </>
            )}
        </Box>
    )
}

export default Dashboard
