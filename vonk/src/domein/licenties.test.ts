import { describe, expect, it } from 'vitest'
import {
  isGelijkDelen,
  isNietCommercieleLicentie,
  isToegestaneLicentie,
  naamsvermeldingTekst,
  vereistNaamsvermelding,
} from './licenties.ts'

describe('NC-licenties worden geweigerd', () => {
  const nietCommercieel = [
    'CC-BY-NC-4.0',
    'CC BY-NC-SA 4.0',
    'cc-by-nc-nd-4.0',
    'CC_BY_NC_4.0',
    'CC-BY-NonCommercial',
  ]

  for (const tekst of nietCommercieel) {
    it(`herkent "${tekst}" als niet-commercieel`, () => {
      expect(isNietCommercieleLicentie(tekst)).toBe(true)
      expect(isToegestaneLicentie(tekst)).toBe(false)
    })
  }

  it('houdt licenties zonder NC gewoon toe', () => {
    expect(isNietCommercieleLicentie('CC-BY-4.0')).toBe(false)
    expect(isNietCommercieleLicentie('CC-BY-SA-4.0')).toBe(false)
    expect(isNietCommercieleLicentie('CC0-1.0')).toBe(false)
  })

  it('struikelt niet over een losse n of c in een naam', () => {
    // 'ncsa' of 'franc' mag geen valse treffer geven: NC moet als los deel staan.
    expect(isNietCommercieleLicentie('CC-BY-NCSA')).toBe(false)
    expect(isNietCommercieleLicentie('LICENTIE-FRANC-1.0')).toBe(false)
  })
})

describe('toegestane licenties', () => {
  it('laat alleen de vijf bekende licenties door', () => {
    expect(isToegestaneLicentie('CC-BY-4.0')).toBe(true)
    expect(isToegestaneLicentie('CC-BY-SA-4.0')).toBe(true)
    expect(isToegestaneLicentie('CC0-1.0')).toBe(true)
    expect(isToegestaneLicentie('maatwerk')).toBe(true)
    expect(isToegestaneLicentie('eigen')).toBe(true)
  })

  it('weigert onbekende teksten', () => {
    expect(isToegestaneLicentie('gratis te bekijken')).toBe(false)
    expect(isToegestaneLicentie('')).toBe(false)
    expect(isToegestaneLicentie('CC-BY-ND-4.0')).toBe(false)
  })
})

describe('naamsvermelding', () => {
  it('is verplicht bij BY en BY-SA, niet bij CC0', () => {
    expect(vereistNaamsvermelding('CC-BY-4.0')).toBe(true)
    expect(vereistNaamsvermelding('CC-BY-SA-4.0')).toBe(true)
    expect(vereistNaamsvermelding('CC0-1.0')).toBe(false)
    expect(vereistNaamsvermelding('eigen')).toBe(false)
  })

  it('zet een bruikbare tekst in elkaar, met bron als die er is', () => {
    const metBron = naamsvermeldingTekst({
      titel: 'De diepzee',
      maker: 'Museum X',
      licentie: 'CC-BY-4.0',
      herkomstUrl: 'https://voorbeeld.nl/diepzee',
    })
    expect(metBron).toContain('De diepzee')
    expect(metBron).toContain('Museum X')
    expect(metBron).toContain('https://voorbeeld.nl/diepzee')

    const zonderBron = naamsvermeldingTekst({
      titel: 'De diepzee',
      maker: 'Museum X',
      licentie: 'CC-BY-4.0',
    })
    expect(zonderBron).not.toContain('Bron:')
  })
})

describe('GelijkDelen', () => {
  it('geldt alleen voor BY-SA', () => {
    expect(isGelijkDelen('CC-BY-SA-4.0')).toBe(true)
    expect(isGelijkDelen('CC-BY-4.0')).toBe(false)
    expect(isGelijkDelen('CC0-1.0')).toBe(false)
  })
})
