/**
 * De tekst voor het veld *App-toegang* in de Play Console, met de code erin.
 *
 * Op 8 december is 1.6 afgewezen omdat de beoordelaar nergens binnenkwam. De
 * tekst die toen in `docs/PLAY.md` stond vroeg hem een testaankoop te doen en
 * leunde op licentietests, en die werken alleen voor accounts die je zelf
 * opgeeft. Onuitvoerbaar, en niemand merkte het, want een tekst in een
 * document wordt door niets nagerekend.
 *
 * Daarom drukt dit script hem af in plaats van dat je hem overtypt. De code
 * komt van dezelfde plek op je schijf die `vite.config.ts` bij het bouwen
 * inleest, dus de instructie en de app kunnen niet uit de pas lopen. In de
 * repository staat hij niet: die is openbaar.
 *
 *   npm run reviewtekst
 *
 * Plak wat eruit komt in Play Console bij **App-inhoud → App-toegang → Alle of
 * een deel van mijn app is beperkt → Overige instructies**. Gebruikersnaam en
 * wachtwoord laat je leeg: die bestaan in deze app niet.
 */
import { existsSync, readFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/**
 * Waar de code staat: op de schijf, niet in de repository.
 *
 * Dezelfde map als de ondertekensleutel en `play-api.json`. Deze repository is
 * openbaar, en een code die erin staat is met \u00e9\u00e9n zoekopdracht te vinden en
 * staat daarna voor altijd in de geschiedenis. `vite.config.ts` leest hetzelfde
 * bestand bij het bouwen; dit script leest het om de instructie af te drukken,
 * zodat die twee niet uit elkaar kunnen lopen.
 */
const PLEKKEN = [
  path.join(os.homedir(), 'Documents', 'Darijaforkids-sleutel', 'reviewcode.txt'),
  path.join(ROOT, 'reviewcode.txt'),
]

function leesCode() {
  for (const plek of PLEKKEN) {
    if (!existsSync(plek)) continue
    try {
      const inhoud = readFileSync(plek, 'utf8').trim()
      if (inhoud) return inhoud
    } catch {
      /* onleesbaar is hetzelfde als afwezig */
    }
  }
  console.error('\nGeen beoordelaarscode gevonden. Gezocht op:')
  for (const plek of PLEKKEN) console.error(`  ${plek}`)
  console.error('')
  console.error('Zet er een bestand neer met de code erin, op \u00e9\u00e9n regel. Verzin hem')
  console.error('niet zelf uit je hoofd: twintig tekens uit A-Z en 2-9, zonder I, O,')
  console.error('0 en 1, want die worden bij het overtypen verwisseld.')
  console.error('')
  console.error('Dit bestand hoort NIET in git. .gitignore houdt het tegen, en')
  console.error('src/site/sleutels.test.ts valt om als het er toch in belandt.')
  console.error('Bewaar het zoals je play-api.json bewaart: raak je het kwijt, dan')
  console.error('moet er een nieuwe code komen en een nieuwe bundel.\n')
  process.exit(1)
}

const code = leesCode()

/*
 * De kwaliteit van de code nakijken, hier en niet in een toets.
 *
 * De toetsen draaien op machines waar `reviewcode.txt` niet staat, dus zij
 * kunnen alleen het gedrag nalopen. Dit script draait juist wél op de machine
 * waar de echte code ligt, en dit is het moment waarop iemand hem uit de
 * console plakt: dan is het goedkoop om te melden dat hij te kort is of
 * tekens draagt die bij het overtypen verwisseld worden.
 *
 * Het is een waarschuwing en geen fout: wie bewust een andere vorm kiest,
 * moet niet door zijn eigen gereedschap worden tegengehouden.
 */
const zonderStreep = code.replace(/[\s-]/g, '')
const klachten = []
if (zonderStreep.length < 20) klachten.push(`hij is ${zonderStreep.length} tekens lang; twintig of meer is te raden-bestendig`)
if (/[IO01]/.test(zonderStreep)) klachten.push('er zitten I, O, 0 of 1 in, en die worden bij het overtypen verwisseld')
if (!/^[A-Z0-9]+$/i.test(zonderStreep)) klachten.push('er zitten tekens in die geen letter of cijfer zijn')

/*
 * In het Engels, want dat leest de beoordelaar. Genummerde stappen en geen
 * lopend verhaal: hij heeft een app voor zich en wil weten waar hij moet
 * drukken. De laatste alinea beantwoordt vooraf de drie vragen waarop deze
 * app de vorige keer is afgewezen — kost het geld, verloopt het, en werkt het
 * overal.
 */
const tekst = `This app has no accounts and no sign-in, so there are no credentials to give
you. Instead, here is a code that opens the whole course without any payment.

1. Install and open the app. Answer the four welcome questions (a name, an
   animal, how you want to read, a colour). Any answers work.
2. The app then shows the subscription screen. Scroll down to the card
   "I have a code" and type this code into the field:

       ${code}

3. The field is behind a parental gate: a multiplication you must answer
   first. Any correct answer works.
4. Press the button next to the field. The whole course opens at once:
   17 units, 83 lessons, 304 words, 28 letters, the stories and the games.

No payment method is needed and nothing is charged. The code does not expire
and works in every country and in all six languages (Dutch, French, German,
Spanish, Italian, English). It keeps working after closing and reopening the
app.`

console.log(tekst)

console.error('')
console.error('Plak dit in Play Console bij:')
console.error('  App-inhoud > App-toegang > "Alle of een deel van mijn app is beperkt"')
console.error('  > Overige instructies')
console.error('')
console.error('Gebruikersnaam en wachtwoord laat je leeg: die bestaan hier niet.')
console.error('De code komt van je schijf; zie de kop van dit script.')
if (klachten.length) {
  console.error('')
  console.error('Let op de code zelf:')
  for (const k of klachten) console.error(`  - ${k}`)
  console.error('Hij werkt wel, maar een volgende mag beter.')
}
console.error('')
console.error('En controleer na het bouwen of hij werkelijk in de bundel zit:')
console.error('  npm run watzitin')
console.error('')
