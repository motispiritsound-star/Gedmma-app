/**
 * Zit de app wel echt in de bundel?
 *
 * Twee keer achter elkaar heeft Google de app afgewezen omdat hij niet opende,
 * en beide keren was de bundel zelf leeg. `MainActivity.java` stond niet in de
 * repository — `.gitignore` sloot `android/` uit met een uitzondering op de
 * oude projectnaam — dus elke bouw uit een verse kloon leverde een geldig
 * Android-project zonder app erin. Gradle slaagt, Play keurt goed, en Android
 * sluit af met `ClassNotFoundException` voordat er een letter op het scherm
 * staat.
 *
 * Dezelfde dag bleek er een tweede gat van hetzelfde soort: `cap sync android`
 * vond op Windows één plugin waar de Mac er drie vond, omdat node_modules daar
 * achterliep. Ook stil, ook een bundel die slaagt — alleen trilt de telefoon
 * niet meer en komt de herinnering nooit.
 *
 * Twee controles dus, en ze staan expres op twee momenten: vóór het bouwen
 * (klopt de inschrijving?) en erna (staat de klasse er echt in?). De tweede is
 * de enige die de afwijzing had kunnen tegenhouden.
 */
import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cordovaKlassen, dexNaam, kwijtInDex, pluginklacht, pluginstand, verwachteKlassen } from '../../scripts/lib/plugins.mjs'

const WORTEL = new URL('../../', import.meta.url).pathname
const lees = (pad: string) => readFileSync(new URL(pad, import.meta.url), 'utf8').replace(/\r\n/g, '\n')

/**
 * Heeft `cap sync` hier al gedraaid?
 *
 * De inschrijvingslijst `android/app/src/main/assets/capacitor.plugins.json`
 * is een product van die sync en staat in `android/.gitignore`, dus in een
 * verse kloon bestaat hij niet. De twee helpers lezen hem dan als "geen enkele
 * plugin ingeschreven" -- wat tijdens een bouw precies de bedoeling is, want
 * `maak-aab.mjs` komt daar pas na de sync langs, maar in een kloon zonder sync
 * drie plugins als vermist aanwijst die er gewoon zijn.
 *
 * Dat is op 11 oktober gebeurd: de hele testbundel liep rood in een verse
 * container, met een melding over ontbrekende plugins die er alle drie in
 * zaten. Een test die iets beweert over een bestand dat er niet hoeft te zijn,
 * meldt niet wat er mis is -- hij meldt dat er niet gebouwd is. Dus zeggen we
 * dat ook en slaan die beweringen over, in plaats van ze te verzwakken: zodra
 * de sync wel gedraaid heeft tellen ze weer volledig mee. Wat zonder sync ook
 * te controleren valt, blijft onvoorwaardelijk.
 */
const gesynct = existsSync(join(WORTEL, 'android', 'app', 'src', 'main', 'assets', 'capacitor.plugins.json'))

const aab = lees('../../scripts/maak-aab.mjs')
const watzitin = lees('../../scripts/watzitin.mjs')

describe('welke plugins horen erin', () => {
  /**
   * Niet op naam: `@capacitor/core` heet ook `@capacitor/...` en is geen
   * plugin. Het veld `capacitor` in de package.json van het pakket zelf is wat
   * `cap sync` gebruikt, dus dat gebruiken wij ook.
   */
  it('herkent een plugin aan het veld waar cap sync op afgaat', () => {
    const { verwacht } = pluginstand(WORTEL, 'android')
    expect(verwacht).toContain('@capacitor/app')
    expect(verwacht).toContain('@capacitor/haptics')
    expect(verwacht).toContain('@capacitor/local-notifications')
    expect(verwacht).not.toContain('@capacitor/core')
  })

  /**
   * Deze helft kan altijd: of een pakket in node_modules staat weet je zonder
   * dat er iets gebouwd is.
   */
  it('en in deze werkmap staan ze allemaal in node_modules', () => {
    expect(pluginstand(WORTEL, 'android').nietGeinstalleerd).toEqual([])
  })

  it.skipIf(!gesynct)('en na een cap sync zijn ze ook ingeschreven in de bundel', () => {
    expect(pluginstand(WORTEL, 'android').ontbreekt).toEqual([])
    expect(pluginklacht(WORTEL, 'android')).toBeNull()
  })
})

describe('welke klassen horen erin', () => {
  it('de app zelf, uit de naamruimte en het manifest samen', () => {
    const klassen = verwachteKlassen(WORTEL)
    const ik = klassen.find((k) => k.wat === 'de app zelf')
    expect(ik?.klasse).toBe('app.darijaforkids.learn.MainActivity')
  })

  it.skipIf(!gesynct)('en elke ingeschreven plugin', () => {
    const klassen = verwachteKlassen(WORTEL).map((k) => k.wat)
    expect(klassen).toContain('@capacitor/haptics')
    expect(klassen).toContain('@capacitor/local-notifications')
  })

  /** In een dex staat `app.x.Y` als `Lapp/x/Y;`. Letterlijk, als tekst. */
  it('zoekt op de vorm waarin een dex de naam opschrijft', () => {
    expect(dexNaam('app.darijaforkids.learn.MainActivity')).toBe('Lapp/darijaforkids/learn/MainActivity;')
  })

  it('en vindt wat er niet in staat', () => {
    const klassen = verwachteKlassen(WORTEL)
    const zonderDeApp = Buffer.from(
      klassen
        .slice(1)
        .map((k) => dexNaam(k.klasse))
        .join('\u0000'),
    )
    const kwijt = kwijtInDex(zonderDeApp, klassen)
    expect(kwijt).toHaveLength(1)
    expect(kwijt[0].wat).toBe('de app zelf')

    const alles = Buffer.from(klassen.map((k) => dexNaam(k.klasse)).join('\u0000'))
    expect(kwijtInDex(alles, klassen)).toEqual([])
  })
})

