/**
 * Klopt wat de promofilm zegt nog met wat de app verkoopt?
 *
 * `npm run intro` neemt achtentwintig seconden van de echte app op en zet er
 * zes tekstkaarten overheen. Die kaarten staan in `dev/intro.ts` als gewone
 * tekst, per taal, en dat is precies het soort plek waar een getal blijft
 * staan nadat het elders is veranderd.
 *
 * Dat is ook gebeurd. De slotkaart zei in alle zes talen **€ 4,99 per maand**,
 * en die prijs is losgelaten voordat de app ooit in een winkel stond: Apple
 * kent geen € 59,88 als prijspunt, dus het jaar staat in beide winkels op
 * € 59,99 — oftewel € 5,00 per maand. Het staat zo in README.md en zo in
 * `PLANS`. Alleen de film wist het niet, en die film gaat naar de App Store,
 * naar Google Play en naar TikTok. Gevonden op 11 oktober door een beeld uit
 * de opname te vergelijken met `billing.ts`, niet door een test.
 *
 * Daarom deze: de prijs en de getallen op de slotkaart worden hier naast de
 * echte inhoud gelegd. Niet de formulering — die mag per taal anders — maar
 * het bedrag en de aantallen.
 */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { COPY } from '../../dev/intro-copy'
import { planOf } from '../engine/billing'
import { allWords } from '../content/lexicon'
import { ALL_SENTENCES } from '../content/sentences'
import { UNITS } from '../content/curriculum'

const TALEN = Object.keys(COPY.intro)

/** Elke tekst van elke film in elke taal, met zijn herkomst erbij. */
const ALLES = Object.entries(COPY).flatMap(([film, perTaal]) =>
  Object.entries(perTaal).map(([taal, c]) => [film, taal, c] as const))

/** Alleen de cijfers, zodat "€ 5,00" en "5.00 €" hetzelfde opleveren. */
const cijfers = (tekst: string) => (tekst.match(/\d+[.,]\d{2}|\d+/g) ?? []).map((n) => n.replace(',', '.'))

