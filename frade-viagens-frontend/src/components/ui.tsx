import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { Icon, type IconName } from './Icon'
import { iniciais } from '../lib/utils'

/* ---------- Campos ---------- */
type FieldProps = { label: string; icon?: IconName; right?: ReactNode } & InputHTMLAttributes<HTMLInputElement>

export function Field({ label, icon, right, ...props }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11.5px] font-extrabold uppercase tracking-wide text-navy">{label}</span>
      <span className="flex h-12 items-center gap-3 rounded-2xl border border-[#C9CDD4] bg-[#FBFAF7] px-4 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
        {icon && <Icon name={icon} className="h-[18px] w-[18px] shrink-0 text-navy" />}
        <input {...props} className="min-w-0 flex-1 bg-transparent text-sm text-navy outline-none placeholder:text-[#8A909B]" />
        {right}
      </span>
    </label>
  )
}

/* ---------- Botões ---------- */
type Variant = 'primary' | 'outline' | 'green' | 'danger' | 'white'

const variants: Record<Variant, string> = {
  primary: 'bg-navy text-white hover:bg-[#0A3A78]',
  outline: 'border-[1.5px] border-navy bg-paper text-navy hover:bg-white',
  green: 'bg-leaf text-white hover:brightness-95',
  danger: 'border-[1.5px] border-[#D64545] bg-white text-[#D64545] hover:bg-[#FFF5F5]',
  white: 'bg-white text-navy',
}
const base =
  'flex h-[52px] w-full items-center justify-center gap-2 rounded-[18px] text-[15px] font-bold transition disabled:opacity-60'

export function Button({
  variant = 'primary',
  loading,
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button {...props} disabled={props.disabled || loading} className={`${base} ${variants[variant]} ${className}`}>
      {loading ? 'Aguarde…' : children}
    </button>
  )
}

export function LinkButton({
  variant = 'primary',
  className = '',
  children,
  ...props
}: LinkProps & { variant?: Variant }) {
  return (
    <Link {...props} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  )
}

/* ---------- Superfícies ---------- */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[18px] border border-line bg-white ${className}`}>{children}</div>
}

export function Notice({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-tintline bg-tint p-4 ${className}`}>{children}</div>
}

export function Hero({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy to-[#0E4A8F] text-white ${className}`}>
      <div className="absolute -right-3 -top-10 h-24 w-24 rounded-full bg-sun" />
      <svg className="absolute inset-x-0 bottom-0 h-4 w-full" viewBox="0 0 342 16" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 4 C100 -10 220 14 342 -4 L342 16 L0 16 Z" fill="#35A832" />
        <path d="M0 4 C100 -10 220 14 342 -4" stroke="#FF6500" strokeWidth="3" fill="none" />
      </svg>
      <div className="relative">{children}</div>
    </div>
  )
}

export function Avatar({ nome, size = 54 }: { nome: string; size?: number }) {
  return (
    <div
      className="grid shrink-0 place-items-center rounded-full border-2 border-white bg-[#FFE9A8] font-extrabold text-navy"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {iniciais(nome)}
    </div>
  )
}

export function IconBubble({ name, size = 34 }: { name: IconName; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full bg-tint text-brand" style={{ width: size, height: size }}>
      <Icon name={name} className="h-[18px] w-[18px]" />
    </span>
  )
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 mt-7 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#6B7585]">{children}</h2>
}

export function ErroMsg({ children }: { children?: string | null }) {
  if (!children) return null
  return (
    <p role="alert" className="rounded-xl border border-[#F2B8B8] bg-[#FFF5F5] px-3 py-2 text-[13px] font-medium text-[#B3261E]">
      {children}
    </p>
  )
}

export function Estrelas({ nota }: { nota?: number | null }) {
  if (nota == null) return <span className="text-sun">Novo</span>
  return (
    <span>
      <span className="text-sun">★</span> {nota.toFixed(1).replace('.', ',')}
    </span>
  )
}

/* ---------- Regra do negócio: pagamento só pessoalmente ---------- */
export function PagamentoAviso({ compacto = false }: { compacto?: boolean }) {
  if (compacto) {
    return (
      <p className="flex items-center gap-2 text-[12.5px] font-semibold text-navy">
        <Icon name="cash" className="h-4 w-4 shrink-0 text-brand" />
        Pagamento somente pessoalmente, direto ao motorista.
      </p>
    )
  }
  return (
    <Notice className="flex gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white">
        <Icon name="cash" className="h-5 w-5" />
      </span>
      <div>
        <p className="text-[14px] font-extrabold text-navy">Pagamento somente pessoalmente</p>
        <p className="mt-0.5 text-[12.5px] leading-snug text-muted">
          O valor é pago direto ao motorista, no dia da viagem. O app não processa pagamentos.
        </p>
      </div>
    </Notice>
  )
}

export function Tagline() {
  return (
    <p className="flex items-center justify-center gap-2 text-[12px] text-navy">
      <Icon name="pin" className="h-4 w-4 text-brand" />
      Mais economia. Menos carros. Novas conexões.
    </p>
  )
}

export function BarraTricolor() {
  return (
    <div className="mt-auto flex h-1.5 w-full shrink-0" aria-hidden="true">
      <span className="flex-1 bg-brand" />
      <span className="flex-1 bg-sun" />
      <span className="flex-1 bg-leaf" />
    </div>
  )
}

export function StatusChip({ status }: { status: 'pendente' | 'aceita' | 'recusada' }) {
  const map = {
    pendente: ['Aguardando', 'bg-tint text-[#8A5A00] border-tintline'],
    aceita: ['Aceita', 'bg-[#E6F5E5] text-[#1E7A1B] border-[#BFE3BD]'],
    recusada: ['Recusada', 'bg-[#FDECEC] text-[#B3261E] border-[#F2B8B8]'],
  } as const
  const [txt, cls] = map[status]
  return <span className={`rounded-full border px-2.5 py-0.5 text-[11.5px] font-bold ${cls}`}>{txt}</span>
}

export function Carregando({ texto = 'Carregando…' }: { texto?: string }) {
  return <p className="py-10 text-center text-sm text-muted">{texto}</p>
}
