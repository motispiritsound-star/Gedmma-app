import type { Licentie } from './types.ts'

export const TOEGESTANE_LICENTIES: readonly Licentie[] = [
  'CC-BY-4.0',
  'CC-BY-SA-4.0',
  'CC0-1.0',
  'maatwerk',
  'eigen',
]

export const LICENTIE_LABELS: Record<Licentie, string> = {
  'CC-BY-4.0': 'Creative Commons Naamsvermelding 4.0',
  'CC-BY-SA-4.0': 'Creative Commons Naamsvermelding-GelijkDelen 4.0',
  'CC0-1.0': 'Creative Commons Zero (publiek domein)',
  maatwerk: 'Eigen overeenkomst met de rechthebbende',
  eigen: 'Eigen productie',
}

export const LICENTIE_URLS: Partial<Record<Licentie, string>> = {
  'CC-BY-4.0': 'https://creativecommons.org/licenses/by/4.0/deed.nl',
  'CC-BY-SA-4.0': 'https://creativecommons.org/licenses/by-sa/4.0/deed.nl',
  'CC0-1.0': 'https://creativecommons.org/publicdomain/zero/1.0/deed.nl',
}

/** CC BY en CC BY-SA eisen vermelding van maker, titel, licentie en link. */
export function vereistNaamsvermelding(licentie: Licentie): boolean {
  return licentie === 'CC-BY-4.0' || licentie === 'CC-BY-SA-4.0'
}

/**
 * Bij GelijkDelen erft een bewerking dezelfde licentie. Ondertitels die wij
 * zelf maken zijn een bewerking, dus die moeten dan ook CC BY-SA zijn.
 * Let op: dit werkt door op de bewerking, niet op het hele platform.
 */
export function isGelijkDelen(licentie: Licentie): boolean {
  return licentie === 'CC-BY-SA-4.0'
}

/**
 * Vangnet voor licentieteksten die van buiten komen (import, API, handmatige
 * invoer). NC betekent dat commercieel gebruik niet mag, en dat botst met een
 * abonnement. De vraag of een abonnement 'commercieel' is, wil je niet in een
 * rechtszaal uitzoeken — dus weigeren we ze aan de poort.
 */
export function isNietCommercieleLicentie(tekst: string): boolean {
  const genormaliseerd = tekst.toUpperCase().replace(/[\s_]+/g, '-')
  return /(^|-)NC(-|$)/.test(genormaliseerd) || genormaliseerd.includes('NONCOMMERCIAL')
}

export function isToegestaneLicentie(tekst: string): tekst is Licentie {
  if (isNietCommercieleLicentie(tekst)) return false
  return (TOEGESTANE_LICENTIES as readonly string[]).includes(tekst)
}

/**
 * De tekst die onder de video hoort te staan bij een licentie die
 * naamsvermelding eist. Geen colofon: zichtbaar op de pagina zelf.
 */
export function naamsvermeldingTekst(opties: {
  titel: string
  maker: string
  licentie: Licentie
  herkomstUrl?: string
}): string {
  const label = LICENTIE_LABELS[opties.licentie]
  const basis = `“${opties.titel}” van ${opties.maker}, onder ${label}`
  return opties.herkomstUrl ? `${basis}. Bron: ${opties.herkomstUrl}` : `${basis}.`
}
