import type { ReactNode } from 'react'

export type IconName =
  | 'home' | 'search' | 'heart' | 'user' | 'mail' | 'phone' | 'id' | 'plus'
  | 'chev' | 'check' | 'x' | 'lock' | 'eye' | 'eyeoff' | 'cash' | 'pin' | 'car'

const paths: Record<IconName, ReactNode> = {
  home: <path d="M-9 1 L0 -8 L9 1 M-6 -2 V8 H6 V-2" />,
  search: (<><circle cx="-1.5" cy="-1.5" r="6" /><path d="M3 3 L8 8" /></>),
  heart: <path d="M0 7 C-9 0 -8 -7 -3.5 -7 C-1.5 -7 0 -5.5 0 -4.5 C0 -5.5 1.5 -7 3.5 -7 C8 -7 9 0 0 7 Z" />,
  user: (<><circle cx="0" cy="-3.5" r="4.2" /><path d="M-8 8 C-8 2 8 2 8 8" /></>),
  mail: (<><rect x="-8" y="-5.5" width="16" height="11" rx="2.5" /><path d="M-7 -4 L0 1.5 L7 -4" /></>),
  phone: (<><rect x="-4.5" y="-8" width="9" height="16" rx="2.5" /><path d="M-1.5 5 H1.5" /></>),
  id: (<><rect x="-9" y="-6" width="18" height="12" rx="2.5" /><circle cx="-3.5" cy="-1.5" r="2" /><path d="M-6.5 4 C-6 1.5 -1 1.5 -0.5 4 M2.5 -2 H6 M2.5 2 H6" /></>),
  plus: <path d="M0 -8 V8 M-8 0 H8" />,
  chev: <path d="M-3 -6 L3 0 L-3 6" />,
  check: <path d="M-6 0 L-2 4.5 L6 -5" />,
  x: <path d="M-5 -5 L5 5 M5 -5 L-5 5" />,
  lock: (<><rect x="-6" y="-1" width="12" height="9" rx="2.5" /><path d="M-4 -1 V-3 a4 4 0 0 1 8 0 V-1" /></>),
  eye: (<><path d="M-9 0 C-5 -6 5 -6 9 0 C5 6 -5 6 -9 0 Z" /><circle cx="0" cy="0" r="2.5" /></>),
  eyeoff: (<><path d="M-9 0 C-5 -6 5 -6 9 0 C5 6 -5 6 -9 0 Z" /><circle cx="0" cy="0" r="2.5" /><path d="M-7 7 L7 -7" /></>),
  cash: (<><rect x="-9" y="-5.5" width="18" height="11" rx="2.5" /><circle cx="0" cy="0" r="2.5" /><path d="M-6 -2 V2 M6 -2 V2" /></>),
  pin: (<><path d="M0 9 C-6 3 -7 -1 -7 -3 a7 7 0 0 1 14 0 c0 2 -1 6 -7 12 Z" /><circle cx="0" cy="-3" r="2.5" /></>),
  car: (<><path d="M-8 3 L-6 -3 C-5.5 -4.5 -4.5 -5 -3 -5 H3 C4.5 -5 5.5 -4.5 6 -3 L8 3 V6 H-8 Z" /><circle cx="-4.5" cy="6" r="1.5" /><circle cx="4.5" cy="6" r="1.5" /></>),
}

export function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="-12 -12 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}
