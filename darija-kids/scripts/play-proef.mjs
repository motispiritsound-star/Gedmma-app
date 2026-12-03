/**
 * Welke proefaanbiedingen staan er bij Google Play, en ze uitzetten.
 *
 * Op 3 december is besloten: geen proefperiode, in geen van beide winkels.
 * Installeren is betalen en daarna gebruiken. Bij Apple is dat klikwerk — daar
 * ligt geen API-sleutel voor App Store Connect — maar bij Google kan het met
 * één regel, en dat scheelt het soort fout dat je pas in de winkel ziet.
 *
 *   npm run playproef              laat zien wat er staat; verandert niets
 *   npm run playproef -- --uit     zet de gevonden proefaanbiedingen uit
 *   npm run playproef -- --aan     zet ze weer aan (de terugweg)
 *
 * Zonder vlag leest hij alleen. Dat is met opzet de standaard: dit script
 * raakt een lopend product waar klanten op zitten, en een commando dat per
 * ongeluk iets uitzet is erger dan een commando dat je twee keer moet typen.
 *
 * ## Wat een proefaanbieding in deze API is
 *
 * Een abonnement heeft **basisplannen** (het jaar, de maand), en een
 * basisplan kan **aanbiedingen** hebben. Een aanbieding bestaat uit fasen, en
 * een gratis proefperiode is een fase waarvan de prijs op `free` staat. Daar
 * herkent dit script ze aan, en niet aan de naam `proef-jaar` of
 * `proef-maand`: een naam is een afspraak en `free` is wat de koper merkt.
 *
 * Een aanbieding uitzetten is niet hetzelfde als hem weggooien. `:deactivate`
 * laat hem staan met status `INACTIVE`, dus je kunt terug met `--aan`. Wie al
 * in een proefperiode zit, houdt die: Google past een aanbieding toe op het
 * moment van afsluiten.
 *
 * ## Wat er in de app voor moet gebeuren: niets
 *
 * `heeftProef` in `src/engine/billing.ts` telt de prijsfasen van het product
 * dat de winkel teruggeeft. Eén fase betekent geen proef, en onbekend telt ook
 * als geen proef. De schermen rekenen dat om naar `proefDagen`, die nul kan
 * zijn, en `geenproef.test.ts` bewaakt in zes talen dat er dan nergens nog
 * gratis dagen staan. De tekst in de app volgt de console dus vanzelf.
 *
 * De sleutel is dezelfde als bij `npm run play`: het serviceaccount uit Google
 * Cloud. Hij hoort niet in deze repo — het is een wachtwoord in bestandsvorm.
 */
import { leesSleutel, SCOPES, tokenOfStop } from './lib/play.mjs'
import { faseRegel, isProef } from './lib/proefvorm.mjs'

const APP = 'app.darijaforkids.learn'
const API = 'https://androidpublisher.googleapis.com/androidpublisher/v3'

const arg = (naam) => process.argv.includes(`--${naam}`)
const UIT = arg('uit')
const AAN = arg('aan')

if (UIT && AAN) {
  console.error('\n--uit en --aan sluiten elkaar uit: kies er een.\n')
  process.exit(1)
}

const sleutelPad = process.argv.indexOf('--sleutel')
const sleutel = leesSleutel(sleutelPad > 0 ? process.argv[sleutelPad + 1] : null)
const bewijs = await tokenOfStop(sleutel, SCOPES.uitgeven)

/**
 * Eén verzoek. Een 404 is hier een antwoord en geen fout: een basisplan
 * zonder aanbiedingen bestaat gewoon.
 */
async function api(pad, methode = 'GET') {
  const antwoord = await fetch(`${API}${pad}`, {
    method: methode,
    headers: { authorization: `Bearer ${bewijs}`, 'content-type': 'application/json' },
    body: methode === 'POST' ? '{}' : undefined,
  })
  const tekst = await antwoord.text()
  if (antwoord.status === 404) return null
  if (!antwoord.ok) throw new Error(`${methode} ${pad}\n${tekst}`)
  return tekst ? JSON.parse(tekst) : {}
}

const dik = (s) => `\x1b[1m${s}\x1b[0m`
const geel = (s) => `\x1b[33m${s}\x1b[0m`
const groen = (s) => `\x1b[32m${s}\x1b[0m`

