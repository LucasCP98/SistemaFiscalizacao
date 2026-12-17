import { Typography, Paper } from '@mui/material'

function Recursos() {
    return (
        <>
            <Typography
                variant="h4"
                sx={{ mb: 3, fontWeight: 'bold' }}
            >
                Recursos
            </Typography>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6">
                    Gerenciamento de Recursos
                </Typography>

                <Typography variant="body1" sx={{ mt: 1 }}>
                    Aqui serão realizadas as consultas e o gerenciamento
                    dos recursos apresentados pelos cidadãos contra as multas.
                </Typography>
            </Paper>
        </>
    )
}

export default Recursos
