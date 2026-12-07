import { Navigate, Route, Routes } from 'react-router-dom'
import { Frame } from './components/Layout'
import { PrivateRoute } from './components/PrivateRoute'
import Welcome from './pages/Welcome'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import CadastroMotorista from './pages/CadastroMotorista'
import Inicio from './pages/Inicio'
import Perfil from './pages/Perfil'
import Buscar from './pages/Buscar'
import DetalheViagem from './pages/DetalheViagem'
import Publicar from './pages/Publicar'
import Viagens from './pages/Viagens'
import Solicitacoes from './pages/Solicitacoes'

export default function App() {
  return (
    <Routes>
      <Route element={<Frame />}>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/cadastro/motorista" element={<CadastroMotorista />} />

        <Route element={<PrivateRoute />}>
          <Route path="/inicio" element={<Inicio />} />
          <Route path="/buscar" element={<Buscar />} />
          <Route path="/viagem/:id" element={<DetalheViagem />} />
          <Route path="/viagens" element={<Viagens />} />
          <Route path="/publicar" element={<Publicar />} />
          <Route path="/solicitacoes" element={<Solicitacoes />} />
          <Route path="/perfil" element={<Perfil />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
