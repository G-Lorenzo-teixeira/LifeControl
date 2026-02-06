import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Financas from './pages/Financas'
import Organizacao from './pages/Organizacao'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/financas" element={<Financas />} />
        <Route path="/organizacao" element={<Organizacao />} />
      </Routes>
    </Layout>
  )
}

export default App
