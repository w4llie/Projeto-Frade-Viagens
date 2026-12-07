import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Icon, type IconName } from '../components/Icon'
import { Page } from '../components/Layout'
import { Avatar, Button, Card, Hero, IconBubble, SectionLabel } from '../components/ui'

function Linha({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <Card className="flex items-center gap-3 !rounded-2xl px-4 py-3">
      <IconBubble name={icon} />
      <div>
        <p className="text-[11px] font-semibold text-[#6B7585]">{label}</p>
        <p className="text-[15px] font-extrabold">{value}</p>
      </div>
    </Card>
  )
}

function Atalho({ to, icon, texto, sub }: { to: string; icon: IconName; texto: string; sub?: string }) {
  return (
    <Link to={to}>
      <Card className="flex items-center gap-3 !rounded-2xl px-4 py-3.5">
        <IconBubble name={icon} />
        <div className="flex-1">
          <p className="text-[15px] font-extrabold">{texto}</p>
          {sub && <p className="text-xs text-[#6B7585]">{sub}</p>}
        </div>
        <Icon name="chev" className="h-5 w-5 text-[#8A93A3]" />
      </Card>
    </Link>
  )
}

export default function Perfil() {
  const { user, logout } = useAuth()
  const [aviso, setAviso] = useState(false)
  if (!user) return null
  const motorista = user.tipo === 'motorista'
  const cpfMascarado = '•••.•••.•••-••'

  return (
    <Page title={motorista ? 'Área do motorista' : 'Meu perfil'} subtitle={motorista ? 'Seu perfil e veículo.' : 'Suas informações em um só lugar.'} nav>
      <Hero className="p-5 pb-8">
        <div className="flex items-center gap-4">
          <Avatar nome={user.nome} size={72} />
          <div>
            <p className="text-xl font-extrabold leading-tight">{user.nome}</p>
            <p className="mt-1 flex items-center gap-1.5 text-[13px] font-bold text-white/90">
              {motorista ? (
                <>
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-leaf"><Icon name="check" className="h-3 w-3 text-white" /></span>
                  Motorista
                </>
              ) : (
                'Passageiro'
              )}
            </p>
          </div>
        </div>
        <button onClick={() => setAviso(true)} className="mt-4 h-9 rounded-full bg-white px-6 text-[13px] font-extrabold text-navy">
          Editar perfil
        </button>
        {aviso && <p className="mt-2 text-xs text-white/80">A edição de perfil ainda não está disponível.</p>}
      </Hero>

      {motorista && user.veiculo && (
        <>
          <SectionLabel>Meu veículo</SectionLabel>
          <Card className="flex items-center gap-4 p-4">
            <span className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-2xl bg-tint text-navy">
              <Icon name="car" className="h-10 w-10" />
            </span>
            <div>
              <p className="text-lg font-extrabold">{user.veiculo.modelo}</p>
              <p className="text-[13px] text-muted">{[user.veiculo.cor, user.veiculo.placa].filter(Boolean).join(' • ')}</p>
              <p className="mt-1 text-xs font-extrabold text-leaf">{user.veiculo.lugares} lugares disponíveis</p>
            </div>
          </Card>
        </>
      )}

      <SectionLabel>Dados pessoais</SectionLabel>
      <div className="space-y-3">
        <Linha icon="mail" label="E-mail" value={user.email} />
        <Linha icon="phone" label="Telefone" value={user.telefone} />
        <Linha icon="id" label="CPF" value={cpfMascarado} />
      </div>

      <SectionLabel>{motorista ? 'Atalhos' : 'Minhas caronas'}</SectionLabel>
      <div className="space-y-3">
        {motorista ? (
          <>
            <Atalho to="/publicar" icon="plus" texto="Cadastrar nova viagem" />
            <Atalho to="/solicitacoes" icon="heart" texto="Solicitações recebidas" />
          </>
        ) : (
          <Atalho to="/viagens" icon="heart" texto="Minhas solicitações" sub="Acompanhe suas caronas" />
        )}
      </div>

      <Button variant="outline" className="mt-8" onClick={logout}>Sair da conta</Button>
    </Page>
  )
}
