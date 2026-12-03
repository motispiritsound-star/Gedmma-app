import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { MERK } from '../merk.ts'
import { Vonkmerk } from './kit.tsx'

const HOOFDMENU = [
  { naar: '/', tekst: 'Kijken' },
  { naar: '/mediawijs', tekst: 'Mediawijs' },
  { naar: '/missie', tekst: 'Wat we doen' },
  { naar: '/ouders', tekst: 'Voor ouders' },
]

export function Schil({ children }: { children: ReactNode }) {
  const plek = useLocation()
  const inRedactie = plek.pathname.startsWith('/redactie')

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#hoofd"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-diep focus:px-4 focus:py-2 focus:text-white"
      >
        Naar de inhoud
      </a>

      <header className="border-b border-rand bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
          <NavLink to="/" className="flex items-center gap-2 text-xl font-bold text-diep">
            <Vonkmerk />
            <span>{MERK.naam}</span>
            {MERK.werknaam ? (
              <span className="text-xs font-normal text-zacht" title="De naam is nog niet vastgesteld">
                (werknaam)
              </span>
            ) : null}
          </NavLink>

          {inRedactie ? (
            <nav aria-label="Redactie" className="flex flex-wrap gap-x-5 gap-y-2 text-base">
              <Menupunt naar="/redactie" tekst="Video's" />
              <Menupunt naar="/redactie/meldingen" tekst="Meldingen" />
              <Menupunt naar="/" tekst="Naar de site" />
            </nav>
          ) : (
            <nav aria-label="Hoofdmenu" className="flex flex-wrap gap-x-5 gap-y-2 text-base">
              {HOOFDMENU.map((punt) => (
                <Menupunt key={punt.naar} naar={punt.naar} tekst={punt.tekst} />
              ))}
            </nav>
          )}
        </div>
      </header>

      <main id="hoofd" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-rand bg-white">
        <div className="mx-auto max-w-5xl px-4 py-8 text-sm leading-relaxed text-zacht">
          <p className="font-semibold text-inkt">{MERK.naam} — {MERK.slogan}</p>
          <p className="mt-2 max-w-2xl">
            Een niet-openbare demo. Er staan geen echte video&rsquo;s, makers of licenties in, en
            er is nog geen bedrijf dat deze dienst aanbiedt. Privacyverklaring, voorwaarden en
            cookieverklaring ontbreken dus bewust: die horen door een jurist te worden opgesteld
            zodra er iets te verklaren is.
          </p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            <NavLink to="/melden" className="text-rust underline underline-offset-4">
              Iets melden
            </NavLink>
            <NavLink to="/missie" className="text-rust underline underline-offset-4">
              Wat we wel en niet beloven
            </NavLink>
            <NavLink to="/redactie" className="text-rust underline underline-offset-4">
              Redactie
            </NavLink>
          </p>
        </div>
      </footer>
    </div>
  )
}

function Menupunt({ naar, tekst }: { naar: string; tekst: string }) {
  return (
    <NavLink
      to={naar}
      end={naar === '/' || naar === '/redactie'}
      className={({ isActive }) =>
        `rounded px-1 py-1 font-semibold underline-offset-4 ${
          isActive ? 'text-diep underline' : 'text-rust hover:text-diep hover:underline'
        }`
      }
    >
      {tekst}
    </NavLink>
  )
}
