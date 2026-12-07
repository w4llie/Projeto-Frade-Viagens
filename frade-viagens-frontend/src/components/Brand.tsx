export function LogoMark({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
      <defs>
        <clipPath id="logoMarkClip"><rect width="56" height="56" rx="14" /></clipPath>
      </defs>
      <rect width="56" height="56" rx="14" fill="#F8F6F0" stroke="#E8E4D8" strokeWidth="2" />
      <g clipPath="url(#logoMarkClip)">
        <path d="M6 40 L18 20 L26 12 L32 18 L42 26 L50 40 Z" fill="#082F63" />
        <path d="M0 42 C16 34 32 44 56 36 L56 56 L0 56 Z" fill="#35A832" />
        <path d="M0 38 C16 30 32 40 56 32" stroke="#FF6500" strokeWidth="4" fill="none" />
        <path d="M0 46 C16 40 32 48 56 42" stroke="#FFBE0B" strokeWidth="3" fill="none" />
      </g>
    </svg>
  )
}

export function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      <div className="text-[15px] font-extrabold leading-[1.05]">
        <div className="text-navy">Frade</div>
        <div className="text-brand">Viagens</div>
      </div>
    </div>
  )
}
