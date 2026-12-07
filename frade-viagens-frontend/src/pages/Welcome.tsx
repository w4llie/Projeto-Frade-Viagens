import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { WelcomeScene } from '../components/Scenes'
import { LinkButton, Tagline, BarraTricolor, Carregando } from '../components/ui'

export default function Welcome() {
  const { user, loading } = useAuth()
  if (loading) return <Carregando />
  if (user) return <Navigate to="/inicio" replace />

  return (
    <>
      <div className="flex-1">
        <WelcomeScene />
        <section className="px-6 pb-8">
          <h2 className="text-[27px] font-extrabold">Sua próxima carona</h2>
          <p className="mt-2 text-[14.5px] leading-snug text-muted">
            Encontre pessoas que vão para o mesmo destino e compartilhe o caminho.
          </p>
          <div className="mt-8 space-y-3">
            <LinkButton to="/login">Entrar</LinkButton>
            <LinkButton to="/cadastro" variant="outline">Criar minha conta</LinkButton>
          </div>
          <div className="mt-6"><Tagline /></div>
        </section>
      </div>
      <BarraTricolor />
    </>
  )
}
