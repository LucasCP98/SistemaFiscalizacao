import {
    Drawer,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
} from '@mui/material'

import { useNavigate } from 'react-router-dom'

import DashboardIcon from '@mui/icons-material/Dashboard'
import AssignmentIcon from '@mui/icons-material/Assignment'
import FactCheckIcon from '@mui/icons-material/FactCheck'
import NotificationsIcon from '@mui/icons-material/Notifications'
import GavelIcon from '@mui/icons-material/Gavel'
import AttachMoneyIcon from '@mui/icons-material/AttachMoney'
import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import PaymentsIcon from '@mui/icons-material/Payments'


const menuItems = [
    { title: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { title: 'Denúncias', icon: <AssignmentIcon />, path: '/denuncias' },
    { title: 'Vistorias', icon: <FactCheckIcon />, path: '/vistorias' },
    { title: 'Notificações', icon: <NotificationsIcon />, path: '/notificacoes' },
    { title: 'Processos de Infração', icon: <GavelIcon />, path: '/processos-infracao' },
    { title: 'Multas', icon: <AttachMoneyIcon />, path: '/multas' },
    { title: 'Recursos', icon: <AccountBalanceIcon />, path: '/recursos' },
    { title: 'Pagamentos', icon: <PaymentsIcon />, path: '/pagamentos' },
]


function Sidebar() {
    const navigate = useNavigate()

    return (
        <Drawer
            variant="permanent"
            sx={{
                width: 260,
                flexShrink: 0,
                '& .MuiDrawer-paper': {
                    width: 260,
                    boxSizing: 'border-box',
                    backgroundColor: '#172B4D',
                    color: '#FFFFFF',
                },
            }}
        >
            <Toolbar>
                <Typography
                    variant="h6"
                    sx={{ fontWeight: 'bold' }}
                >
                    Sistema Fiscalização
                </Typography>
            </Toolbar>

            <List>
                {menuItems.map((item) => (
                    <ListItemButton
                        key={item.title}
                        onClick={() => {
                            if (item.path) {
                                navigate(item.path)
                            }
                        }}
                    >
                        <ListItemIcon sx={{ color: '#FFFFFF' }}>
                            {item.icon}
                        </ListItemIcon>

                        <ListItemText primary={item.title} />
                    </ListItemButton>
                ))}
            </List>
        </Drawer>
    )
}

export default Sidebar
