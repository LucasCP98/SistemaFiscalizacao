import {
    Box,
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

function Dashboard() {
    const chartData = [
        { situacao: 'Recebidas', quantidade: 28 },
        { situacao: 'Em triagem', quantidade: 20 },
        { situacao: 'Em vistoria', quantidade: 15 },
        { situacao: 'Encerradas', quantidade: 35 },
    ]

    const recentActivities = [
        {
            protocolo: 'DEN-2026-001',
            atividade: 'Denúncia registrada',
            data: '16/12/2026',
            status: 'Recebida',
        },
        {
            protocolo: 'DEN-2026-002',
            atividade: 'Vistoria realizada',
            data: '16/12/2026',
            status: 'Em vistoria',
        },
        {
            protocolo: 'DEN-2026-003',
            atividade: 'Notificação emitida',
            data: '15/12/2026',
            status: 'Notificada',
        },
        {
            protocolo: 'DEN-2026-004',
            atividade: 'Processo de infração criado',
            data: '15/12/2026',
            status: 'Em andamento',
        },
    ]

    const indicators = [
        {
            title: 'Denúncias recebidas',
            value: 128,
            icon: <AssignmentIcon />,
            color: '#1976D2',
        },
        {
            title: 'Vistorias realizadas',
            value: 42,
            icon: <FactCheckIcon />,
            color: '#2E7D32',
        },
        {
            title: 'Pendentes',
            value: 18,
            icon: <AccessTimeIcon />,
            color: '#ED6C02',
        },
        {
            title: 'Processos de infração',
            value: 12,
            icon: <GavelIcon />,
            color: '#9C27B0',
        },
    ]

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

            <Grid container spacing={3}>
                {indicators.map((indicator) => (
                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={indicator.title}>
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
                                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                                    {indicator.value}
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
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

                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                    Acompanhe as denúncias, vistorias, notificações,
                    processos de infração, multas, recursos e pagamentos.
                </Typography>
            </Paper>

            <Paper elevation={2} sx={{ p: 3, mt: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3 }}>
                    Denúncias por situação
                </Typography>

                <Box sx={{ width: '100%', height: 350 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />

                            <XAxis dataKey="situacao" />

                            <YAxis allowDecimals={false} />

                            <Tooltip />

                            <Bar
                                dataKey="quantidade"
                                fill="#1976D2"
                                radius={[6, 6, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </Box>
            </Paper>

            <Paper elevation={2} sx={{ p: 3, mt: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                    Atividades recentes
                </Typography>

                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell><strong>Protocolo</strong></TableCell>
                                <TableCell><strong>Atividade</strong></TableCell>
                                <TableCell><strong>Data</strong></TableCell>
                                <TableCell><strong>Status</strong></TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {recentActivities.map((activity) => (
                                <TableRow key={activity.protocolo}>
                                    <TableCell>{activity.protocolo}</TableCell>
                                    <TableCell>{activity.atividade}</TableCell>
                                    <TableCell>{activity.data}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={activity.status}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    )
}

export default Dashboard
