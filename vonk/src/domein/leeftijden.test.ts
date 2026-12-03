import { describe, expect, it } from 'vitest'
import {
  LEEFTIJDSGROEPEN,
  MINIMUMDUUR_SECONDEN,
  duurBovenRichtlijn,
  duurHaaltOndergrens,
  duurInWoorden,
  duurKort,
  kapittelsAanbevolen,
  minimumduur,
} from './leeftijden.ts'

describe('de ondergrenzen per leeftijd', () => {
  it('loopt op met de leeftijd', () => {
    expect(minimumduur('6-8')).toBe(300)
    expect(minimumduur('9-12')).toBe(480)
    expect(minimumduur('13-15')).toBe(600)
    expect(minimumduur('16-17')).toBe(600)
  })

  it('heeft voor elke leeftijdsgroep een grens', () => {
    for (const groep of LEEFTIJDSGROEPEN) {
      expect(MINIMUMDUUR_SECONDEN[groep]).toBeGreaterThan(0)
    }
  })

  it('haalt de grens bij precies de ondergrens', () => {
    expect(duurHaaltOndergrens(480, '9-12')).toBe(true)
    expect(duurHaaltOndergrens(479, '9-12')).toBe(false)
  })

  it('merkt op als een video boven de richtlijn uitkomt, zonder te blokkeren', () => {
    expect(duurBovenRichtlijn(31 * 60, '9-12')).toBe(true)
    expect(duurBovenRichtlijn(20 * 60, '9-12')).toBe(false)
  })

  it('adviseert kapittels boven twintig minuten', () => {
    expect(kapittelsAanbevolen(21 * 60)).toBe(true)
    expect(kapittelsAanbevolen(20 * 60)).toBe(false)
  })
})

describe('duur weergeven', () => {
  it('schrijft minuten en seconden', () => {
    expect(duurKort(8 * 60)).toBe('8:00')
    expect(duurKort(8 * 60 + 5)).toBe('8:05')
    expect(duurKort(65)).toBe('1:05')
  })

  it('schrijft uren erbij als het langer duurt', () => {
    expect(duurKort(3600)).toBe('1:00:00')
    expect(duurKort(3900)).toBe('1:05:00')
  })

  it('geeft een vorm die een schermlezer kan voorlezen', () => {
    expect(duurInWoorden(8 * 60)).toBe('8 minuten')
    expect(duurInWoorden(3600)).toBe('1 uur')
    expect(duurInWoorden(3900)).toBe('1 uur en 5 minuten')
  })
})
