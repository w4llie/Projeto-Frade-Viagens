import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { mensagemErro } from '../lib/api'
import { Page } from '../components/Layout'
import { Button, ErroMsg, Field, Notice } from '../components/ui'
import { maskCpf, maskTelefone, soDigitos } from '../lib/utils'

type Dados = { nome: string; cpf: string; email: string; telefone: string; senha: string }

function Passo({ n, children }: { n: string; children: string }) {
  return (
    <Notice className="flex items-center gap-3 !py-3">
      <span className="grid h-[22px] w-[22px] place-items-center rounded-full bg-brand text-xs font-extrabold text-white">{n}</span>
      <span className="text-sm font-extrabold">{children}</span>
    </Notice>
  )
}

export default function CadastroMotorista() {
  const navigate = useNavigate()
  const { cadastrar } = useAuth()
  const inicial = (useLocation().state as Dados | null) ?? { nome: '', cpf: '', email: '', telefone: '', senha: '' }
  const [f, setF] = useState<Dados>(inicial)
  const [v, setV] = useState({ modelo: '', cor: '', placa: '', lugares: '3' })
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(false)

  const setP = (k: keyof Dados, val: string) => setF((s) => ({ ...s, [k]: val }))
  const setVeic = (k: keyof typeof v, val: string) => setV((s) => ({ ...s, [k]: val }))

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    if (soDigitos(f.cpf).length !== 11) return setErro('Informe um CPF com 11 dígitos.')
    if (f.senha.length < 6) return setErro('A senha precisa ter pelo menos 6 caracteres.')
    const placa = v.placa.toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (placa.length !== 7) return setErro('Informe a placa com 7 caracteres (ex.: ABC1D23).')
    const lugares = Number(v.lugares)
    if (!Number.isInteger(lugares) || lugares < 1 || lugares > 8) return setErro('Informe de 1 a 8 lugares.')

    setCarregando(true)
    try {
      await cadastrar({
        ...f,
        nome: f.nome.trim(),
        email: f.email.trim(),
        tipo: 'motorista',
        veiculo: { modelo: v.modelo.trim(), cor: v.cor.trim() || undefined, placa, lugares },
      })
      navigate('/inicio', { replace: true })
    } catch (err) {
      setErro(mensagemErro(err, 'Não foi possível concluir o cadastro.'))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <Page title="Seja um motorista" subtitle="Cadastre seus dados e seu veículo." back>
      <form onSubmit={enviar} className="space-y-4">
        <Passo n="1">Informações pessoais</Passo>
        <Field label="Nome completo" required placeholder="Nome como consta no documento" value={f.nome} onChange={(e) => setP('nome', e.target.value)} />
        <Field label="CPF" required inputMode="numeric" placeholder="000.000.000-00" value={f.cpf} onChange={(e) => setP('cpf', maskCpf(e.target.value))} />
        <Field label="E-mail" required type="email" placeholder="seuemail@exemplo.com" value={f.email} onChange={(e) => setP('email', e.target.value)} />
        <Field label="Telefone" required type="tel" placeholder="(00) 00000-0000" value={f.telefone} onChange={(e) => setP('telefone', maskTelefone(e.target.value))} />
        <Field label="Senha" required type="password" autoComplete="new-password" placeholder="Crie uma senha segura" value={f.senha} onChange={(e) => setP('senha', e.target.value)} />

        <Passo n="2">Informações do veículo</Passo>
        <Field label="Marca e modelo" required placeholder="Ex.: Fiat Argo" value={v.modelo} onChange={(e) => setVeic('modelo', e.target.value)} />
        <Field label="Cor" placeholder="Ex.: Prata" value={v.cor} onChange={(e) => setVeic('cor', e.target.value)} />
        <Field label="Placa" required maxLength={8} placeholder="ABC1D23" value={v.placa} onChange={(e) => setVeic('placa', e.target.value.toUpperCase())} />
        <Field label="Lugares para passageiros" required type="number" inputMode="numeric" min={1} max={8} value={v.lugares} onChange={(e) => setVeic('lugares', e.target.value)} />

        <ErroMsg>{erro}</ErroMsg>
        <Button type="submit" loading={carregando}>Concluir cadastro</Button>
      </form>
    </Page>
  )
}
