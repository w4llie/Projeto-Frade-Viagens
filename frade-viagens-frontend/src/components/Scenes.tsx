// Ilustrações do topo das telas Início e Login (exportadas do design do Figma).
const FONT = { fontFamily: 'Inter, Arial, sans-serif' }

export function WelcomeScene() {
  return (
    <svg viewBox="0 0 390 520" className="block w-full" style={FONT} role="img" aria-label="Frade Viagens: viajar fica melhor quando é compartilhado">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#082F63"/>
      <stop offset="1" stopColor="#0E4A8F"/>
    </linearGradient>
    <linearGradient id="rock" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#A38C76"/>
      <stop offset="1" stopColor="#5E4C3F"/>
    </linearGradient>
    <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3C7D34"/>
      <stop offset="1" stopColor="#1F4D25"/>
    </linearGradient>
    <linearGradient id="fadeLeft" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#082F63" stopOpacity="1"/>
      <stop offset="1" stopColor="#082F63" stopOpacity="0"/>
    </linearGradient>
    <clipPath id="logoClip"><rect x="24" y="40" width="56" height="56" rx="14"/></clipPath>
  </defs>
  <rect width="390" height="520" fill="url(#sky)"/>
  <circle cx="352" cy="118" r="88" fill="#FFBE0B"/>
  <circle cx="352" cy="118" r="88" fill="#FFFFFF" opacity="0.08"/>
  <ellipse cx="318" cy="150" rx="46" ry="12" fill="#FFFFFF" opacity="0.28"/>
  <ellipse cx="190" cy="196" rx="38" ry="10" fill="#FFFFFF" opacity="0.14"/>
  <path d="M205 400 C228 340 250 285 276 232 C286 208 304 194 322 198 C336 186 360 192 376 206 C384 214 390 224 390 232 L390 400 Z" fill="url(#rock)"/>
  <path d="M300 205 C296 250 288 300 270 350 C282 320 300 270 316 214 Z" fill="#FFFFFF" opacity="0.12"/>
  <path d="M340 215 C346 270 352 320 362 372 C372 330 372 270 366 212 Z" fill="#000000" opacity="0.14"/>
  <path d="M130 420 C200 360 270 318 340 306 C362 302 378 304 390 308 L390 460 L130 460 Z" fill="url(#hill)"/>
  <path d="M220 420 C280 380 330 350 390 342 L390 460 L220 460 Z" fill="#2B6A2C" opacity="0.8"/>
  <rect x="0" y="0" width="300" height="520" fill="url(#fadeLeft)" opacity="0.85"/>
  <rect x="24" y="40" width="56" height="56" rx="14" fill="#F8F6F0"/>
  <g clipPath="url(#logoClip)">
    <path d="M30 80 L42 60 L50 52 L56 58 L66 66 L74 80 Z" fill="#082F63"/>
    <path d="M24 82 C40 74 56 84 80 76 L80 96 L24 96 Z" fill="#35A832"/>
    <path d="M24 78 C40 70 56 80 80 72" stroke="#FF6500" strokeWidth="4" fill="none"/>
    <path d="M24 86 C40 80 56 88 80 82" stroke="#FFBE0B" strokeWidth="3" fill="none"/>
  </g>
  <text x="92" y="64" fontSize="26" fontWeight="800" fill="#FFFFFF">Frade</text>
  <text x="92" y="88" fontSize="26" fontWeight="800" fill="#FF6500">Viagens</text>
  <text x="24" y="185" fontSize="13" fontWeight="600" letterSpacing="2" fill="#FFFFFF">VIAJAR FICA</text>
  <rect x="24" y="194" width="48" height="2" rx="1" fill="#FFBE0B"/>
  <text x="24" y="246" fontSize="44" fontWeight="800" fill="#FFFFFF">melhor</text>
  <text x="24" y="292" fontSize="44" fontWeight="800" fill="#FFFFFF">quando é</text>
  <text x="24" y="338" fontSize="38" fontWeight="800" fill="#FF6500">compartilhado.</text>
  <path d="M0 418 C100 378 200 400 282 350 C332 320 362 326 390 336 L390 540 L0 540 Z" fill="#FFBE0B"/>
  <path d="M0 438 C100 398 210 420 292 372 C336 346 366 348 390 358 L390 540 L0 540 Z" fill="#0A2A5C"/>
  <path d="M0 430 C100 392 210 414 292 366 C336 340 366 342 390 352" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="1.5" strokeDasharray="14 10" fill="none"/>
  <path d="M236 456 C296 438 340 392 390 378 L390 460 Z" fill="#35A832"/>
  <path d="M0 468 C100 438 204 452 282 410 C332 386 362 392 390 402 L390 844 L0 844 Z" fill="#F8F6F0"/>
    </svg>
  )
}

