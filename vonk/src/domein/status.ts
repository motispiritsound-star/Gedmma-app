import type { Status } from './types.ts'

export const STATUSSEN: readonly Status[] = [
  'concept',
  'rechtencontrole',
  'inhoudelijke_beoordeling',
  'goedgekeurd',
  'gepubliceerd',
  'tijdelijk_verborgen',
  'rechten_verlopen',
  'afgewezen',
]

export const STATUS_LABELS: Record<Status, string> = {
  concept: 'Concept',
  rechtencontrole: 'Rechtencontrole',
  inhoudelijke_beoordeling: 'Inhoudelijke beoordeling',
  goedgekeurd: 'Goedgekeurd',
  gepubliceerd: 'Gepubliceerd',
  tijdelijk_verborgen: 'Tijdelijk verborgen',
  rechten_verlopen: 'Rechten verlopen',
  afgewezen: 'Afgewezen',
}

export const STATUS_UITLEG: Record<Status, string> = {
  concept: 'Voorgesteld, nog niets gecontroleerd.',
  rechtencontrole: 'De rechten worden vastgelegd en nagelopen.',
  inhoudelijke_beoordeling: 'Een redacteur bekijkt de video en vult de beoordeling in.',
  goedgekeurd: 'Klaar om te publiceren, staat nog niet online.',
  gepubliceerd: 'Zichtbaar voor bezoekers, mits er geen blokkade is.',
  tijdelijk_verborgen: 'Offline gehaald na een melding of twijfel, wordt onderzocht.',
  rechten_verlopen: 'De einddatum van de rechten is voorbij. Dit wordt berekend, niet ingesteld.',
  afgewezen: 'Niet geschikt. Blijft bewaard zodat we weten dat het al is bekeken.',
}

/**
 * Welke overgangen zijn toegestaan. Alles wat hier niet staat, weigert het
 * systeem. 'rechten_verlopen' is nergens een doel: die status wordt bij het
 * lezen bepaald uit de einddatum, nooit met de hand gezet.
 */
export const TOEGESTANE_OVERGANGEN: Record<Status, readonly Status[]> = {
  concept: ['rechtencontrole', 'afgewezen'],
  rechtencontrole: ['inhoudelijke_beoordeling', 'concept', 'afgewezen'],
  inhoudelijke_beoordeling: ['goedgekeurd', 'rechtencontrole', 'afgewezen'],
  goedgekeurd: ['gepubliceerd', 'inhoudelijke_beoordeling', 'afgewezen'],
  gepubliceerd: ['tijdelijk_verborgen', 'afgewezen'],
  tijdelijk_verborgen: ['gepubliceerd', 'goedgekeurd', 'afgewezen'],
  rechten_verlopen: ['rechtencontrole', 'afgewezen'],
  afgewezen: ['concept'],
}

export function magOvergaan(van: Status, naar: Status): boolean {
  return TOEGESTANE_OVERGANGEN[van].includes(naar)
}

export function volgendeStatussen(van: Status): readonly Status[] {
  return TOEGESTANE_OVERGANGEN[van]
}

/** De statussen waarin een redacteur nog werk heeft liggen. */
export function isInBewerking(status: Status): boolean {
  return status === 'concept' || status === 'rechtencontrole' || status === 'inhoudelijke_beoordeling'
}
