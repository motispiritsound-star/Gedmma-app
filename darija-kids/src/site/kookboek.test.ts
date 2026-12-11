/**
 * Wat het kookboek over zichzelf zegt, en wat de plank erover belooft.
 *
 * De vierde plank is geen reeks maar één boek, en hij staat naast drie
 * planken die voor een kind zijn. Twee dingen moeten daarom waar blijven: dat
 * er niets te koop staat zolang het boek niet af is, en dat de bladzijde
 * zegt wát er niet af is. Dat laatste is een bewering over de stand van het
 * werk — zodra de fotografie binnen is en er een keukentest in het logboek
 * staat, valt deze test om, en dan hóórt de zin ook te verdwijnen.
 *
 * De hoofdstukken worden hier niet nagelopen op spelling maar op samenhang:
 * de lijst komt uit het boek en wordt door `site_shelf.py` geschreven, dus de
 * vraag is niet of iemand hem goed heeft overgetikt maar of hij nog klopt met
 * de cijfers die ernaast staan.
 */
import { describe, expect, it } from 'vitest'
import { SITE } from './copy'
import { reeksVan } from './reeksen'
import { LANG_CODES } from '../i18n/languages'
import { KOOKHOOFDSTUKKEN, KOOKCIJFERS, KOOKBOEK, KOOKBOEK_KLAAR } from '../content/kookboek'

describe('het kookboek op de plank', () => {
  it('staat in de kast met een eigen adres en zonder prijs', () => {
    const plek = reeksVan('keuken')
    expect(plek).toBeDefined()
    expect(plek?.slug).toBe('moroccan-kitchen')
    expect(plek?.koop).toBeNull()
    expect(plek?.platen).toBeNull()
  })

  /**
   * De slug is de titel van het boek en niet een vertaald woord, want het
   * laatste stuk van het adres is in elke taal hetzelfde. Zie `reeksen.ts`.
   */
  it('draagt in elke taal dezelfde titel', () => {
    for (const lang of LANG_CODES) {
      expect(SITE[lang].boekKeukenTitel, lang).toBe(KOOKBOEK.titel)
    }
  })

  it('zegt in alle zes de talen wat er nog niet is', () => {
    for (const lang of LANG_CODES) {
      expect(SITE[lang].boekKeukenNoot.length, lang).toBeGreaterThan(40)
      expect(SITE[lang].boekKeukenPunten, lang).toHaveLength(3)
      expect(SITE[lang].boekKeukenOnder.length, lang).toBeGreaterThan(10)
    }
  })

  /**
   * De Nederlandse zin is de bron waaruit de vijf andere zijn vertaald, en
   * hij noemt de twee dingen die ontbreken met zoveel woorden. Wie hem
   * afzwakt tot "binnenkort beschikbaar" breekt deze test, en dat is precies
   * de bedoeling.
   */
  it('noemt de foto’s en de testkeuken bij naam', () => {
    const noot = SITE.nl.boekKeukenNoot
    expect(noot).toMatch(/foto/i)
    expect(noot).toMatch(/testkeuken/i)
  })

  it('is nog niet af, en weet dat van zichzelf', () => {
    expect(KOOKCIJFERS.fotosTeMaken).toBeGreaterThan(0)
    expect(KOOKCIJFERS.keukentests).toBe(0)
    expect(KOOKBOEK_KLAAR).toBe(false)
  })
})

describe('de hoofdstukken van het kookboek', () => {
  it('telt de recepten van de hoofdstukken op tot het aantal op de bladzijde', () => {
    const som = KOOKHOOFDSTUKKEN.reduce((t, h) => t + h.recepten, 0)
    expect(som).toBe(KOOKCIJFERS.recepten)
    expect(KOOKHOOFDSTUKKEN).toHaveLength(KOOKCIJFERS.hoofdstukken)
  })

  it('nummert ze zonder gat en zonder dubbele', () => {
    const nummers = KOOKHOOFDSTUKKEN.map((h) => h.nummer)
    expect(nummers).toEqual(KOOKHOOFDSTUKKEN.map((_h, i) => i + 1))
  })

  it('geeft elk hoofdstuk een eigen sleutel, een titel en ten minste één recept', () => {
    const sleutels = KOOKHOOFDSTUKKEN.map((h) => h.sleutel)
    expect(new Set(sleutels).size).toBe(sleutels.length)
    for (const h of KOOKHOOFDSTUKKEN) {
      expect(h.sleutel, h.sleutel).toMatch(/^[a-z0-9-]+$/)
      expect(h.titel.trim().length, h.sleutel).toBeGreaterThan(2)
      expect(h.recepten, h.sleutel).toBeGreaterThan(0)
    }
  })
})
