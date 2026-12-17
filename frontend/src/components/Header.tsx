
import { AppBar, Toolbar, Typography, Box } from '@mui/material'
import AccountCircleIcon from '@mui/icons-material/AccountCircle'

function Header() {
    return (
        <AppBar
            position="static"
            color="inherit"
            elevation={1}
            sx={{ backgroundColor: '#FFFFFF' }}
        >
            <Toolbar>
                <Typography variant="h6" sx={{ flexGrow: 1 }}>
                    Painel Administrativo
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccountCircleIcon color="action" />

                    <Typography variant="body2">
                        Administrador
                    </Typography>
                </Box>
            </Toolbar>
        </AppBar>
    )
}

export default Header
