import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, tokenStorage } from '../lib/api'
import type { CadastroPayload, Usuario } from '../lib/types'

interface AuthCtx {
  user: Usuario | null
  loading: boolean
  login: (email: string, senha: string) => Promise<void>
  cadastrar: (dados: CadastroPayload) => Promise<void>
  logout: () => void
}

const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!tokenStorage.get()) {
      setLoading(false)
      return
    }
    api
      .eu()
      .then(setUser)
      .catch(() => tokenStorage.clear())
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email: string, senha: string) => {
    const token = await api.login(email, senha)
    tokenStorage.set(token)
    setUser(await api.eu())
  }, [])

  const cadastrar = useCallback(
    async (dados: CadastroPayload) => {
      await api.cadastrar(dados)
      await login(dados.email, dados.senha)
    },
    [login],
  )

  const logout = useCallback(() => {
    tokenStorage.clear()
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, login, cadastrar, logout }), [user, loading, login, cadastrar, logout])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return c
}