export function LoginScene() {
  return (
    <svg viewBox="0 0 390 420" className="block w-full" style={FONT} role="img" aria-label="Frade Viagens: sua próxima viagem começa aqui">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#082F63"/>
      <stop offset="1" stopColor="#0E4A8F"/>
    </linearGradient>
    <linearGradient id="rock" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#A38C76"/>
      <stop offset="1" stopColor="#5E4C3F"/>
    </linearGradient>
    <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#3C7D34"/>
      <stop offset="1" stopColor="#1F4D25"/>
    </linearGradient>
    <linearGradient id="fadeLeft" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#082F63" stopOpacity="1"/>
      <stop offset="1" stopColor="#082F63" stopOpacity="0"/>
    </linearGradient>
    <linearGradient id="bus" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F4F6FA"/>
      <stop offset="1" stopColor="#C9D1DE"/>
    </linearGradient>
    <clipPath id="logoClip"><rect x="24" y="30" width="52" height="52" rx="13"/></clipPath>
  </defs>
  <rect width="390" height="400" fill="url(#sky)"/>
  <circle cx="362" cy="62" r="74" fill="#FFBE0B"/>
  <ellipse cx="330" cy="92" rx="40" ry="10" fill="#FFFFFF" opacity="0.28"/>
  <path d="M250 270 C262 235 276 190 290 150 C297 130 311 120 325 124 C337 114 356 120 370 134 C378 142 390 150 390 158 L390 270 Z" fill="url(#rock)"/>
  <path d="M338 140 C343 180 347 220 355 262 C363 226 362 178 358 138 Z" fill="#000000" opacity="0.14"/>
  <path d="M110 330 C180 290 260 250 330 240 C355 236 375 240 390 244 L390 400 L110 400 Z" fill="url(#hill)"/>
  <path d="M0 322 C60 300 120 304 180 322 L180 400 L0 400 Z" fill="#2B6A2C"/>
  <rect x="0" y="0" width="260" height="400" fill="url(#fadeLeft)" opacity="0.8"/>
  <rect x="24" y="30" width="52" height="52" rx="13" fill="#F8F6F0"/>
  <g clipPath="url(#logoClip)">
    <path d="M30 66 L41 48 L48 41 L54 46 L63 54 L70 66 Z" fill="#082F63"/>
    <path d="M24 68 C40 62 54 70 76 64 L76 82 L24 82 Z" fill="#35A832"/>
    <path d="M24 64 C40 58 54 66 76 60" stroke="#FF6500" strokeWidth="4" fill="none"/>
    <path d="M24 72 C40 67 54 74 76 70" stroke="#FFBE0B" strokeWidth="3" fill="none"/>
  </g>
  <text x="88" y="54" fontSize="24" fontWeight="800" fill="#FFFFFF">Frade</text>
  <text x="88" y="76" fontSize="24" fontWeight="800" fill="#FF6500">Viagens</text>
  <text x="24" y="136" fontSize="12" fontWeight="600" letterSpacing="2" fill="#FFFFFF">BEM-VINDO DE VOLTA</text>
  <rect x="24" y="145" width="44" height="2" rx="1" fill="#FFBE0B"/>
  <text x="24" y="180" fontSize="30" fontWeight="800" fill="#FFFFFF">Sua próxima</text>
  <text x="24" y="213" fontSize="30" fontWeight="800" fill="#FF6500">viagem começa</text>
  <text x="24" y="246" fontSize="30" fontWeight="800" fill="#FFFFFF">aqui.</text>
  <ellipse cx="262" cy="338" rx="124" ry="6" fill="#000000" opacity="0.25"/>
  <rect x="150" y="262" width="226" height="72" rx="16" fill="url(#bus)"/>
  <path d="M150 300 H376 V318 a16 16 0 0 1 -16 16 H166 a16 16 0 0 1 -16 -16 Z" fill="#0A2A5C"/>
  <path d="M150 304 H376" stroke="#FFBE0B" strokeWidth="3"/>
  <rect x="166" y="272" width="30" height="22" rx="4" fill="#0A2A5C"/>
  <rect x="202" y="272" width="30" height="22" rx="4" fill="#0A2A5C"/>
  <rect x="238" y="272" width="30" height="22" rx="4" fill="#0A2A5C"/>
  <rect x="274" y="272" width="30" height="22" rx="4" fill="#0A2A5C"/>
  <path d="M316 270 H368 a8 8 0 0 1 8 8 V296 H316 Z" fill="#12386F"/>
  <rect x="368" y="312" width="8" height="8" rx="2" fill="#FFBE0B"/>
  <text x="170" y="318" fontSize="10" fontWeight="800" fill="#FFFFFF">Frade <tspan fill="#FF6500">Viagens</tspan></text>
  <circle cx="196" cy="334" r="12" fill="#17243A"/><circle cx="196" cy="334" r="5" fill="#C9D1DE"/>
  <circle cx="330" cy="334" r="12" fill="#17243A"/><circle cx="330" cy="334" r="5" fill="#C9D1DE"/>
  <path d="M0 352 C100 336 200 360 290 348 C335 342 365 346 390 352 L390 420 L0 420 Z" fill="#17243A"/>
  <path d="M0 372 C80 340 180 372 270 360 C330 352 360 356 390 366 L390 420 L0 420 Z" fill="#FFBE0B"/>
  <path d="M0 382 C80 352 180 382 270 372 C330 364 360 368 390 378 L390 420 L0 420 Z" fill="#0A2A5C"/>
  <path d="M0 392 C90 362 190 392 280 382 C335 376 365 380 390 388 L390 440 L0 440 Z" fill="#35A832"/>
  <path d="M0 404 C90 376 190 404 280 396 C335 390 365 394 390 400 L390 844 L0 844 Z" fill="#F8F6F0"/>
    </svg>
  )
}
