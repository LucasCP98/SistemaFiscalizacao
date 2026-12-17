import { useEffect, useState } from 'react'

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
} from '@mui/material'

import denunciaService, { type Denuncia } from '../services/denunciaService'

function Denuncias() {
    const [denuncias, setDenuncias] = useState<Denuncia[]>([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState('')

    useEffect(() => {
        const buscarDenuncias = async () => {
            try {
                const dados = await denunciaService.listarDenuncias()
                setDenuncias(dados)
            } catch (error) {
                console.error('Erro ao buscar denúncias:', error)
                setErro('Não foi possível carregar as denúncias. Verifique a comunicação com a API.')
            } finally {
                setCarregando(false)
            }
        }

        buscarDenuncias()
    }, [])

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

    const obterCorStatus = (status: string | number) => {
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

    return (
        <>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
                Denúncias
            </Typography>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                    Gerenciamento de Denúncias
                </Typography>

                {carregando && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                        <CircularProgress />
                    </Box>
                )}

                {erro && (
                    <Alert severity="error">
                        {erro}
                    </Alert>
                )}

                {!carregando && !erro && (
                    <>
                        <Typography variant="body2" sx={{ mb: 2 }}>
                            Total de denúncias: <strong>{denuncias.length}</strong>
                        </Typography>

                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell><strong>Protocolo</strong></TableCell>
                                        <TableCell><strong>Descrição</strong></TableCell>
                                        <TableCell><strong>Canal</strong></TableCell>
                                        <TableCell><strong>Data</strong></TableCell>
                                        <TableCell><strong>Status</strong></TableCell>
                                        <TableCell><strong>Resultado</strong></TableCell>
                                    </TableRow>
                                </TableHead>

                                <TableBody>
                                    {denuncias.map((denuncia) => (
                                        <TableRow key={denuncia.id}>
                                            <TableCell>{denuncia.protocolo}</TableCell>
                                            <TableCell>{denuncia.descricao}</TableCell>
                                            <TableCell>{denuncia.canal}</TableCell>
                                            <TableCell>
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

                                    {denuncias.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center">
                                                Nenhuma denúncia encontrada.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </>
                )}
            </Paper>
        </>
    )
}

export default Denuncias
