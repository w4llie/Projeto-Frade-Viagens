import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { api, mensagemErro } from '../lib/api'
import { Page } from '../components/Layout'
import { Card, Carregando, ErroMsg, LinkButton, PagamentoAviso, StatusChip } from '../components/ui'
import { brlCurto, dataCurta } from '../lib/utils'
import type { Solicitacao } from '../lib/types'
import Solicitacoes from './Solicitacoes'

/** Aba "Viagens": o passageiro vê as solicitações dele; o motorista vê as recebidas. */
export default function Viagens() {
  const { user } = useAuth()
  if (user?.tipo === 'motorista') return <Solicitacoes />
  return <MinhasSolicitacoes />
}

function MinhasSolicitacoes() {
  const [itens, setItens] = useState<Solicitacao[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    api.minhasSolicitacoes().then(setItens).catch((e) => {
      setErro(mensagemErro(e, 'Não foi possível carregar suas solicitações.'))
      setItens([])
    })
  }, [])

  return (
    <Page title="Minhas solicitações" subtitle="Acompanhe suas caronas." nav>
      <ErroMsg>{erro}</ErroMsg>
      {itens === null ? (
        <Carregando />
      ) : itens.length === 0 ? (
        <div className="space-y-4 rounded-2xl border border-dashed border-line p-6 text-center">
          <p className="text-sm text-muted">Você ainda não solicitou nenhuma carona.</p>
          <LinkButton to="/buscar" className="!h-11">Buscar uma carona</LinkButton>
        </div>
      ) : (
        <div className="space-y-3">
          {itens.map((s) => (
            <Card key={s.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[16px] font-extrabold">{s.viagem.origem} → {s.viagem.destino}</p>
                <StatusChip status={s.status} />
              </div>
              <p className="mt-1 text-[13px] text-muted">{dataCurta(s.viagem.data)} • {s.viagem.horario} • {brlCurto(s.viagem.preco)} / pessoa</p>
              <p className="mt-1 text-[13px] font-semibold">{s.viagem.motorista.nome} <span className="font-normal text-muted">• {s.viagem.motorista.veiculo}</span></p>
              {s.status === 'aceita' && (
                <div className="mt-3 rounded-xl bg-[#E6F5E5] px-3 py-2 text-[12.5px] font-semibold text-[#1E7A1B]">
                  Vaga confirmada! Combine o ponto de encontro e pague pessoalmente ao motorista.
                </div>
              )}
              <Link to={`/viagem/${s.viagem.id}`} className="mt-3 inline-block text-[13px] font-bold text-brand">Ver viagem</Link>
            </Card>
          ))}
        </div>
      )}
      <div className="mt-6"><PagamentoAviso compacto /></div>
    </Page>
  )
}
