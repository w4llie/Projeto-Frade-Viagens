import type { ReactNode } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Brand } from './Brand'
import { BottomNav } from './BottomNav'
import { BarraTricolor } from './ui'

/** Moldura do app: coluna de celular centralizada no desktop, tela cheia no celular. */
export function Frame() {
  return (
    <div className="min-h-dvh bg-gradient-to-b from-navy to-[#0E4A8F] md:py-6">
      <div className="mx-auto flex min-h-dvh max-w-[430px] flex-col bg-paper md:min-h-[calc(100dvh-3rem)] md:overflow-clip md:rounded-[32px] md:shadow-2xl">
        <Outlet />
      </div>
    </div>
  )
}

/** Estrutura padrão de tela interna: logo, título, conteúdo e (opcional) menu inferior. */
export function Page({
  title,
  subtitle,
  nav = false,
  back,
  children,
}: {
  title: string
  subtitle?: string
  nav?: boolean
  back?: boolean
  children: ReactNode
}) {
  const navigate = useNavigate()
  return (
    <>
      <main className="flex-1 px-6 pb-8 pt-7">
        <div className="flex items-center justify-between">
          <Brand />
          {back && (
            <button onClick={() => navigate(-1)} className="text-sm font-bold text-brand">
              Voltar
            </button>
          )}
        </div>
        <h1 className="mt-4 text-[26px] font-extrabold leading-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-[13px] text-muted">{subtitle}</p>}
        <div className="mt-5">{children}</div>
      </main>
      {nav ? <BottomNav /> : <BarraTricolor />}
    </>
  )
}
