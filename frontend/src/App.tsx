import { Routes, Route } from 'react-router-dom'

import MainLayout from './components/MainLayout'
import Dashboard from './pages/Dashboard'
import Denuncias from './pages/Denuncias'
import Vistorias from './pages/Vistorias'
import Notificacoes from './pages/Notificacoes'
import ProcessosInfracao from './pages/ProcessosInfracao'
import Multas from './pages/Multas'
import Recursos from './pages/Recursos'
import Pagamentos from './pages/Pagamentos'

function App() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/denuncias" element={<Denuncias />} />
        <Route path="/vistorias" element={<Vistorias />} />
        <Route path="/notificacoes" element={<Notificacoes />} />
        <Route path="/processos-infracao" element={<ProcessosInfracao />} />
        <Route path="/multas" element={<Multas />} />
        <Route path="/recursos" element={<Recursos />} />
        <Route path="/pagamentos" element={<Pagamentos />} />
      </Routes>
    </MainLayout>
  )
}

export default App