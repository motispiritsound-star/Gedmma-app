import { describe, expect, it } from 'vitest'
import { contrast, KLEUREN } from './contrast.ts'

/**
 * WCAG 2.2 AA: gewone tekst 4,5:1, grote tekst 3:1, en randen en
 * bedieningselementen 3:1. Deze test is er zodat een kleurwijziging niet
 * ongemerkt het contrast verpest.
 */

const GEWONE_TEKST = 4.5
const GROTE_TEKST = 3

describe('tekst op de achtergrond', () => {
  const paren: [string, string, string, number][] = [
    ['inkt op grond', KLEUREN.inkt, KLEUREN.grond, GEWONE_TEKST],
    ['inkt op wit', KLEUREN.inkt, KLEUREN.wit, GEWONE_TEKST],
    ['zacht op grond', KLEUREN.zacht, KLEUREN.grond, GEWONE_TEKST],
    ['zacht op wit', KLEUREN.zacht, KLEUREN.wit, GEWONE_TEKST],
    ['rust op grond', KLEUREN.rust, KLEUREN.grond, GEWONE_TEKST],
    ['rust op wit', KLEUREN.rust, KLEUREN.wit, GEWONE_TEKST],
    ['diep op grond', KLEUREN.diep, KLEUREN.grond, GEWONE_TEKST],
    ['diep op wit', KLEUREN.diep, KLEUREN.wit, GEWONE_TEKST],
    ['wit op diep (knop)', KLEUREN.wit, KLEUREN.diep, GEWONE_TEKST],
    ['vonk-diep op het let-op-vlak', KLEUREN.vonkDiep, KLEUREN.letOpVlak, GEWONE_TEKST],
    ['vonk-diep op grond', KLEUREN.vonkDiep, KLEUREN.grond, GEWONE_TEKST],
    ['goede tekst op het goede vlak', KLEUREN.goedTekst, KLEUREN.goedVlak, GEWONE_TEKST],
    ['blokkadetekst op het blokkadevlak', KLEUREN.blokTekst, KLEUREN.blokVlak, GEWONE_TEKST],
    ['inkt op grond-2', KLEUREN.inkt, KLEUREN.grond2, GEWONE_TEKST],
  ]

  for (const [naam, voor, achter, eis] of paren) {
    it(`${naam} haalt ${eis}:1`, () => {
      expect(contrast(voor, achter)).toBeGreaterThanOrEqual(eis)
    })
  }
})

describe('de focusring moet opvallen (WCAG 1.4.11)', () => {
  // De ring staat op drie soorten ondergrond, en moet op alle drie 3:1 halen.
  const ondergronden: [string, string][] = [
    ['de grond', KLEUREN.grond],
    ['wit', KLEUREN.wit],
    ['een donkere knop', KLEUREN.diep],
  ]

  for (const [naam, achter] of ondergronden) {
    it(`haalt 3:1 op ${naam}`, () => {
      expect(contrast(KLEUREN.focus, achter)).toBeGreaterThanOrEqual(GROTE_TEKST)
    })
  }

  it('gebruikt niet de merkkleur, want die haalt het niet', () => {
    // Vastgelegd zodat niemand de focusring 'terugzet' naar de merkkleur.
    expect(contrast(KLEUREN.vonk, KLEUREN.grond)).toBeLessThan(GROTE_TEKST)
  })
})

describe('de berekening zelf klopt', () => {
  it('geeft 21 voor zwart op wit en 1 voor gelijke kleuren', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 1)
    expect(contrast('#123456', '#123456')).toBeCloseTo(1, 5)
  })
})
