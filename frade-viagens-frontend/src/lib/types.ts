export type Perfil = 'passageiro' | 'motorista'
export type StatusSolicitacao = 'pendente' | 'aceita' | 'recusada'

export interface Veiculo {
  modelo: string // ex.: "Fiat Argo"
  cor?: string // ex.: "Prata"
  placa: string
  lugares: number
}

export interface Usuario {
  id: number
  nome: string
  email: string
  telefone: string
  cpf: string
  tipo: Perfil
  veiculo?: Veiculo | null
}

export interface MotoristaResumo {
  id: number
  nome: string
  avaliacao?: number | null // 0 a 5; vem vazio enquanto o motorista não tem avaliações
  veiculo: string // texto pronto, ex.: "Fiat Argo • Prata"
}

export interface Viagem {
  id: number
  origem: string
  destino: string
  data: string // AAAA-MM-DD
  horario: string // HH:MM
  preco: number
  vagas: number
  motorista: MotoristaResumo
}

export interface Solicitacao {
  id: number
  status: StatusSolicitacao
  vagas: number
  viagem: Viagem
  passageiro: { id: number; nome: string; idade?: number | null }
}

export interface CadastroPayload {
  nome: string
  cpf: string
  email: string
  telefone: string
  senha: string
  tipo: Perfil
  veiculo?: Veiculo
}

export interface NovaViagem {
  origem: string
  destino: string
  data: string
  horario: string
  preco: number
  vagas: number
}
