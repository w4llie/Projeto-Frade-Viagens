import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { mensagemErro } from '../lib/api'
import { LoginScene } from '../components/Scenes'
import { Icon } from '../components/Icon'
import { Button, ErroMsg, Field, LinkButton, Tagline, BarraTricolor } from '../components/ui'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const loc = useLocation()
  const destino = (loc.state as { from?: string } | null)?.from ?? '/inicio'

  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [ver, setVer] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(false)
  const [aviso, setAviso] = useState(false)

  if (user) return <Navigate to={destino} replace />

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setCarregando(true)
    try {
      await login(email.trim(), senha)
      navigate(destino, { replace: true })
    } catch (err) {
      setErro(mensagemErro(err, 'E-mail ou senha incorretos.'))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <>
      <div className="flex-1">
        <LoginScene />
        <form onSubmit={enviar} className="px-6 pb-8">
          <h2 className="text-[26px] font-extrabold">Acesse sua conta</h2>
          <p className="mb-5 mt-1 text-sm text-muted">Entre para encontrar sua próxima carona.</p>

          <div className="space-y-4">
            <Field label="E-mail" icon="mail" type="email" inputMode="email" autoComplete="email" required
              placeholder="Digite seu e-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Field label="Senha" icon="lock" type={ver ? 'text' : 'password'} autoComplete="current-password" required
              placeholder="Digite sua senha" value={senha} onChange={(e) => setSenha(e.target.value)}
              right={
                <button type="button" onClick={() => setVer((v) => !v)} aria-label={ver ? 'Ocultar senha' : 'Mostrar senha'}>
                  <Icon name={ver ? 'eye' : 'eyeoff'} className="h-[18px] w-[18px] text-navy" />
                </button>
              } />
          </div>

          <div className="mb-4 mt-2 text-right">
            <button type="button" onClick={() => setAviso(true)} className="text-[12.5px] font-bold text-brand">
              Esqueci minha senha
            </button>
          </div>
          {aviso && <p className="mb-3 text-[12.5px] text-muted">A recuperação de senha ainda não está disponível. Fale com o suporte.</p>}
          <ErroMsg>{erro}</ErroMsg>

          <div className="mt-4 space-y-3">
            <Button type="submit" loading={carregando}>Entrar</Button>
            <LinkButton to="/cadastro" variant="outline">Criar minha conta</LinkButton>
          </div>
          <div className="mt-6"><Tagline /></div>
          <p className="mt-4 text-center text-xs text-muted"><Link to="/" className="underline">Voltar ao início</Link></p>
        </form>
      </div>
      <BarraTricolor />
    </>
  )
}
