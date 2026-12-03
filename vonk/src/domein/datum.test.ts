import { describe, expect, it } from 'vitest'
import { datumNederlands, isIsoDatum, plusDagen, valtBinnen, vandaagIso, voor } from './datum.ts'

describe('isodatums', () => {
  it('herkent het formaat', () => {
    expect(isIsoDatum('2026-12-03')).toBe(true)
    expect(isIsoDatum('3-12-2026')).toBe(false)
    expect(isIsoDatum('')).toBe(false)
    expect(isIsoDatum(20261203)).toBe(false)
  })

  it('leest de lokale dag, niet de UTC-dag', () => {
    // Een datum laat op de avond mag niet als de volgende dag gelden.
    const laat = new Date(2026, 11, 3, 23, 30)
    expect(vandaagIso(laat)).toBe('2026-12-03')
  })

  it('vergelijkt op volgorde', () => {
    expect(voor('2026-01-01', '2026-01-02')).toBe(true)
    expect(voor('2026-01-02', '2026-01-01')).toBe(false)
    expect(voor('2026-01-01', '2026-01-01')).toBe(false)
  })
})

describe('valtBinnen', () => {
  it('rekent begin- en einddatum mee', () => {
    expect(valtBinnen('2026-01-01', '2026-01-01', '2026-12-31')).toBe(true)
    expect(valtBinnen('2026-12-31', '2026-01-01', '2026-12-31')).toBe(true)
    expect(valtBinnen('2027-01-01', '2026-01-01', '2026-12-31')).toBe(false)
    expect(valtBinnen('2025-12-31', '2026-01-01', '2026-12-31')).toBe(false)
  })

  it('behandelt een lege einddatum als onbepaalde tijd', () => {
    expect(valtBinnen('2099-01-01', '2026-01-01', null)).toBe(true)
  })
})

describe('plusDagen', () => {
  it('rekent over maand- en jaargrenzen', () => {
    expect(plusDagen('2026-12-31', 1)).toBe('2027-01-01')
    expect(plusDagen('2026-02-28', 1)).toBe('2026-03-01')
    expect(plusDagen('2026-01-01', -1)).toBe('2025-12-31')
  })
})

describe('datumNederlands', () => {
  it('schrijft de maand uit', () => {
    expect(datumNederlands('2026-12-03')).toBe('3 december 2026')
    expect(datumNederlands('2026-01-01')).toBe('1 januari 2026')
  })
})
