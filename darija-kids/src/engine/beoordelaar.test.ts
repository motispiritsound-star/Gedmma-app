/**
 * De omweg om de betaalmuur, en de grenzen eraan.
 *
 * Op 8 december is 1.6 door Google Play afgewezen omdat de beoordelaar
 * nergens binnenkwam. De omweg die daarop volgde is een code, en een code in
 * een app die verder alles dichthoudt verdient toetsen die drie dingen
 * vastleggen: dat hij werkt, dat hij niet per ongeluk werkt, en dat hij niet
 * stilletjes uit de pas loopt met wat er in de Play Console staat.
 *
 * Dat laatste is geen bijzaak maar de oorzaak van de afwijzing zelf. In
 * `docs/PLAY.md` stond een instructie voor de beoordelaar die onuitvoerbaar
 * was — hij leunde op licentietests, en die werken alleen voor accounts die je
 * zelf opgeeft. Niemand merkte dat, want geen enkele toets las die tekst. Nu
 * wel.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { BEOORDELAARSCODE, isBeoordelaarsCode } from './beoordelaar'
import { wisselCodeIn } from './billing'
import {
  getState, lessonBehindPaywall, letterOpSlot, magLeren, setState, toegang,
  unitBehindPaywall, woordOpSlot,
} from './store'
import { LESSONS, UNITS } from '../content/curriculum'

beforeEach(() => setState({ lessons: {} as never, unlocked: false, beoordelaar: false }))

/*
 * Welke code hier getoetst wordt.
 *
 * De echte komt bij het bouwen van de schijf, want deze repository is
 * openbaar — zie `beoordelaar.ts` en `vite.config.ts`. Op een machine die
 * alleen toetst staat dat bestand er niet, en daarom geeft `vite.config.ts`
 * onder vitest een vaste neppe code terug. Wat hieronder wordt nagelopen is
 * dus het gedrag, niet welke tekens de echte code heeft.
 */

describe('de code herkennen', () => {
  it('neemt hem zoals hij geschreven staat', () => {
    expect(isBeoordelaarsCode(BEOORDELAARSCODE)).toBe(true)
  })

  /*
   * Een beoordelaar typt hem over uit een tekstveld. Struikelen op een
   * vergeten streepje of op kleine letters levert dezelfde afwijzing nog een
   * keer op, en dan is er een week voorbij.
   */
  it('en ook met kleine letters, zonder streepjes of met spaties', () => {
    expect(isBeoordelaarsCode(BEOORDELAARSCODE.toLowerCase())).toBe(true)
    expect(isBeoordelaarsCode(BEOORDELAARSCODE.replace(/-/g, ''))).toBe(true)
    expect(isBeoordelaarsCode(BEOORDELAARSCODE.replace(/-/g, ' '))).toBe(true)
    expect(isBeoordelaarsCode(` ${BEOORDELAARSCODE} `)).toBe(true)
  })

  it('maar niet iets dat er alleen op lijkt', () => {
    expect(isBeoordelaarsCode('')).toBe(false)
    expect(isBeoordelaarsCode(null)).toBe(false)
    expect(isBeoordelaarsCode(undefined)).toBe(false)
    expect(isBeoordelaarsCode(BEOORDELAARSCODE.slice(0, -1))).toBe(false)
    expect(isBeoordelaarsCode(`${BEOORDELAARSCODE}X`)).toBe(false)
    expect(isBeoordelaarsCode('UNLOCK')).toBe(false)
  })

  /*
   * Niet te raden, en niet per ongeluk te typen. Twintig tekens uit een
   * alfabet zonder I, O, 0 en 1 — die vier worden bij het overtypen door
   * elkaar gehaald, en een code die daarop vastloopt is een code die niet
   * werkt op het enige moment dat hij moet werken.
   */
  /*
   * Of de écht gebruikte code uit de goede tekens bestaat, kan hier niet
   * nagelopen worden: die staat op de schijf van wie bouwt en niet in deze
   * repository. `npm run reviewtekst` kijkt dat na op de machine waar hij wél
   * ligt. Wat hier overblijft is de lengte, en dat is de eis die een lege of
   * slordig korte waarde tegenhoudt.
   */
  it('is lang genoeg om niet te raden te zijn', () => {
    const kaal = BEOORDELAARSCODE.replace(/-/g, '')
    expect(kaal.length, 'korter dan twintig tekens is te raden').toBeGreaterThanOrEqual(20)
  })

  /**
   * En zonder code gaat er niets open.
   *
   * Dit is de regel die een vergeten `reviewcode.txt` onschadelijk maakt.
   * Bouwt iemand zonder dat bestand, dan is de code leeg — en zonder deze
   * grens zou een leeg veld plus de knop de hele cursus openzetten, bij
   * iedereen. Een vergeten bestand mag een beoordeling kosten; het mag nooit
   * het product kosten.
   */
  it('en een lege of te korte code opent niets', () => {
    vi.stubEnv('VITE_REVIEWCODE', '')
    expect(isBeoordelaarsCode('')).toBe(false)
    vi.unstubAllEnvs()
  })
})

