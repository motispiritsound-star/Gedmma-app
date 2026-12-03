/**
 * De releasetekst in het blok dat Play Console wil hebben.
 *
 * Play heeft per taal een apart veld, maar ook een knop om ze alle zes in één
 * keer te plakken. Dat veld wil ze in deze vorm:
 *
 *   <en-US>
 *   ...
 *   </en-US>
 *
 * Hier stonden ze in `store/wat-is-nieuw-<versie>.md` als markdown met koppen,
 * en dat is de goede plek om ze te schrijven en na te lezen -- maar niet de
 * vorm die je plakt. Dat verschil werd met de hand overbrugd, en met de hand
 * overbruggen betekent dat er een taal uitvalt of dat er een regeleinde in
 * blijft staan waar Play een spatie verwacht.
 *
 *   npm run nieuwsblok                   de hoogste versie waar een tekst voor is
 *   npm run nieuwsblok -- --versie 1.6   een bepaalde versie
 *   npm run nieuwsblok -- --orde nl      Nederlands eerst in plaats van Engels
 *
 * De volgorde is die van Play's eigen veld: `en-US` bovenaan. Dat is niet de
 * volgorde van de repo (waar `nl` voorop staat, want daar wordt in geschreven),
 * en dat is met opzet: wie plakt, plakt in Play.
 *
 * Regeleinden binnen een tekst worden spaties. In de markdown staan ze om de
 * regel op tachtig tekens te houden; in Play zijn het harde regeleinden in een
 * veld van 500 tekens, en dan telt elk wit teken mee.
 */
import { readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MAX, nieuwsVoor, teLang } from './lib/nieuws.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const arg = (naam, terugval = null) => {
  const i = process.argv.indexOf(`--${naam}`)
  return i > -1 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : terugval
}

/** De volgorde waarin Play de talen in dat ene veld zet. */
const PLAY_ORDE = ['en-US', 'de-DE', 'es-ES', 'fr-FR', 'it-IT', 'nl-NL']
/** En de volgorde van dit project, voor wie liever in het Nederlands begint. */
const EIGEN_ORDE = ['nl-NL', 'fr-FR', 'de-DE', 'es-ES', 'it-IT', 'en-US']

/** De hoogste versie waar een releasetekst voor bestaat. */
function hoogsteTekst() {
  const alsGetal = (n) => n.split('.').map(Number).reduce((a, b) => a * 1000 + b, 0)
  const namen = readdirSync(path.join(ROOT, 'store'))
    .map((n) => n.match(/^wat-is-nieuw-(\d+\.\d+)\.md$/)?.[1])
    .filter((n) => n !== undefined)
  if (!namen.length) return null
  return namen.sort((a, b) => alsGetal(b) - alsGetal(a))[0]
}

const versie = arg('versie') ?? hoogsteTekst()
if (!versie) {
  console.error(`\nIn ${path.join(ROOT, 'store')} staat geen bestand dat`)
  console.error('"wat-is-nieuw-" heet met een versienummer erachter, zoals')
  console.error('wat-is-nieuw-1.6.md. Schrijf die eerst; dit script leest hem.\n')
  process.exit(1)
}

let notities
try {
  notities = nieuwsVoor(ROOT, versie)
} catch (fout) {
  console.error(`\n${fout.message}\n`)
  process.exit(1)
}

if (!notities.length) {
  console.error(`\nGeen teksten gevonden in store/wat-is-nieuw-${versie}.md.`)
  console.error('Staan de koppen erin als "## nl-NL"?\n')
  process.exit(1)
}

const orde = arg('orde', 'play') === 'nl' ? EIGEN_ORDE : PLAY_ORDE
const op = new Map(notities.map((n) => [n.language, n.text]))

/* Een taal die in de orde staat maar niet in het bestand is een gat, en een
 * taal die in het bestand staat maar niet in de orde zou stil wegvallen.
 * Allebei melden, en allebei naar stderr -- dan kun je de uitvoer blind
 * doorsluizen naar het klembord zonder dat er een waarschuwing in meeglipt. */
const mist = orde.filter((t) => !op.has(t))
const extra = [...op.keys()].filter((t) => !orde.includes(t))

for (const taal of orde) {
  if (!op.has(taal)) continue
  // Regeleinden uit de markdown worden spaties: Play telt ze mee tot 500.
  const tekst = op.get(taal).replace(/\s*\n\s*/g, ' ').trim()
  console.log(`<${taal}>`)
  console.log(tekst)
  console.log(`</${taal}>`)
}

console.error(`\nversie ${versie} — tekens per taal, van de ${MAX} die Play toestaat:`)
for (const taal of orde) {
  if (!op.has(taal)) continue
  const n = op.get(taal).replace(/\s*\n\s*/g, ' ').trim().length
  console.error(`  ${taal}  ${String(n).padStart(4)}`)
}
if (mist.length) console.error(`\nGEEN TEKST voor: ${mist.join(', ')}`)
if (extra.length) console.error(`\nStaat wel in het bestand maar niet in de volgorde: ${extra.join(', ')}`)

const telang = teLang(notities)
if (telang.length) {
  console.error(`\nTe lang voor Play (${MAX} tekens):`)
  for (const n of telang) console.error(`  ${n.language}  ${n.text.length}`)
  process.exit(1)
}
if (mist.length) process.exit(1)
