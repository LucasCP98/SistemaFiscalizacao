import { Typography, Paper } from '@mui/material'

function Vistorias() {
    return (
        <>
            <Typography
                variant="h4"
                sx={{ mb: 3, fontWeight: 'bold' }}
            >
                Vistorias
            </Typography>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6">
                    Gerenciamento de Vistorias
                </Typography>

                <Typography variant="body1" sx={{ mt: 1 }}>
                    Aqui serão realizadas as consultas e o gerenciamento
                    das vistorias relacionadas às denúncias.
                </Typography>
            </Paper>
        </>
    )
}

export default Vistorias
