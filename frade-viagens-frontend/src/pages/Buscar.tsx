import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api, mensagemErro } from '../lib/api'
import { Page } from '../components/Layout'
import { Avatar, Button, Card, Carregando, ErroMsg, Estrelas, Hero, PagamentoAviso } from '../components/ui'
import { brlCurto, dataCurta, dataParaISO, maskData } from '../lib/utils'
import type { Viagem } from '../lib/types'

const campo =
  'h-10 w-full rounded-xl border border-white/25 bg-white/10 px-3 text-sm font-semibold text-white outline-none placeholder:text-white/60 focus:border-sun'

export default function Buscar() {
  const [origem, setOrigem] = useState('')
  const [destino, setDestino] = useState('')
  const [data, setData] = useState('')
  const [viagens, setViagens] = useState<Viagem[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)

  const buscar = useCallback(async () => {
    setErro(null)
    setViagens(null)
    const iso = data ? dataParaISO(data) : null
    if (data && !iso) {
      setErro('Informe a data no formato DD/MM/AAAA.')
      setViagens([])
      return
    }
    try {
      setViagens(await api.listarViagens({ origem: origem.trim(), destino: destino.trim(), data: iso ?? undefined }))
    } catch (e) {
      setErro(mensagemErro(e, 'Não foi possível carregar as viagens.'))
      setViagens([])
    }
  }, [origem, destino, data])

  useEffect(() => {
    void buscar()
    // carrega a lista completa só na primeira vez; depois, pelo botão Buscar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function enviar(e: FormEvent) {
    e.preventDefault()
    void buscar()
  }

  return (
    <Page title="Encontre sua carona" subtitle="Escolha uma viagem que combine com você." nav>
      <form onSubmit={enviar}>
        <Hero className="p-5 pb-8">
          <p className="mb-3 text-[10.5px] font-bold tracking-widest text-white/80">DE ONDE PARA ONDE?</p>
          <div className="space-y-2">
            <input className={campo} placeholder="Origem" value={origem} onChange={(e) => setOrigem(e.target.value)} aria-label="Origem" />
            <input className={campo} placeholder="Destino" value={destino} onChange={(e) => setDestino(e.target.value)} aria-label="Destino" />
            <input className={campo} placeholder="Data (DD/MM/AAAA)" inputMode="numeric" value={data} onChange={(e) => setData(maskData(e.target.value))} aria-label="Data da viagem" />
          </div>
          <button type="submit" className="mt-3 h-10 w-full rounded-xl bg-brand text-sm font-extrabold text-white">Buscar viagens</button>
        </Hero>
      </form>

      <div className="mt-4"><PagamentoAviso compacto /></div>
      <ErroMsg>{erro}</ErroMsg>

      {viagens === null ? (
        <Carregando />
      ) : (
        <>
          <div className="mb-3 mt-5 flex items-baseline justify-between">
            <h2 className="text-base font-extrabold">
              {viagens.length === 1 ? '1 viagem encontrada' : `${viagens.length} viagens encontradas`}
            </h2>
          </div>
          {viagens.length === 0 && !erro && (
            <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">
              Nenhuma viagem por aqui ainda. Tente outra data ou cidade.
            </p>
          )}
          <div className="space-y-3">
            {viagens.map((v) => (
              <Card key={v.id} className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar nome={v.motorista.nome} size={54} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-extrabold">{v.motorista.nome}</p>
                    <p className="text-xs font-bold text-muted"><Estrelas nota={v.motorista.avaliacao} /> • {v.horario}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[22px] font-extrabold leading-none">{brlCurto(v.preco)}</p>
                    <p className="text-[11px] text-[#6B7585]">/ pessoa</p>
                  </div>
                </div>
                <p className="mt-3 text-[13px] font-semibold">{v.origem} → {v.destino} • {dataCurta(v.data)}</p>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="text-muted">{v.motorista.veiculo}</span>
                  <span className={`font-extrabold ${v.vagas > 0 ? 'text-leaf' : 'text-[#B3261E]'}`}>
                    {v.vagas === 0 ? 'Lotada' : v.vagas === 1 ? '1 vaga' : `${v.vagas} vagas`}
                  </span>
                </div>
                <Link to={`/viagem/${v.id}`} className="mt-3 flex h-9 items-center justify-center rounded-full bg-navy text-[13px] font-bold text-white">
                  Ver viagem
                </Link>
              </Card>
            ))}
          </div>
          <Button variant="outline" className="mt-5 !h-11" onClick={() => void buscar()}>Atualizar lista</Button>
        </>
      )}
    </Page>
  )
}
