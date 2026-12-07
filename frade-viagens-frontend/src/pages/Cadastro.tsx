import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { mensagemErro } from '../lib/api'
import { Icon } from '../components/Icon'
import { Page } from '../components/Layout'
import { Button, ErroMsg, Field, Notice } from '../components/ui'
import { maskCpf, maskTelefone, soDigitos } from '../lib/utils'
import type { Perfil } from '../lib/types'

export default function Cadastro() {
  const navigate = useNavigate()
  const { cadastrar } = useAuth()
  const [f, setF] = useState({ nome: '', cpf: '', email: '', telefone: '', senha: '' })
  const [tipo, setTipo] = useState<Perfil>('passageiro')
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(false)

  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }))

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    if (soDigitos(f.cpf).length !== 11) return setErro('Informe um CPF com 11 dígitos.')
    if (f.senha.length < 6) return setErro('A senha precisa ter pelo menos 6 caracteres.')

    if (tipo === 'motorista') {
      navigate('/cadastro/motorista', { state: f })
      return
    }
    setCarregando(true)
    try {
      await cadastrar({ ...f, nome: f.nome.trim(), email: f.email.trim(), tipo: 'passageiro' })
      navigate('/inicio', { replace: true })
    } catch (err) {
      setErro(mensagemErro(err, 'Não foi possível criar sua conta.'))
    } finally {
      setCarregando(false)
    }
  }

  const opcao = (valor: Perfil, label: string, icon: 'user' | 'id') => (
    <button
      type="button"
      onClick={() => setTipo(valor)}
      aria-pressed={tipo === valor}
      className={`flex h-[54px] items-center justify-center gap-2 rounded-2xl border-[1.5px] text-sm font-extrabold ${
        tipo === valor ? 'border-brand bg-tint text-navy' : 'border-[#C9CDD4] bg-white text-muted'
      }`}
    >
      <Icon name={icon} className={`h-[18px] w-[18px] ${tipo === valor ? 'text-brand' : 'text-[#8A93A3]'}`} />
      {label}
    </button>
  )

  return (
    <Page title="Crie sua conta" subtitle="É rapidinho. Vamos começar por você.">
      <form onSubmit={enviar} className="space-y-4">
        <Notice className="flex items-center gap-3 !py-3">
          <span className="grid h-[22px] w-[22px] place-items-center rounded-full bg-brand text-xs font-extrabold text-white">1</span>
          <span className="text-sm font-extrabold">Seus dados pessoais</span>
        </Notice>

        <Field label="Nome completo" required autoComplete="name" placeholder="Como podemos te chamar?" value={f.nome} onChange={(e) => set('nome', e.target.value)} />
        <Field label="CPF" required inputMode="numeric" placeholder="000.000.000-00" value={f.cpf} onChange={(e) => set('cpf', maskCpf(e.target.value))} />
        <Field label="E-mail" required type="email" autoComplete="email" placeholder="seuemail@exemplo.com" value={f.email} onChange={(e) => set('email', e.target.value)} />
        <Field label="Telefone" required type="tel" autoComplete="tel" placeholder="(00) 00000-0000" value={f.telefone} onChange={(e) => set('telefone', maskTelefone(e.target.value))} />
        <Field label="Senha" required type="password" autoComplete="new-password" placeholder="Crie uma senha segura" value={f.senha} onChange={(e) => set('senha', e.target.value)} />

        <div>
          <p className="mb-1.5 text-[11.5px] font-extrabold uppercase tracking-wide">Quero usar o Frade Viagens como</p>
          <div className="grid grid-cols-2 gap-3">
            {opcao('passageiro', 'Passageiro', 'user')}
            {opcao('motorista', 'Motorista', 'id')}
          </div>
        </div>

        <ErroMsg>{erro}</ErroMsg>
        <Button type="submit" loading={carregando}>Continuar</Button>
      </form>
    </Page>
  )
}
