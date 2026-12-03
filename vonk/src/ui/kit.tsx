import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** Het beeldmerk: een vonk. Tijdelijk woordmerk, zie src/merk.ts. */
export function Vonkmerk({ grootte = 28 }: { grootte?: number }) {
  return (
    <svg
      width={grootte}
      height={grootte}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
    >
      <circle cx="16" cy="16" r="6" fill="var(--color-vonk)" />
      <g stroke="var(--color-diep)" strokeWidth="2.2" strokeLinecap="round">
        <path d="M16 2.5v4.5" />
        <path d="M16 25v4.5" />
        <path d="M2.5 16h4.5" />
        <path d="M25 16h4.5" />
        <path d="M6.4 6.4l3.2 3.2" />
        <path d="M22.4 22.4l3.2 3.2" />
        <path d="M25.6 6.4l-3.2 3.2" />
        <path d="M9.6 22.4l-3.2 3.2" />
      </g>
    </svg>
  )
}

export function Knop({
  children,
  soort = 'hoofd',
  type = 'button',
  onClick,
  disabled,
  volleBreedte,
}: {
  children: ReactNode
  soort?: 'hoofd' | 'rand' | 'stil' | 'waarschuwing'
  type?: 'button' | 'submit'
  onClick?: () => void
  disabled?: boolean
  volleBreedte?: boolean
}) {
  const basis =
    'inline-flex items-center justify-center gap-2 rounded-[var(--radius-zacht)] px-5 py-3 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50'
  const stijlen = {
    hoofd: 'bg-diep text-white hover:bg-[#0b2235]',
    rand: 'border-2 border-diep text-diep hover:bg-grond-2',
    stil: 'text-rust underline underline-offset-4 hover:text-diep',
    waarschuwing: 'border-2 border-vonk-diep text-vonk-diep hover:bg-grond-2',
  }[soort]
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${basis} ${stijlen} ${volleBreedte ? 'w-full' : ''}`}
    >
      {children}
    </button>
  )
}

export function Koppeling({
  naar,
  children,
  soort = 'stil',
}: {
  naar: string
  children: ReactNode
  soort?: 'hoofd' | 'rand' | 'stil'
}) {
  const basis =
    'inline-flex items-center justify-center gap-2 rounded-[var(--radius-zacht)] text-base font-semibold'
  const stijlen = {
    hoofd: 'bg-diep px-5 py-3 text-white hover:bg-[#0b2235]',
    rand: 'border-2 border-diep px-5 py-3 text-diep hover:bg-grond-2',
    stil: 'text-rust underline underline-offset-4 hover:text-diep',
  }[soort]
  return (
    <Link to={naar} className={`${basis} ${stijlen}`}>
      {children}
    </Link>
  )
}

export function Markering({
  children,
  toon = 'neutraal',
}: {
  children: ReactNode
  toon?: 'neutraal' | 'let-op' | 'goed' | 'blok'
}) {
  const stijlen = {
    neutraal: 'bg-grond-2 text-inkt border-rand',
    'let-op': 'bg-[#fdf1df] text-vonk-diep border-[#f0d6ab]',
    goed: 'bg-[#e4f0ea] text-[#14543c] border-[#bcdccd]',
    blok: 'bg-[#fbe6e4] text-[#7d2420] border-[#eec4c0]',
  }[toon]
  return (
    <span
      className={`rand-zichtbaar inline-block rounded-full border px-3 py-1 text-sm font-semibold ${stijlen}`}
    >
      {children}
    </span>
  )
}

export function Kaart({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rand-zichtbaar rounded-[var(--radius-zacht)] border border-rand bg-white p-5 ${className}`}
    >
      {children}
    </div>
  )
}

/** Een blok dat eerlijk zegt dat dit een demo is. Staat op elke pagina met content. */
export function Demobericht({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return <Markering toon="let-op">Demo — verzonnen video</Markering>
  }
  return (
    <div className="rand-zichtbaar rounded-[var(--radius-zacht)] border-2 border-[#f0d6ab] bg-[#fdf1df] p-4 text-sm leading-relaxed text-vonk-diep">
      <p className="font-semibold">Dit is een demo, geen werkend aanbod.</p>
      <p className="mt-1">
        Alle video&rsquo;s, makers en licenties op deze pagina zijn verzonnen. Er zijn geen echte
        rechten geregeld en geen echte partners betrokken. Elke video speelt dezelfde democlip van
        twaalf seconden; de genoemde duur hoort bij de video die er niet is.
      </p>
    </div>
  )
}

export function Laden({ wat = 'de pagina' }: { wat?: string }) {
  return (
    <p className="py-12 text-center text-zacht" role="status">
      {wat} wordt geladen&hellip;
    </p>
  )
}

export function Foutmelding({ bericht }: { bericht: string }) {
  return (
    <div
      role="alert"
      className="rand-zichtbaar rounded-[var(--radius-zacht)] border-2 border-[#eec4c0] bg-[#fbe6e4] p-4 text-[#7d2420]"
    >
      {bericht}
    </div>
  )
}
