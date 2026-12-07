import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Carregando } from './ui'

export function PrivateRoute() {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <Carregando />
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname }} />
  return <Outlet />
}
