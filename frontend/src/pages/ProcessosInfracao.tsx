import { Typography, Paper } from '@mui/material'

function ProcessosInfracao() {
    return (
        <>
            <Typography
                variant="h4"
                sx={{ mb: 3, fontWeight: 'bold' }}
            >
                Processos de Infração
            </Typography>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6">
                    Gerenciamento de Processos de Infração
                </Typography>

                <Typography variant="body1" sx={{ mt: 1 }}>
                    Aqui serão realizadas as consultas e o gerenciamento
                    dos processos de infração relacionados às denúncias.
                </Typography>
            </Paper>
        </>
    )
}

export default ProcessosInfracao
