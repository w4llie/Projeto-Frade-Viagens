import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, mensagemErro } from '../lib/api'
import { Page } from '../components/Layout'
import { Avatar, Button, Card, Carregando, ErroMsg, Estrelas, Hero, LinkButton, Notice, PagamentoAviso, SectionLabel } from '../components/ui'
import { brl, dataCurta } from '../lib/utils'
import type { Viagem } from '../lib/types'
import { useAuth } from '../auth/AuthContext'

export default function DetalheViagem() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [v, setV] = useState<Viagem | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [enviada, setEnviada] = useState(false)

  useEffect(() => {
    api.obterViagem(Number(id)).then(setV).catch((e) => setErro(mensagemErro(e, 'Viagem não encontrada.')))
  }, [id])

  async function solicitar() {
    if (!v) return
    setErro(null)
    setEnviando(true)
    try {
      await api.solicitarVaga(v.id, 1)
      setEnviada(true)
    } catch (e) {
      setErro(mensagemErro(e, 'Não foi possível solicitar a vaga.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Page title="Confirme sua carona" subtitle="Revise os detalhes antes de solicitar." back>
      {!v ? (
        erro ? <ErroMsg>{erro}</ErroMsg> : <Carregando />
      ) : (
        <>
          <Hero className="p-5 pb-9">
            <p className="text-[10.5px] font-bold tracking-widest text-white/85">SEU TRAJETO</p>
            <div className="mt-3 flex gap-3">
              <div className="flex flex-col items-center pt-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sun" />
                <span className="my-1 h-9 border-l-2 border-dashed border-white/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-brand" />
              </div>
              <div className="flex-1">
                <p className="text-[28px] font-extrabold leading-none">{v.origem}</p>
                <p className="mb-3 mt-1 text-[11px] text-white/80">Origem</p>
                <p className="text-[28px] font-extrabold leading-none">{v.destino}</p>
                <p className="mt-1 text-[11px] text-white/80">Destino</p>
              </div>
            </div>
          </Hero>

          <Card className="mt-4 flex items-center gap-3 p-4">
            <Avatar nome={v.motorista.nome} size={54} />
            <div>
              <p className="text-[17px] font-extrabold">{v.motorista.nome}</p>
              <p className="text-[13px] text-muted">{v.motorista.veiculo}</p>
              <p className="text-xs font-extrabold text-brand"><Estrelas nota={v.motorista.avaliacao} /> • Motorista</p>
            </div>
          </Card>

          <SectionLabel>Resumo da viagem</SectionLabel>
          <dl className="divide-y divide-line text-sm">
            {[
              ['Data e horário', `${dataCurta(v.data)} • ${v.horario}`],
              ['Vagas restantes', v.vagas === 1 ? '1 passageiro' : `${v.vagas} passageiros`],
              ['Preço por pessoa', brl(v.preco)],
            ].map(([k, val]) => (
              <div key={k} className="flex items-center justify-between py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="font-extrabold">{val}</dd>
              </div>
            ))}
          </dl>

          <Notice className="mt-3 flex items-center justify-between !py-3.5">
            <span className="text-[13px] font-bold text-muted">Total estimado</span>
            <span className="text-[23px] font-extrabold">{brl(v.preco)}</span>
          </Notice>

          <div className="mt-4"><PagamentoAviso /></div>

          <div className="mt-5 space-y-3">
            <ErroMsg>{erro}</ErroMsg>
            {enviada ? (
              <>
                <Notice className="text-center">
                  <p className="text-[15px] font-extrabold">Solicitação enviada!</p>
                  <p className="mt-0.5 text-[12.5px] text-muted">Avisaremos quando o motorista responder. Acompanhe em Viagens.</p>
                </Notice>
                <LinkButton to="/viagens">Ver minhas solicitações</LinkButton>
              </>
            ) : user?.tipo === 'motorista' ? (
              <p className="text-center text-[12.5px] text-muted">Entre como passageiro para solicitar vagas.</p>
            ) : (
              <Button loading={enviando} disabled={v.vagas === 0} onClick={solicitar}>
                {v.vagas === 0 ? 'Viagem lotada' : 'Solicitar vaga'}
              </Button>
            )}
            {!enviada && <Button variant="outline" className="!h-11" onClick={() => navigate(-1)}>Voltar</Button>}
          </div>
        </>
      )}
    </Page>
  )
}
