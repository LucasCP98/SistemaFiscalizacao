
import { Box } from '@mui/material'
import Sidebar from './Sidebar'
import Header from './Header'

interface MainLayoutProps {
    children: React.ReactNode
}

function MainLayout({ children }: MainLayoutProps) {
    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar />

            <Box component="main" sx={{ flexGrow: 1 }}>
                <Header />

                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            </Box>
        </Box>
    )
}

export default MainLayout
