import { describe, expect, it } from 'vitest'
import { STATUSSEN, TOEGESTANE_OVERGANGEN, magOvergaan } from './status.ts'
import type { Status } from './types.ts'

describe('de statusmachine', () => {
  it('laat de normale route van concept naar gepubliceerd toe', () => {
    expect(magOvergaan('concept', 'rechtencontrole')).toBe(true)
    expect(magOvergaan('rechtencontrole', 'inhoudelijke_beoordeling')).toBe(true)
    expect(magOvergaan('inhoudelijke_beoordeling', 'goedgekeurd')).toBe(true)
    expect(magOvergaan('goedgekeurd', 'gepubliceerd')).toBe(true)
  })

  it('laat stappen niet overslaan', () => {
    expect(magOvergaan('concept', 'gepubliceerd')).toBe(false)
    expect(magOvergaan('concept', 'goedgekeurd')).toBe(false)
    expect(magOvergaan('rechtencontrole', 'gepubliceerd')).toBe(false)
    expect(magOvergaan('inhoudelijke_beoordeling', 'gepubliceerd')).toBe(false)
  })

  it('bereikt gepubliceerd alleen vanuit goedgekeurd of tijdelijk verborgen', () => {
    const vanaf = STATUSSEN.filter((s) => magOvergaan(s, 'gepubliceerd'))
    expect(vanaf).toEqual(['goedgekeurd', 'tijdelijk_verborgen'])
  })

  it('kan altijd terug naar afwijzen, behalve als dat al zo is', () => {
    for (const status of STATUSSEN) {
      if (status === 'afgewezen') continue
      expect(magOvergaan(status, 'afgewezen')).toBe(true)
    }
  })

  it('kan een gepubliceerde video tijdelijk verbergen en daarna weer online zetten', () => {
    expect(magOvergaan('gepubliceerd', 'tijdelijk_verborgen')).toBe(true)
    expect(magOvergaan('tijdelijk_verborgen', 'gepubliceerd')).toBe(true)
  })

  it('zet rechten_verlopen nooit als doel: die status wordt berekend', () => {
    const naarVerlopen = STATUSSEN.filter((s) => magOvergaan(s, 'rechten_verlopen'))
    expect(naarVerlopen).toEqual([])
  })

  it('staat geen overgang naar zichzelf toe', () => {
    for (const status of STATUSSEN) {
      expect(magOvergaan(status, status)).toBe(false)
    }
  })

  it('kent voor elke status een regel, zodat er geen gat in het schema zit', () => {
    for (const status of STATUSSEN) {
      expect(TOEGESTANE_OVERGANGEN[status]).toBeDefined()
    }
    const genoemd = new Set<Status>()
    for (const doelen of Object.values(TOEGESTANE_OVERGANGEN)) {
      for (const doel of doelen) genoemd.add(doel)
    }
    for (const doel of genoemd) {
      expect(STATUSSEN).toContain(doel)
    }
  })
})
