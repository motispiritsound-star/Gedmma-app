/**
 * Het lezen van een abonnementsaanbieding uit Google Play.
 *
 * `npm run playproef` haalt de aanbiedingen op en kan ze uitzetten. Het
 * ophalen is van hier niet na te rekenen — daar hoort een sleutel bij — maar
 * het lezen wel, en dat is precies waar het gevaar zit: dit script zet iets
 * uit bij een lopend product. Leest het een aanbieding verkeerd, dan gaat
 * ofwel de proefperiode niet uit, ofwel er gaat een kórting uit die niemand
 * bedoeld had.
 *
 * Drie dingen gaan hier makkelijk mis:
 *
 *   1. `free` is in deze API een **leeg object**, geen `true`. Wie op
 *      `=== true` toetst vindt nooit een proefperiode; wie op waarheid toetst
 *      heeft geluk, want `{}` is waar. Alleen `!== undefined` is het expres.
 *   2. Een aanbieding kan gratis zijn zonder dat er `proef` in de naam staat,
 *      en `proef` heten zonder gratis te zijn. De naam is een afspraak tussen
 *      mensen; `free` is wat de koper merkt.
 *   3. `otherRegionsConfig` staat náást `regionalConfigs` en draagt alles wat
 *      niet per land is geregeld. Een proefperiode die alleen daar staat is
 *      net zo gratis.
 */
import { describe, expect, it } from 'vitest'
import { faseRegel, isProef, type Aanbieding, type Fase } from '../../scripts/lib/proefvorm.mjs'

const GRATIS: Fase = { duration: 'P3D', regionalConfigs: [{ regionCode: 'NL', free: {} }] }
const JAAR: Fase = { duration: 'P1Y', regionalConfigs: [{ regionCode: 'NL', price: { currencyCode: 'EUR', units: '59' } }] }

describe('een proefperiode herkennen', () => {
  it('ziet een fase met free', () => {
    expect(isProef({ offerId: 'proef-jaar', phases: [GRATIS, JAAR] })).toBe(true)
  })

  it('ziet er ook een die alleen in otherRegionsConfig staat', () => {
    expect(isProef({ phases: [{ duration: 'P7D', otherRegionsConfig: { free: {} } }] })).toBe(true)
  })

  it('en noemt een korting geen proefperiode', () => {
    const korting: Fase = { duration: 'P1Y', regionalConfigs: [{ regionCode: 'NL', price: { currencyCode: 'EUR', units: '29' } }] }
    expect(isProef({ offerId: 'proef-jaar', phases: [korting] })).toBe(false)
  })

  /*
   * De naam is geen bewijs, in geen van beide richtingen. Dit is de toets die
   * het script behoedt voor het uitzetten van de verkeerde aanbieding.
   */
  it('kijkt naar de prijs en niet naar de naam', () => {
    expect(isProef({ offerId: 'zomerkorting', phases: [GRATIS] })).toBe(true)
    expect(isProef({ offerId: 'proef-maand', phases: [JAAR] })).toBe(false)
  })

  it('valt niet om op een aanbieding zonder fasen', () => {
    expect(isProef({ offerId: 'leeg' })).toBe(false)
    expect(isProef({ offerId: 'leeg', phases: [] })).toBe(false)
    expect(isProef(null)).toBe(false)
    expect(isProef(undefined)).toBe(false)
  })

  /*
   * De valkuil uit punt 1, als toets. Zou `free` ooit als `true` of als `{}`
   * binnenkomen, dan moet het allebei werken; `false` bestaat in deze API
   * niet, maar een veld dat er niet is wel.
   */
  it('leest free als aanwezigheid en niet als waarde', () => {
    expect(isProef({ phases: [{ regionalConfigs: [{ free: {} }] }] })).toBe(true)
    expect(isProef({ phases: [{ regionalConfigs: [{ price: { currencyCode: 'EUR', units: '0' } }] }] })).toBe(false)
  })
})

describe('een fase opschrijven', () => {
  it('zet GRATIS bij een gratis fase', () => {
    expect(faseRegel(GRATIS)).toBe('P3D GRATIS')
  })

  it('zet het bedrag bij een betaalde fase', () => {
    expect(faseRegel(JAAR)).toBe('P1Y EUR 59.00')
  })

  it('telt de herhaling mee als die er is', () => {
    expect(faseRegel({ ...JAAR, recurrenceCount: 3 })).toBe('P1Y EUR 59.00 ×3')
  })

  it('en houdt het leesbaar als er niets bruikbaars in staat', () => {
    expect(faseRegel({})).toBe('? korting')
    expect(faseRegel(null)).toBe('? korting')
  })
})

describe('de twee aanbiedingen die er nu staan', () => {
  /*
   * Zoals `docs/STAND.md` ze beschrijft: drie dagen gratis bij allebei de
   * producten. Dit is de vorm waar het script `--uit` op moet aanslaan, en
   * de reden dat deze toets bestaat is dat hij daarna iets uitzet.
   */
  const proefJaar: Aanbieding = {
    offerId: 'proef-jaar',
    basePlanId: 'jaar',
    state: 'ACTIVE',
    phases: [{ duration: 'P3D', regionalConfigs: [{ regionCode: 'NL', free: {} }] }],
  }
  const proefMaand: Aanbieding = { ...proefJaar, offerId: 'proef-maand', basePlanId: 'maand' }

  it('slaan allebei aan', () => {
    expect(isProef(proefJaar)).toBe(true)
    expect(isProef(proefMaand)).toBe(true)
  })

  it('en lezen als drie dagen gratis', () => {
    expect(proefJaar.phases!.map(faseRegel)).toEqual(['P3D GRATIS'])
  })
})
