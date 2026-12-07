import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Icon, type IconName } from '../components/Icon'
import { Page } from '../components/Layout'
import { Card, Hero, IconBubble, PagamentoAviso } from '../components/ui'
import { primeiroNome } from '../lib/utils'

function Atalho({ to, icon, titulo, sub }: { to: string; icon: IconName; titulo: string; sub: string }) {
  return (
    <Link to={to}>
      <Card className="flex items-center gap-3 p-4 transition hover:border-tintline">
        <IconBubble name={icon} size={38} />
        <div className="flex-1">
          <p className="text-[15px] font-extrabold">{titulo}</p>
          <p className="text-xs text-muted">{sub}</p>
        </div>
        <Icon name="chev" className="h-5 w-5 text-[#8A93A3]" />
      </Card>
    </Link>
  )
}

export default function Inicio() {
  const { user } = useAuth()
  if (!user) return null
  const motorista = user.tipo === 'motorista'

  return (
    <Page title={`Olá, ${primeiroNome(user.nome)}!`} subtitle={motorista ? 'Publique viagens e responda solicitações.' : 'Para onde vamos hoje?'} nav>
      <Hero className="p-5 pb-8">
        <p className="text-xs font-semibold tracking-widest text-white/80">VIAJAR FICA</p>
        <p className="mt-1 max-w-[210px] text-[22px] font-extrabold leading-tight">
          melhor quando é <span className="text-brand">compartilhado.</span>
        </p>
      </Hero>

      <div className="mt-6 space-y-3">
        <Atalho to="/buscar" icon="search" titulo="Buscar uma carona" sub="Veja as viagens disponíveis" />
        {motorista ? (
          <>
            <Atalho to="/publicar" icon="plus" titulo="Cadastrar nova viagem" sub="Ofereça suas vagas" />
            <Atalho to="/solicitacoes" icon="heart" titulo="Solicitações recebidas" sub="Aceite ou recuse passageiros" />
          </>
        ) : (
          <Atalho to="/viagens" icon="heart" titulo="Minhas solicitações" sub="Acompanhe suas caronas" />
        )}
      </div>

      <div className="mt-6"><PagamentoAviso /></div>
    </Page>
  )
}
