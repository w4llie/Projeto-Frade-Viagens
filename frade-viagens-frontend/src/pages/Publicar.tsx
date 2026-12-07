import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { api, mensagemErro } from '../lib/api'
import { Page } from '../components/Layout'
import { Button, ErroMsg, Field, Notice } from '../components/ui'
import { dataParaISO, horaValida, maskData, maskHora, parsePreco } from '../lib/utils'

export default function Publicar() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ origem: '', destino: '', data: '', horario: '', preco: '', vagas: '' })
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(false)
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }))

  if (user && user.tipo !== 'motorista') {
    return (
      <Page title="Publique sua viagem" nav>
        <Notice>
          <p className="text-sm font-bold">Só motoristas podem publicar viagens.</p>
          <p className="mt-1 text-[12.5px] text-muted">Crie uma conta de motorista para oferecer suas vagas.</p>
        </Notice>
      </Page>
    )
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    const data = dataParaISO(f.data)
    if (!data) return setErro('Informe uma data válida no formato DD/MM/AAAA.')
    if (!horaValida(f.horario)) return setErro('Informe o horário no formato HH:MM (ex.: 07:30).')
    const preco = parsePreco(f.preco)
    if (!(preco > 0)) return setErro('Informe um preço por passageiro maior que zero.')
    const vagas = Number(f.vagas)
    if (!Number.isInteger(vagas) || vagas < 1) return setErro('Informe a quantidade de vagas.')
    if (user?.veiculo && vagas > user.veiculo.lugares) return setErro(`Seu veículo tem ${user.veiculo.lugares} lugares.`)

    setCarregando(true)
    try {
      await api.publicarViagem({ origem: f.origem.trim(), destino: f.destino.trim(), data, horario: f.horario, preco, vagas })
      navigate('/solicitacoes', { replace: true })
    } catch (err) {
      setErro(mensagemErro(err, 'Não foi possível publicar a viagem.'))
    } finally {
      setCarregando(false)
    }
  }

  return (
    <Page title="Publique sua viagem" subtitle="Compartilhe o trajeto e ofereça suas vagas." back>
      <form onSubmit={enviar} className="space-y-4">
        <Notice>
          <p className="text-[13px] font-extrabold text-brand">Dica</p>
          <p className="text-[12.5px] text-muted">Informe os detalhes para os passageiros.</p>
          <p className="mt-2 text-[12.5px] font-bold text-navy">O pagamento é feito somente pessoalmente, direto a você.</p>
        </Notice>
        <Field label="Origem" required placeholder="Cidade de partida" value={f.origem} onChange={(e) => set('origem', e.target.value)} />
        <Field label="Destino" required placeholder="Para onde você vai?" value={f.destino} onChange={(e) => set('destino', e.target.value)} />
        <Field label="Data da viagem" required inputMode="numeric" placeholder="DD/MM/AAAA" value={f.data} onChange={(e) => set('data', maskData(e.target.value))} />
        <Field label="Horário de saída" required inputMode="numeric" placeholder="00:00" value={f.horario} onChange={(e) => set('horario', maskHora(e.target.value))} />
        <Field label="Preço por passageiro" required inputMode="decimal" placeholder="R$ 0,00" value={f.preco} onChange={(e) => set('preco', e.target.value)} />
        <Field label="Vagas disponíveis" required type="number" inputMode="numeric" min={1} placeholder="Quantidade de passageiros" value={f.vagas} onChange={(e) => set('vagas', e.target.value)} />
        <ErroMsg>{erro}</ErroMsg>
        <Button type="submit" loading={carregando}>Publicar viagem</Button>
      </form>
    </Page>
  )
}