const abo = await api(`/applications/${APP}/subscriptions`)
const abonnementen = abo?.subscriptions ?? []

if (!abonnementen.length) {
  console.error(`\nGeen abonnementen gevonden bij ${APP}.`)
  console.error('Klopt het pakket, en heeft dit serviceaccount leesrechten op')
  console.error('de financiële gegevens? Zie `npm run rechten`.\n')
  process.exit(1)
}

console.log(`\nProefaanbiedingen bij ${APP}\n`)

const proeven = []

for (const a of abonnementen) {
  console.log(dik(a.productId))
  for (const plan of a.basePlans ?? []) {
    console.log(`  basisplan ${plan.basePlanId}  (${plan.state ?? '?'})`)
    const lijst = await api(`/applications/${APP}/subscriptions/${a.productId}/basePlans/${plan.basePlanId}/offers`)
    const aanbiedingen = lijst?.subscriptionOffers ?? []
    if (!aanbiedingen.length) {
      console.log('    geen aanbiedingen')
      continue
    }
    for (const o of aanbiedingen) {
      const fasen = (o.phases ?? []).map(faseRegel).join(' → ') || 'geen fasen'
      const proef = isProef(o)
      const merk = proef ? (o.state === 'ACTIVE' ? geel('  ← proefperiode, staat AAN') : groen('  ← proefperiode, staat uit')) : ''
      console.log(`    ${o.offerId.padEnd(16)} ${String(o.state).padEnd(9)} ${fasen}${merk}`)
      if (proef) proeven.push({ productId: a.productId, basePlanId: plan.basePlanId, offerId: o.offerId, state: o.state })
    }
  }
  console.log('')
}

if (!proeven.length) {
  console.log('Geen gratis proefperiode gevonden. Er valt hier niets uit te zetten.\n')
  process.exit(0)
}

const doel = UIT ? 'ACTIVE' : AAN ? 'INACTIVE' : null
if (!doel) {
  const aanStaand = proeven.filter((p) => p.state === 'ACTIVE')
  console.log(`${proeven.length} proefaanbieding(en), waarvan ${aanStaand.length} aan.`)
  if (aanStaand.length) console.log('\nUitzetten:  npm run playproef -- --uit\n')
  else console.log('\nWeer aanzetten:  npm run playproef -- --aan\n')
  process.exit(0)
}

const teDoen = proeven.filter((p) => p.state === doel)
if (!teDoen.length) {
  console.log(`Er staat niets ${UIT ? 'aan' : 'uit'} om ${UIT ? 'uit' : 'aan'} te zetten.\n`)
  process.exit(0)
}

/*
 * Eerst zeggen wat er gaat gebeuren, dan pas doen. Dit raakt een lopend
 * product; wie dit draait moet in de uitvoer kunnen teruglezen wat er geraakt
 * is, ook als hij er pas een week later naar kijkt.
 */
console.log(`${UIT ? 'Uitzetten' : 'Aanzetten'}:`)
for (const p of teDoen) console.log(`  ${p.productId} → ${p.basePlanId} → ${p.offerId}`)
console.log('')

for (const p of teDoen) {
  const pad = `/applications/${APP}/subscriptions/${p.productId}/basePlans/${p.basePlanId}/offers/${p.offerId}:${UIT ? 'deactivate' : 'activate'}`
  const uit = await api(pad, 'POST')
  console.log(`  ${p.offerId.padEnd(16)} → ${uit?.state ?? '?'}`)
}

console.log('')
console.log('Dit werkt meteen door; er is geen edit om te committen.')
console.log('Wie al in een proefperiode zit, houdt die: Google past een aanbieding')
console.log('toe op het moment van afsluiten.')
/*
 * En de controle die de console niet kan geven. Dit is dezelfde reden als bij
 * stap 4 in docs/STAND.md: de console zegt wat er ingesteld is, het
 * aankoopvenster zegt wat de koper leest.
 */
console.log('\nKijk het na op een telefoon: open de app uit de winkel, ga naar het')
console.log('abonnementsscherm, en lees het aankoopvenster van Google zelf.')
console.log('Staat daar geen gratis dag meer? Dan klopt het.\n')
