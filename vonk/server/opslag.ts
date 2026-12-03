import { mkdirSync, readFileSync, renameSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { DEMOVIDEOS } from '../src/data/demo.ts'
import type { Melding, Video } from '../src/domein/types.ts'

/**
 * Opslag in één JSON-bestand.
 *
 * Voor een lokale eerste versie met tientallen video's is dit genoeg, en het
 * scheelt een database installeren, Docker, en native modules die op Windows
 * moeten compileren. Voor productie hoort hier PostgreSQL te staan; het
 * datamodel is daar al op gebouwd. Zie docs/FASE-2-PLAN.md §9.
 *
 * Schrijven gaat via een tijdelijk bestand plus rename, zodat een
 * onderbroken schrijfactie geen half bestand achterlaat.
 */

export type Catalogus = {
  versie: 1
  videos: Video[]
  meldingen: Melding[]
}

/**
 * Pad vanaf de map waarin npm draait, niet vanaf dit bestand. Vite compileert
 * de configuratie naar een tijdelijke map, en dan wijst een pad vanaf het
 * bestand ernaast. npm zet de werkmap altijd op de projectmap, ook bij
 * `npm --prefix <map> run dev`.
 */
const BESTAND =
  process.env.VONK_DATA ?? join(process.cwd(), 'server', 'data', 'catalogus.json')

function nieuweCatalogus(): Catalogus {
  return { versie: 1, videos: structuredClone(DEMOVIDEOS), meldingen: [] }
}

let inGeheugen: Catalogus | null = null

export function lees(): Catalogus {
  if (inGeheugen) return inGeheugen
  if (existsSync(BESTAND)) {
    try {
      const rauw = JSON.parse(readFileSync(BESTAND, 'utf8')) as Catalogus
      if (rauw && rauw.versie === 1 && Array.isArray(rauw.videos)) {
        inGeheugen = rauw
        return inGeheugen
      }
      console.warn('[vonk] catalogus.json heeft een onbekende vorm; demodata wordt gebruikt.')
    } catch (fout) {
      console.warn('[vonk] catalogus.json kon niet worden gelezen; demodata wordt gebruikt.', fout)
    }
  }
  inGeheugen = nieuweCatalogus()
  schrijf(inGeheugen)
  return inGeheugen
}

export function schrijf(catalogus: Catalogus): void {
  inGeheugen = catalogus
  mkdirSync(dirname(BESTAND), { recursive: true })
  const tijdelijk = `${BESTAND}.${process.pid}.tmp`
  writeFileSync(tijdelijk, `${JSON.stringify(catalogus, null, 2)}\n`, 'utf8')
  renameSync(tijdelijk, BESTAND)
}

export function wijzig<T>(bewerking: (catalogus: Catalogus) => T): T {
  const catalogus = lees()
  const resultaat = bewerking(catalogus)
  schrijf(catalogus)
  return resultaat
}

/** Zet de catalogus terug naar de demodata. Voor tests en voor 'opnieuw beginnen'. */
export function herstelDemodata(): Catalogus {
  const verse = nieuweCatalogus()
  schrijf(verse)
  return verse
}
