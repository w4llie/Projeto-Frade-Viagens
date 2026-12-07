import { useEffect, useMemo, useState } from 'react'
import { api, mensagemErro } from '../lib/api'
import { Icon } from '../components/Icon'
import { Page } from '../components/Layout'
import { Avatar, Card, Carregando, ErroMsg, LinkButton, Notice, StatusChip } from '../components/ui'
import { dataCurta } from '../lib/utils'
import type { Solicitacao, Viagem } from '../lib/types'

/** Motorista: aceitar ou recusar as solicitações recebidas, agrupadas por viagem. */
export default function Solicitacoes() {
  const [itens, setItens] = useState<Solicitacao[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState<number | null>(null)

  useEffect(() => {
    api.solicitacoesRecebidas().then(setItens).catch((e) => {
      setErro(mensagemErro(e, 'Não foi possível carregar as solicitações.'))
      setItens([])
    })
  }, [])

  const grupos = useMemo(() => {
    const m = new Map<number, { viagem: Viagem; itens: Solicitacao[] }>()
    for (const s of itens ?? []) {
      const g = m.get(s.viagem.id) ?? { viagem: s.viagem, itens: [] }
      g.itens.push(s)
      m.set(s.viagem.id, g)
    }
    return Array.from(m.values())
  }, [itens])

  async function responder(s: Solicitacao, status: 'aceita' | 'recusada') {
    setErro(null)
    setOcupado(s.id)
    try {
      const nova = await api.responderSolicitacao(s.id, status)
      setItens((lista) => (lista ?? []).map((x) => (x.id === s.id ? { ...x, status: nova.status ?? status } : x)))
    } catch (e) {
      setErro(mensagemErro(e, 'Não foi possível responder à solicitação.'))
    } finally {
      setOcupado(null)
    }
  }

  const pendentes = (itens ?? []).filter((s) => s.status === 'pendente').length

  return (
    <Page
      title="Novas solicitações"
      subtitle={pendentes > 0 ? 'Você tem passageiros interessados.' : 'Acompanhe as respostas dos seus passageiros.'}
      nav
    >
      <ErroMsg>{erro}</ErroMsg>
      {itens === null ? (
        <Carregando />
      ) : grupos.length === 0 ? (
        <div className="space-y-4 rounded-2xl border border-dashed border-line p-6 text-center">
          <p className="text-sm text-muted">Nenhuma solicitação por enquanto.</p>
          <LinkButton to="/publicar" className="!h-11">Cadastrar nova viagem</LinkButton>
        </div>
      ) : (
        <div className="space-y-6">
          {grupos.map(({ viagem, itens: lista }) => (
            <section key={viagem.id}>
              <Notice className="flex items-center justify-between !py-3.5">
                <div>
                  <p className="text-[11px] font-semibold text-muted">Sua viagem • {dataCurta(viagem.data)}</p>
                  <p className="text-[17px] font-extrabold">{viagem.origem} → {viagem.destino}</p>
                </div>
                <span className="text-base font-extrabold text-brand">{viagem.horario}</span>
              </Notice>

              <div className="mt-3 space-y-3">
                {lista.map((s) => (
                  <Card key={s.id} className="p-4">
                    <div className="flex items-center gap-3">
                      <Avatar nome={s.passageiro.nome} size={54} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[17px] font-extrabold">{s.passageiro.nome}</p>
                        <p className="text-xs text-muted">{s.passageiro.idade ? `${s.passageiro.idade} anos • ` : ''}Passageiro • {s.vagas === 1 ? '1 vaga' : `${s.vagas} vagas`}</p>
                      </div>
                      {s.status !== 'pendente' && <StatusChip status={s.status} />}
                    </div>
                    {s.status === 'pendente' && (
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <button disabled={ocupado === s.id} onClick={() => responder(s, 'aceita')}
                          className="flex h-11 items-center justify-center gap-1.5 rounded-[14px] bg-leaf text-sm font-extrabold text-white disabled:opacity-60">
                          <Icon name="check" className="h-[18px] w-[18px]" /> Aceitar
                        </button>
                        <button disabled={ocupado === s.id} onClick={() => responder(s, 'recusada')}
                          className="flex h-11 items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-[#D64545] bg-white text-sm font-extrabold text-[#D64545] disabled:opacity-60">
                          <Icon name="x" className="h-[18px] w-[18px]" /> Recusar
                        </button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </section>
          ))}
          <p className="text-center text-[11.5px] text-[#6B7585]">Você poderá revisar as respostas depois. O pagamento é feito pessoalmente com cada passageiro.</p>
        </div>
      )}
    </Page>
  )
}
