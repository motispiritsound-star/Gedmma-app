import type { Leeftijdsgroep } from './types.ts'

export const LEEFTIJDSGROEPEN: readonly Leeftijdsgroep[] = ['6-8', '9-12', '13-15', '16-17']

/**
 * De leeftijdsgroepen waarvoor de eerste versie content heeft. De rest kent het
 * systeem wel, maar de publieke site laat ze nog niet zien.
 */
export const MVP_LEEFTIJDSGROEPEN: readonly Leeftijdsgroep[] = ['9-12']

/**
 * Ondergrens per leeftijdsgroep, in seconden.
 *
 * Dit is een REDACTIONELE KEUZE, geen wetenschappelijk vastgestelde grens. Er
 * is geen onderzoek dat acht minuten, of welke grens dan ook, als gezond of
 * ongezond aanwijst. De grens is een instrument om korte, snel opvolgende
 * video's buiten de catalogus te houden, en om voor jonge kinderen niet
 * onnodig goede, kortere natuurfilms uit te sluiten.
 *
 * Zie docs/FASE-1-STRATEGIE.md §3. Te herzien.
 */
export const MINIMUMDUUR_SECONDEN: Record<Leeftijdsgroep, number> = {
  '6-8': 5 * 60,
  '9-12': 8 * 60,
  '13-15': 10 * 60,
  '16-17': 10 * 60,
}

/** Richtlijn voor de bovenkant, geen harde grens. Alleen voor de redactie. */
export const RICHTLIJN_BOVENKANT_SECONDEN: Record<Leeftijdsgroep, number> = {
  '6-8': 15 * 60,
  '9-12': 30 * 60,
  '13-15': 45 * 60,
  '16-17': 60 * 60,
}

/** Boven deze duur hoort een video kapittels te hebben, zodat stoppen makkelijk is. */
export const KAPITTELGRENS_SECONDEN = 20 * 60

export const LEEFTIJD_LABELS: Record<Leeftijdsgroep, string> = {
  '6-8': '6 tot 8 jaar',
  '9-12': '9 tot 12 jaar',
  '13-15': '13 tot 15 jaar',
  '16-17': '16 tot 17 jaar',
}

export function minimumduur(groep: Leeftijdsgroep): number {
  return MINIMUMDUUR_SECONDEN[groep]
}

export function duurHaaltOndergrens(duurSeconden: number, groep: Leeftijdsgroep): boolean {
  return duurSeconden >= minimumduur(groep)
}

/** 'onder de richtlijn' is geen fout, alleen iets om op te merken. */
export function duurBovenRichtlijn(duurSeconden: number, groep: Leeftijdsgroep): boolean {
  return duurSeconden > RICHTLIJN_BOVENKANT_SECONDEN[groep]
}

export function kapittelsAanbevolen(duurSeconden: number): boolean {
  return duurSeconden > KAPITTELGRENS_SECONDEN
}

/** '8:30' of '1:05:00'. Voor schermlezers geeft duurInWoorden de nette vorm. */
export function duurKort(duurSeconden: number): string {
  const uren = Math.floor(duurSeconden / 3600)
  const minuten = Math.floor((duurSeconden % 3600) / 60)
  const seconden = duurSeconden % 60
  const mm = uren > 0 ? String(minuten).padStart(2, '0') : String(minuten)
  return uren > 0
    ? `${uren}:${mm}:${String(seconden).padStart(2, '0')}`
    : `${mm}:${String(seconden).padStart(2, '0')}`
}

export function duurInWoorden(duurSeconden: number): string {
  const uren = Math.floor(duurSeconden / 3600)
  const minuten = Math.round((duurSeconden % 3600) / 60)
  if (uren > 0 && minuten > 0) return `${uren} uur en ${minuten} minuten`
  if (uren > 0) return `${uren} uur`
  return `${minuten} minuten`
}