describe('de controle vóór het bouwen', () => {
  it('staat in het bouwscript', () => {
    expect(aab).toContain("import { pluginklacht } from './lib/plugins.mjs'")
    expect(aab).toMatch(/const klacht = pluginklacht\(ROOT, 'android'\)/)
  })

  /**
   * Vóór Gradle, niet erna — anders wacht je eerst een paar minuten voor niets.
   *
   * De ondergrens erbij: `indexOf` geeft −1 als het er niet staat, en −1 is
   * altijd kleiner dan wat dan ook. Zonder die regel slaagt deze test ook als
   * de controle helemaal weg is.
   */
  it('en wel vóór Gradle begint', () => {
    const controle = aab.indexOf('pluginklacht(ROOT')
    const gradle = aab.indexOf('execFileSync(programma')
    expect(controle).toBeGreaterThan(0)
    expect(gradle).toBeGreaterThan(0)
    expect(controle).toBeLessThan(gradle)
  })

  it('en breekt af, want een halve bundel is erger dan geen', () => {
    const blok = aab.slice(aab.indexOf('const klacht = pluginklacht'), aab.indexOf('const nieuwsteBron'))
    expect(blok).toContain('process.exit(1)')
  })
})

describe('de controle ná het bouwen', () => {
  it('leest de dex uit de bundel', () => {
    expect(watzitin).toMatch(/classes\\d\*\\\.dex/)
    expect(watzitin).toContain('kwijtInDex(dex, verwacht)')
  })

  it('en weigert een bundel zonder native code', () => {
    const blok = watzitin.slice(watzitin.indexOf('if (kwijt.length) {'))
    expect(blok).toContain('process.exit(1)')
    expect(blok).toContain('ClassNotFoundException')
  })

  /**
   * Een bundel zonder dex is geen bundel van deze app. Dat moet afbreken
   * voordat er iets over het javascript gezegd wordt, want dat zegt niets over
   * of de app opent.
   */
  it('en een bundel zonder enige dex ook', () => {
    expect(watzitin).toContain('Er zit geen enkele classes.dex in deze bundel.')
    const dex = watzitin.indexOf('dexNamen.length')
    const js = watzitin.indexOf('const jsNamen')
    expect(dex).toBeGreaterThan(0)
    expect(js).toBeGreaterThan(0)
    expect(dex).toBeLessThan(js)
  })
})

/**
 * De Cordova-plugin, die in geen van beide lijsten stond.
 *
 * Capacitor kent twee soorten plugins. `capacitor.plugins.json` draagt alleen
 * de Capacitor-soort; een Cordova-plugin wordt in een apart gradle-project
 * gezet en in `res/xml/config.xml` ingeschreven, en dat bestand staat niet in
 * de repository — `cap sync` maakt het.
 *
 * Daardoor keek `npm run watzitin` op 3 december langs `cordova-plugin-purchase`
 * heen: vier vinkjes, en geen woord over de aankoopmodule. Juist die plugin is
 * waar 1.6 om draait. Zonder hem krijgt élke gebruiker "de winkel is niet te
 * bereiken" op het eerste scherm, en met een betaalmuur bij de download is dat
 * een app die niemand kan gebruiken — een bundel die bouwt, installeert, start
 * en niets doet.
 *
 * De plugin draagt zijn eigen antwoord in `node_modules/<naam>/plugin.xml`.
 */
describe('de Cordova-plugins', () => {
  const WORTEL = new URL('../../', import.meta.url).pathname

  it('vindt de aankoopmodule en zijn klasse', () => {
    const gevonden = cordovaKlassen(WORTEL)
    expect(gevonden).toContainEqual({ wat: 'cordova-plugin-purchase', klasse: 'cc.fovea.PurchasePlugin' })
  })

  /*
   * De toets die ertoe doet: de betaalmuur hangt hieraan, dus de lijst waar
   * `watzitin` de dex mee afzoekt moet hem bevatten. Valt dit om, dan
   * controleert de bundelcheck de belangrijkste plugin van de app niet.
   */
  it('en die klasse staat in de lijst die de bundel controleert', () => {
    const klassen = verwachteKlassen(WORTEL).map((v) => v.klasse)
    expect(klassen, 'de aankoopmodule wordt niet in de bundel gecontroleerd').toContain('cc.fovea.PurchasePlugin')
  })

  it('zet elke klasse maar een keer in de lijst', () => {
    const klassen = verwachteKlassen(WORTEL).map((v) => v.klasse)
    expect(klassen.length).toBe(new Set(klassen).size)
  })

  it('leest de klasse uit het android-blok en niet uit dat van ios', () => {
    // De plugin heeft ook een <platform name="ios">; die klasse hoort hier niet.
    for (const { klasse } of cordovaKlassen(WORTEL)) {
      expect(klasse, `${klasse} ziet eruit als een iOS-klasse`).not.toMatch(/^[A-Z]/)
    }
  })
})
