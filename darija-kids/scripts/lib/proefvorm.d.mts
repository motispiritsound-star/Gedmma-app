/**
 * De vorm van `proefvorm.mjs`, voor de tests. Zie `plugins.d.mts` voor waarom.
 */

/** Eén prijsfase van een aanbieding, zoals de Android Publisher API hem geeft. */
export interface Fase {
  duration?: string
  recurrenceCount?: number
  regionalConfigs?: { regionCode?: string; free?: object; price?: { currencyCode?: string; units?: string } }[]
  otherRegionsConfig?: { free?: object }
}

/** Eén aanbieding op een basisplan. */
export interface Aanbieding {
  offerId?: string
  basePlanId?: string
  state?: string
  phases?: Fase[]
}

export function isProef(aanbieding: Aanbieding | null | undefined): boolean
export function faseRegel(fase: Fase | null | undefined): string
