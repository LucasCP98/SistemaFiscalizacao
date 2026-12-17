import { Typography, Paper } from '@mui/material'

function Notificacoes() {
    return (
        <>
            <Typography
                variant="h4"
                sx={{ mb: 3, fontWeight: 'bold' }}
            >
                Notificações
            </Typography>

            <Paper sx={{ p: 3 }}>
                <Typography variant="h6">
                    Gerenciamento de Notificações
                </Typography>

                <Typography variant="body1" sx={{ mt: 1 }}>
                    Aqui serão realizadas as consultas e o gerenciamento
                    das notificações relacionadas às denúncias.
                </Typography>
            </Paper>
        </>
    )
}

export default Notificacoes
