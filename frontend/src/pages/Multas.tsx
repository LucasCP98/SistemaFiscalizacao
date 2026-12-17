import { Typography, Paper } from '@mui/material'

function Multas() {
    return (
        <>
            <Typography
                variant="h4"
                sx={{ mb: 3, fontWeight: 'bold' }}
            >
                Multas
            </Typography>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6">
                    Gerenciamento de Multas
                </Typography>

                <Typography variant="body1" sx={{ mt: 1 }}>
                    Aqui serão realizadas as consultas e o gerenciamento
                    das multas aplicadas nos processos de infração.
                </Typography>
            </Paper>
        </>
    )
}

export default Multas
