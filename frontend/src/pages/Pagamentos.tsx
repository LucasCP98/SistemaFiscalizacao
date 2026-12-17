import { Typography, Paper } from '@mui/material'

function Pagamentos() {
    return (
        <>
            <Typography
                variant="h4"
                sx={{ mb: 3, fontWeight: 'bold' }}
            >
                Pagamentos
            </Typography>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6">
                    Gerenciamento de Pagamentos
                </Typography>

                <Typography variant="body1" sx={{ mt: 1 }}>
                    Aqui serão realizadas as consultas e o gerenciamento
                    dos pagamentos das multas aplicadas.
                </Typography>
            </Paper>
        </>
    )
}

export default Pagamentos
