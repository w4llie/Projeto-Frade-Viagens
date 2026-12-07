import axios from 'axios'
import type {
  CadastroPayload,
  NovaViagem,
  Solicitacao,
  StatusSolicitacao,
  Usuario,
  Viagem,
} from './types'

/**
 * TODA a comunicação com o back-end (FastAPI) fica neste arquivo.
 * Se algum caminho ou nome de campo do seu back-end for diferente,
 * ajuste só aqui (e em lib/types.ts).
 */
const TOKEN_KEY = 'frade_token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000',
})

http.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export function mensagemErro(e: unknown, padrao = 'Algo deu errado. Tente novamente.'): string {
  if (axios.isAxiosError(e)) {
    if (!e.response) return 'Sem conexão com o servidor. Verifique sua internet.'
    const d = e.response.data?.detail
    if (typeof d === 'string') return d
    if (Array.isArray(d) && d[0]?.msg) return String(d[0].msg)
  }
  return padrao
}

export const api = {
  // ---- autenticação ----
  async login(email: string, senha: string): Promise<string> {
    const { data } = await http.post<{ access_token: string }>('/auth/login', { email, senha })
    return data.access_token
  },
  async cadastrar(payload: CadastroPayload): Promise<void> {
    await http.post('/auth/register', payload)
  },
  async eu(): Promise<Usuario> {
    const { data } = await http.get<Usuario>('/users/me')
    return data
  },

  // ---- viagens ----
  async listarViagens(filtros: { origem?: string; destino?: string; data?: string }): Promise<Viagem[]> {
    const params: Record<string, string> = {}
    if (filtros.origem) params.origem = filtros.origem
    if (filtros.destino) params.destino = filtros.destino
    if (filtros.data) params.data = filtros.data
    const { data } = await http.get<Viagem[]>('/trips', { params })
    return data
  },
  async obterViagem(id: number): Promise<Viagem> {
    const { data } = await http.get<Viagem>(`/trips/${id}`)
    return data
  },
  async publicarViagem(v: NovaViagem): Promise<Viagem> {
    const { data } = await http.post<Viagem>('/trips', v)
    return data
  },

  // ---- solicitações ----
  async solicitarVaga(viagemId: number, vagas = 1): Promise<Solicitacao> {
    const { data } = await http.post<Solicitacao>(`/trips/${viagemId}/requests`, { vagas })
    return data
  },
  /** Passageiro: as solicitações que ele fez */
  async minhasSolicitacoes(): Promise<Solicitacao[]> {
    const { data } = await http.get<Solicitacao[]>('/me/requests')
    return data
  },
  /** Motorista: solicitações recebidas nas viagens dele */
  async solicitacoesRecebidas(): Promise<Solicitacao[]> {
    const { data } = await http.get<Solicitacao[]>('/requests/received')
    return data
  },
  async responderSolicitacao(id: number, status: Exclude<StatusSolicitacao, 'pendente'>): Promise<Solicitacao> {
    const { data } = await http.patch<Solicitacao>(`/requests/${id}`, { status })
    return data
  },
}