describe('de slotkaart van de promofilm', () => {
  it('noemt zes talen, en geen daarvan ontbreekt', () => {
    expect(TALEN.sort()).toEqual(['de', 'en', 'es', 'fr', 'it', 'nl'])
  })

  /**
   * Het jaarbedrag voorop, de omrekening erachter.
   *
   * Hier stond dat de kaart precies één getal mocht noemen: `perMonth`, de
   * jaarprijs gedeeld door twaalf. Dat is de eis die Apple op build 5 heeft
   * afgewezen -- richtlijn 3.1.2(c): de omgerekende maandprijs mag niet
   * opvallender zijn dan het bedrag dat de winkel afschrijft. In de app is dat
   * gerepareerd en bewaakt (`src/pages/prijsweergave.test.ts`); deze kaart
   * gaat naar dezelfde winkel en stond nog op de oude eis.
   *
   * Dus allebei de bedragen, en het afgeschreven bedrag eerst -- de orde doet
   * hier het werk, want "€ 5,00 per maand (€ 59,99 per jaar)" is dezelfde
   * afwijzing met meer woorden.
   */
  it('noemt het bedrag dat de app echt afschrijft, en pas daarna de omrekening', () => {
    const jaar = cijfers(planOf('jaar').list)
    const perMaand = cijfers(planOf('jaar').perMonth)
    expect(jaar).toEqual(['59.99'])
    expect(perMaand).toEqual(['5.00'])
    for (const [film, taal, c] of ALLES) {
      expect(cijfers(c.price), `${film}/${taal}: ${c.price}`).toEqual([...jaar, ...perMaand])
    }
  })

  it('en noemt nergens een prijs die nergens anders bestaat', () => {
    for (const [film, taal, c] of ALLES) {
      expect(c.price, `${film}/${taal}`).not.toMatch(/4[.,]99/)
    }
  })

  /**
   * En de kaart belooft nergens iets gratis behalve de download.
   *
   * De knop zei "Gratis beginnen", in alle zes de talen, uit de tijd dat de
   * eerste lessen gratis waren. Dat is op 23 november vervallen -- zie de
   * aantekening boven `magLeren` in engine/store.ts -- en het is geen detail:
   * dit is het woord dat het grootst op het laatste beeld staat, en dat beeld
   * gaat als voorvertoning naar de App Store, als promofilm naar Google Play
   * en naar TikTok. Apple 2.3.1 noemt een misleidende prijsbelofte grond voor
   * verwijdering, binnen én buiten de App Store.
   *
   * Geen lijst met toegestane zinnen per taal, want die is bij de eerste
   * herformulering achterhaald en valt dan om op iets wat juist is. De regel
   * is: elk woord voor "gratis" moet in dezelfde ademtocht over downloaden
   * gaan. Staat het ergens anders, dan is het een belofte.
   */
  it('belooft nergens iets gratis behalve de download', () => {
    const gratis = /gratis|gratuit\w*|kostenlos\w*|gratuita|gratuito|free/gi
    const download = /download|t[\u00e9e]l[\u00e9e]charg|herunterladen|descarga|scarica/i
    for (const [film, taal, c] of ALLES) {
      const alles = [c.sub, c.cta, c.price, c.feiten, c.waar ?? '', ...c.lines].join(' \u00b7 ')
      for (const m of alles.matchAll(gratis)) {
        const rond = alles.slice(Math.max(0, m.index - 40), m.index + m[0].length + 40)
        expect(download.test(rond), `${film}/${taal}: "${m[0]}" gaat hier niet over downloaden -- ${rond}`).toBe(true)
      }
    }
  })

  /**
   * Dezelfde drie getallen als op de website, en om dezelfde reden: ze staan
   * er als tekst en de inhoud eronder groeit.
   */
  it('telt de units, woorden en zinnen die er echt zijn', () => {
    const echt = [String(UNITS.length), String(allWords.length), String(ALL_SENTENCES.length)]
    for (const [film, taal, c] of ALLES) {
      expect(cijfers(c.feiten), `${film}/${taal}: ${c.feiten}`).toEqual(echt)
    }
  })

  /*
   * Eén regel per scherm, en de twee films hebben niet evenveel schermen: de
   * winkelfilm zeven, de korte voor WhatsApp en Facebook twee. Staat er een
   * regel te weinig, dan valt er een scherm zonder tekst in beeld; staat er
   * een te veel, dan wordt hij nooit gelezen.
   */
  const SCHERMEN: Record<string, number> = { intro: 7, bonus: 2, spelen: 2, weetje: 2, alfabet: 2, route: 2, onthouden: 2, verzamelen: 2,
    // De routefilm heeft een scherm per unit; een los getal zou verlopen.
    leerpad: UNITS.length, alvast: 3, ontdekken: 3 }

  it('en heeft per taal één regel per scherm', () => {
    for (const [film, taal, c] of ALLES) {
      expect(c.lines, `${film}/${taal}`).toHaveLength(SCHERMEN[film]!)
      for (const regel of c.lines) expect(regel.trim(), `${film}/${taal}`).not.toBe('')
    }
  })

  /* De korte film erft de slotkaart van de winkelfilm, zodat er geen tweede
     plek is waar een prijs kan verouderen -- zie de uitleg in intro-copy.ts. */
  it('laat elke korte film de slotkaart van de winkelfilm erven', () => {
    for (const taal of TALEN) {
      for (const film of ['bonus', 'spelen', 'weetje', 'alfabet', 'route', 'onthouden', 'verzamelen', 'leerpad', 'alvast', 'ontdekken'] as const) {
        expect(COPY[film][taal]!.price, `${film}/${taal}`).toBe(COPY.intro[taal]!.price)
        expect(COPY[film][taal]!.cta, `${film}/${taal}`).toBe(COPY.intro[taal]!.cta)
        expect(COPY[film][taal]!.feiten, `${film}/${taal}`).toBe(COPY.intro[taal]!.feiten)
      }
    }
  })

  it('en geeft elke korte film een eigen ondertitel en eigen regels', () => {
    for (const taal of TALEN) {
      for (const film of ['bonus', 'spelen', 'weetje', 'alfabet', 'route', 'onthouden', 'verzamelen', 'leerpad', 'alvast', 'ontdekken'] as const) {
        expect(COPY[film][taal]!.sub, `${film}/${taal}`).not.toBe(COPY.intro[taal]!.sub)
        expect(COPY[film][taal]!.lines, `${film}/${taal}`).not.toEqual(COPY.intro[taal]!.lines)
      }
      expect(COPY.spelen[taal]!.lines, taal).not.toEqual(COPY.bonus[taal]!.lines)
    }
  })

  /**
   * De tekstkolom mag niet onder de telefoon lopen.
   *
   * In het vierkante formaat staan de woorden links en het toestel rechts, en
   * daar stond de kolom op 540 breed vanaf 340 -- tot 610, terwijl de
   * linkerrand van het toestel op 600 ligt. Tien pixels overlap op papier, en
   * in beeld veel meer, want `lines()` las die breedte helemaal niet: het
   * bijschrift werd op vaste grootte gezet en liep er aan twee kanten uit. Een
   * hele reeks films is zo de deur uit gegaan met een halve zin in beeld.
   *
   * Dit rekent de maten na zonder de filmmachine te starten -- die hangt bij
   * het inladen meteen aan `window`. Alleen de vormen waar tekst en toestel
   * naast elkaar staan; bij `verhaal` en `appstore` staat de tekst erboven en
   * mogen ze elkaar horizontaal overlappen.
   */
  it('keeps the words clear of the phone', () => {
    const bron = readFileSync(new URL('../../dev/intro.ts', import.meta.url), 'utf8')
    const vorm = /(\w+): \{\s*\n\s*w: (\d+), h: (\d+),[\s\S]*?text: \{ cx: (\d+), cy: (\d+), width: (\d+), size: (\d+) \},[\s\S]*?phone: \{ cx: (\d+), cy: (\d+), height: (\d+) \}/g
    const vormen = [...bron.matchAll(vorm)]
    expect(vormen.length, 'vormen gevonden in dev/intro.ts').toBe(4)

    for (const m of vormen) {
      const [naam, w, , tcx, tcy, breedte, , pcx, pcy, hoogte] = m.slice(1).map((v, i) => (i === 0 ? v : Number(v))) as [string, ...number[]]
      // Het toestel is 390 bij 844 en wordt op hoogte geschaald.
      const half = (hoogte! * (390 / 844)) / 2
      const links = tcx! - breedte! / 2
      const rechts = tcx! + breedte! / 2

      expect(links, `${naam}: tekst begint buiten het doek`).toBeGreaterThan(0)
      expect(rechts, `${naam}: tekst loopt het doek uit`).toBeLessThanOrEqual(w!)

      const naastElkaar = Math.abs(tcy! - pcy!) < hoogte! / 2
      if (!naastElkaar) continue
      expect(rechts, `${naam}: de tekstkolom loopt tot onder de telefoon`).toBeLessThanOrEqual(pcx! - half)
    }
  })

  it('measures the caption against the column it has', () => {
    const bron = readFileSync(new URL('../../dev/intro.ts', import.meta.url), 'utf8')
    // `passend` kiest één maat voor alle schermen van een film; zonder die
    // stap staat het ene bijschrift op 60 en het volgende op 44.
    expect(bron).toContain('const maat = passend(ctx, cast.copy.lines, shape.text.size, shape.text.width)')
    expect(bron).not.toMatch(/lines\(ctx, cast\.copy\.lines\[i\] \?\? '', shape\.text\.cx, shape\.text\.cy \+ rise, shape\.text\.size/)
  })
})
