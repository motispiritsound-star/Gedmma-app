import type { Derdenstatus, Video } from './types.ts'
import type { IsoDatum } from './datum.ts'
import { valtBinnen, voor } from './datum.ts'
import { duurHaaltOndergrens, minimumduur } from './leeftijden.ts'
import { isGelijkDelen, isToegestaneLicentie, vereistNaamsvermelding } from './licenties.ts'

/**
 * De publicatiepoort.
 *
 * Dit is het belangrijkste onderdeel van het systeem. Niets komt op de
 * publieke site zonder hier langs te zijn geweest, en de publieke site vraagt
 * nooit om 'video's' maar altijd om 'zichtbare video's'.
 *
 * Twee eigenschappen zijn met opzet zo:
 *
 * 1. Zichtbaarheid wordt bij ELKE opvraging opnieuw berekend. Er is geen
 *    opgeslagen vlag 'zichtbaar' en geen opruimtaak die moet draaien. Een
 *    vergeten cron-job kan dus nooit leiden tot een video die er niet meer
 *    mag staan.
 * 2. 'Weet ik niet' blokkeert. Bij twijfel over rechten gaat er niets online.
 */

export type Blokkadecode =
  | 'geen_beoordeling'
  | 'geen_beoordelaar'
  | 'leeftijd_niet_passend'
  | 'herbeoordeling_verlopen'
  | 'rechten_nog_niet_ingegaan'
  | 'rechten_verlopen'
  | 'derden_onbekend'
  | 'derden_niet_vrijgegeven'
  | 'commercieel_niet_toegestaan'
  | 'licentie_niet_toegestaan'
  | 'naamsvermelding_ontbreekt'
  | 'ondertitel_zonder_gelijkdelen'
  | 'ondertitelen_niet_toegestaan'
  | 'duur_te_kort'
  | 'geen_bestand'

export type Blokkade = {
  code: Blokkadecode
  /** Wat een redacteur moet doen. Geen foutmelding, een opdracht. */
  uitleg: string
}

const DERDEN_LABELS: Record<keyof Video['rechten']['derden'], string> = {
  muziek: 'muziek',
  beeld: 'beeldmateriaal van derden',
  portret: 'portretrecht van mensen in beeld',
  archief: 'archiefmateriaal',
}

/**
 * Alle redenen waarom deze video nu niet gepubliceerd mag zijn. Leeg betekent:
 * publiceren mag.
 */
