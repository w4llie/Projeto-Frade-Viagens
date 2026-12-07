import { NavLink } from 'react-router-dom'
import { Icon, type IconName } from './Icon'

const items: { to: string; label: string; icon: IconName }[] = [
  { to: '/inicio', label: 'Início', icon: 'home' },
  { to: '/buscar', label: 'Buscar', icon: 'search' },
  { to: '/viagens', label: 'Viagens', icon: 'heart' },
  { to: '/perfil', label: 'Perfil', icon: 'user' },
]

export function BottomNav() {
  return (
    <nav className="sticky bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-4">
        {items.map((i) => (
          <li key={i.to}>
            <NavLink
              to={i.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-3 text-[11px] font-bold ${isActive ? 'text-brand' : 'text-[#8A93A3]'}`
              }
            >
              <Icon name={i.icon} className="h-[22px] w-[22px]" />
              {i.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