describe('wat de code opent', () => {
  it('zet de vlag en opent de hele cursus', () => {
    expect(magLeren(getState())).toBe(false)

    wisselCodeIn(BEOORDELAARSCODE)

    const s = getState()
    expect(s.beoordelaar).toBe(true)
    expect(toegang(s)).toBe(true)
    expect(magLeren(s)).toBe(true)
    for (const les of LESSONS) expect(lessonBehindPaywall(les.id, s), les.id).toBe(false)
    for (const unit of UNITS) expect(unitBehindPaywall(unit.id, s), unit.id).toBe(false)
    expect(woordOpSlot('salam', s)).toBe(false)
    expect(letterOpSlot('alif', s)).toBe(false)
  })

  it('en raakt `unlocked` niet aan: dat blijft van de winkel', () => {
    wisselCodeIn(BEOORDELAARSCODE)
    expect(getState().unlocked, 'de code mag niet doen alsof er betaald is').toBe(false)
  })

  /**
   * De reden dat dit een eigen veld is.
   *
   * `syncFromStore` in `billing.ts` zet `unlocked` terug op false zodra de
   * winkel bonnen levert waar geen abonnement bij zit — zo gaat een opgezegd
   * abonnement weer dicht, en dat hoort zo. Een omweg die alleen `unlocked`
   * zou zetten, is dus binnen seconden weer weg: precies op het moment dat de
   * winkel antwoordt, en dat is vlak nadat de beoordelaar de app opent.
   *
   * Dit bootst die stap na zonder de winkel: `unlocked` gaat dicht en de
   * toegang hoort te blijven.
   */
  it('overleeft dat de winkel het abonnement dichtzet', () => {
    wisselCodeIn(BEOORDELAARSCODE)
    setState({ unlocked: false, unlockedAt: null })
    expect(toegang(getState()), 'de winkel heeft de omweg weggevaagd').toBe(true)
    expect(magLeren(getState())).toBe(true)
  })

  it('doet niets bij een verkeerde code', () => {
    wisselCodeIn('ZOMAAR-IETS')
    expect(getState().beoordelaar).toBe(false)
    expect(magLeren(getState())).toBe(false)
  })
})

/**
 * En de toets die er bij de vorige inzending niet was.
 *
 * De app en de Play Console moeten dezelfde code dragen. Loopt dat uit de pas,
 * dan typt een beoordelaar iets in dat niet werkt, en dan staat er weer een
 * week stil zonder dat iemand ziet waarom. Dat is in essentie wat er op
 * 8 december gebeurde, alleen was de instructie toen niet verouderd maar van
 * meet af aan onuitvoerbaar.
 */
describe('de code in de app en de code in de consoletekst', () => {
  const SCRIPT = readFileSync(new URL('../../scripts/reviewtekst.mjs', import.meta.url), 'utf8')
  const VITE = readFileSync(new URL('../../vite.config.ts', import.meta.url), 'utf8')
  const PLAY = readFileSync(new URL('../../docs/PLAY.md', import.meta.url), 'utf8')

  /*
   * De tekst voor de console wordt afgedrukt en niet overgetypt, en hij haalt
   * de code uit dezelfde constante als de app. Dat is de hele oplossing voor
   * het uit de pas lopen -- maar alleen zolang hij hem daar ook echt vandaan
   * haalt, en dat is wat hieronder staat.
   */
  it('komen uit dezelfde bron: allebei van reviewcode.txt', () => {
    expect(SCRIPT, 'reviewtekst.mjs leest de code niet van de schijf')
      .toContain('reviewcode.txt')
    expect(VITE, 'vite.config.ts leest de code niet van de schijf')
      .toContain('reviewcode.txt')
    expect(VITE, 'de app leest een andere naam dan het script zet')
      .toContain('VITE_REVIEWCODE')
  })

  it('en de afgedrukte tekst zet de code op een eigen regel', () => {
    expect(SCRIPT, 'de code hoort in de instructie te staan').toMatch(/\$\{code\}/)
  })

  /*
   * En de oude instructie mag niet terugkomen. Licentietests werken alleen
   * voor accounts die je zelf opgeeft; het account van Google's beoordelaar is
   * onbekend. Een tekst die daarop leunt, is een afwijzing met vertraging.
   */
  it('en de afgedrukte instructie vraagt de beoordelaar niets te kopen', () => {
    const instructie = SCRIPT.slice(SCRIPT.indexOf('const tekst = `'))
    expect(instructie.toLowerCase(), 'de beoordelaar mag niets hoeven kopen')
      .not.toMatch(/complete a test purchase|licence testing|license testing|payment method is needed\b(?! and nothing)/)
  })

  /**
   * En de instructie staat niet twee keer.
   *
   * Hier lag de fout van de vorige ronde: de tekst stond uitgeschreven in
   * `docs/PLAY.md`, en een uitgeschreven tekst veroudert zonder dat iemand het
   * merkt. Hij hoort nu uit `npm run reviewtekst` te komen. Een plakblok in
   * die paragraaf is dus een tweede waarheid, en die hoort er niet te zijn.
   *
   * De Nederlandse uitleg eromheen mag de oude, foute zin wél citeren — daar
   * staat juist waarom hij fout was. Daarom kijkt dit naar het plakblok en
   * niet naar de lopende tekst.
   */
  it('en staat in docs/PLAY.md niet nog een keer uitgeschreven', () => {
    const blok = PLAY.slice(PLAY.indexOf('### App-toegang'))
    const stuk = blok.slice(0, blok.indexOf('### Advertenties'))
    expect(stuk, 'de paragraaf hoort naar het commando te wijzen').toContain('npm run reviewtekst')
    /*
     * Een blok met een PowerShell-opdracht mag hier wél staan -- dat is een
     * commando en geen tweede waarheid. Wat er niet mag staan is de Engelse
     * instructie zelf, want die hoort uit `npm run reviewtekst` te komen.
     * Daarom wordt op een zin uit die instructie gezocht en niet op een hek.
     */
    expect(stuk, 'de instructie hoort uit het commando te komen, niet hieruit')
      .not.toContain('Install and open the app')
    expect(stuk, 'ook geen stuk van de instructie').not.toContain('I have a code')
  })
})