export function publicatieblokkades(video: Video, vandaag: IsoDatum): Blokkade[] {
  const blokkades: Blokkade[] = []
  const { rechten, beoordeling } = video

  // --- Menselijke beoordeling. Publicatie is nooit volautomatisch. ---
  if (beoordeling === null) {
    blokkades.push({
      code: 'geen_beoordeling',
      uitleg: 'Er is nog geen inhoudelijke beoordeling. Een mens moet de video bekijken.',
    })
  } else {
    if (beoordeling.beoordelaar.trim() === '' || beoordeling.datum.trim() === '') {
      blokkades.push({
        code: 'geen_beoordelaar',
        uitleg: 'Vul in wie de video heeft beoordeeld en op welke datum.',
      })
    }
    if (!beoordeling.leeftijdPassend) {
      blokkades.push({
        code: 'leeftijd_niet_passend',
        uitleg: 'De beoordeling zegt dat de video niet past bij deze leeftijdsgroep. Kies een andere groep of wijs af.',
      })
    }
    if (beoordeling.herbeoordelenOp !== '' && voor(beoordeling.herbeoordelenOp, vandaag)) {
      blokkades.push({
        code: 'herbeoordeling_verlopen',
        uitleg: `De herbeoordelingsdatum (${beoordeling.herbeoordelenOp}) is voorbij. Bekijk de video opnieuw.`,
      })
    }
  }

  // --- Rechten: geldig vandaag? ---
  if (voor(vandaag, rechten.ingangsdatum)) {
    blokkades.push({
      code: 'rechten_nog_niet_ingegaan',
      uitleg: `De rechten gaan pas in op ${rechten.ingangsdatum}.`,
    })
  } else if (!valtBinnen(vandaag, rechten.ingangsdatum, rechten.einddatum)) {
    blokkades.push({
      code: 'rechten_verlopen',
      uitleg: `De rechten zijn verlopen op ${rechten.einddatum}. Verleng de afspraak of haal de video weg.`,
    })
  }

  // --- Materiaal van derden. Een licentielabel zegt hier niets over. ---
  for (const [sleutel, status] of Object.entries(rechten.derden) as [
    keyof Video['rechten']['derden'],
    Derdenstatus,
  ][]) {
    if (status === 'onbekend') {
      blokkades.push({
        code: 'derden_onbekend',
        uitleg: `Niet bekend of ${DERDEN_LABELS[sleutel]} is vrijgegeven. Bij twijfel gaat er niets online.`,
      })
    } else if (status === 'niet_vrijgegeven') {
      blokkades.push({
        code: 'derden_niet_vrijgegeven',
        uitleg: `${DERDEN_LABELS[sleutel]} is niet vrijgegeven. Dit kan niet gepubliceerd worden.`,
      })
    }
  }

  // --- Licentie en commercieel gebruik ---
  if (!isToegestaneLicentie(rechten.licentie)) {
    blokkades.push({
      code: 'licentie_niet_toegestaan',
      uitleg: `De licentie "${rechten.licentie}" staat niet op de lijst met toegestane licenties. NC-licenties sluiten commercieel gebruik uit.`,
    })
  }
  if (!rechten.commercieelToegestaan) {
    blokkades.push({
      code: 'commercieel_niet_toegestaan',
      uitleg: 'Commercieel gebruik is niet toegestaan. Dat botst met een betaald aanbod; niet publiceren.',
    })
  }
  if (vereistNaamsvermelding(rechten.licentie)) {
    if (!rechten.naamsvermelding || rechten.naamsvermelding.trim() === '') {
      blokkades.push({
        code: 'naamsvermelding_ontbreekt',
        uitleg: 'Deze licentie eist naamsvermelding. Vul de tekst in die onder de video komt te staan.',
      })
    }
  }

  // --- Eigen ondertiteling: mag het, en erft het de licentie? ---
  const eigenOndertitels = video.ondertitels.filter((o) => o.soort === 'eigen')
  if (eigenOndertitels.length > 0) {
    if (!rechten.ondertitelenToegestaan) {
      blokkades.push({
        code: 'ondertitelen_niet_toegestaan',
        uitleg: 'Er staat eigen ondertiteling bij, maar de licentie staat ondertitelen niet toe.',
      })
    }
    if (isGelijkDelen(rechten.licentie)) {
      const zonderGelijkDelen = eigenOndertitels.filter((o) => !o.licentie || !isGelijkDelen(o.licentie))
      if (zonderGelijkDelen.length > 0) {
        blokkades.push({
          code: 'ondertitel_zonder_gelijkdelen',
          uitleg:
            'De video staat onder GelijkDelen. Eigen ondertiteling is een bewerking en moet dan dezelfde licentie krijgen.',
        })
      }
    }
  }

  // --- Redactionele keuze: lengte ---
  if (!duurHaaltOndergrens(video.duurSeconden, video.leeftijdsgroep)) {
    const minimum = Math.round(minimumduur(video.leeftijdsgroep) / 60)
    blokkades.push({
      code: 'duur_te_kort',
      uitleg: `Korter dan de ondergrens van ${minimum} minuten voor ${video.leeftijdsgroep}. Dit is een redactionele keuze, geen wet.`,
    })
  }

  // --- Er moet iets te kijken zijn ---
  if (video.bestand === null || video.bestand.trim() === '') {
    blokkades.push({ code: 'geen_bestand', uitleg: 'Er is geen videobestand gekoppeld.' })
  }

  return blokkades
}

export function magGepubliceerdWorden(video: Video, vandaag: IsoDatum): boolean {
  return publicatieblokkades(video, vandaag).length === 0
}

/**
 * De enige manier waarop een bezoeker een video te zien krijgt.
 *
 * Status 'gepubliceerd' alleen is niet genoeg: de poort wordt opnieuw
 * toegepast. Een gepubliceerde video waarvan de rechten gisteren zijn
 * verlopen, is vandaag onzichtbaar zonder dat iemand iets hoeft te doen.
 */
export function isZichtbaar(video: Video, vandaag: IsoDatum): boolean {
  if (video.status !== 'gepubliceerd') return false
  return magGepubliceerdWorden(video, vandaag)
}

export type PubliekFilter = {
  categorieId?: string
  leeftijdsgroep?: Video['leeftijdsgroep']
  uitgezetteCategorieen?: readonly string[]
}

export function zichtbareVideos(
  videos: readonly Video[],
  vandaag: IsoDatum,
  filter: PubliekFilter = {},
): Video[] {
  return videos.filter((video) => {
    if (!isZichtbaar(video, vandaag)) return false
    if (filter.categorieId && video.categorieId !== filter.categorieId) return false
    if (filter.leeftijdsgroep && video.leeftijdsgroep !== filter.leeftijdsgroep) return false
    if (filter.uitgezetteCategorieen?.includes(video.categorieId)) return false
    return true
  })
}

/**
 * De status zoals die feitelijk geldt. Als de rechten zijn verlopen, is dat de
 * waarheid, ongeacht wat er is opgeslagen. Alleen voor weergave in de
 * redactieomgeving; de poort hierboven beslist.
 */
export function effectieveStatus(video: Video, vandaag: IsoDatum): Video['status'] {
  const rechtenVerlopen = publicatieblokkades(video, vandaag).some((b) => b.code === 'rechten_verlopen')
  if (rechtenVerlopen && (video.status === 'gepubliceerd' || video.status === 'goedgekeurd')) {
    return 'rechten_verlopen'
  }
  return video.status
}
