/**
 * Maakt schermafdrukken van de belangrijkste pagina's en meldt elke fout uit
 * de console van de browser. Zo zie je of de app er echt goed uitziet, en niet
 * alleen of de tests slagen.
 *
 * Draai eerst `npm run dev` in een ander venster, dan dit script.
 */
import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const BASIS = process.env.VONK_URL ?? 'http://localhost:4320'
const uit = join(process.cwd(), 'schermafdrukken')
mkdirSync(uit, { recursive: true })

const PAGINAS = [
  { naam: '01-home', pad: '/' },
  { naam: '02-categorie', pad: '/categorie/natuur-dieren-milieu' },
  { naam: '03-video', pad: '/video/een-jaar-op-het-wad' },
  { naam: '04-missie', pad: '/missie' },
  { naam: '05-mediawijs', pad: '/mediawijs' },
  { naam: '06-ouders', pad: '/ouders' },
  { naam: '07-melden', pad: '/melden' },
  { naam: '08-redactie-aanmelden', pad: '/redactie' },
]

/** Pagina's die pas te zien zijn na aanmelden bij de redactie. */
const REDACTIEPAGINAS = [
  { naam: '09-redactie-overzicht', pad: '/redactie' },
  { naam: '10-redactie-video', pad: '/redactie/video/v-reclame' },
  { naam: '11-redactie-meldingen', pad: '/redactie/meldingen' },
]

/**
 * Playwright zoekt zijn eigen browserversie. Staat die er niet, maar wel een
 * Chromium elders op de machine, gebruik die dan: beter een schermafdruk uit
 * een andere Chromium dan geen schermafdruk.
 */
async function startBrowser() {
  try {
    return await chromium.launch()
  } catch (fout) {
    const elders = ['/opt/pw-browsers/chromium', process.env.CHROME_PAD].filter(
      (pad) => pad && existsSync(pad),
    )
    if (elders.length === 0) throw fout
    console.log(`Eigen browser niet gevonden; ${elders[0]} wordt gebruikt.`)
    return await chromium.launch({
      executablePath: elders[0],
      args: ['--headless', '--no-sandbox'],
    })
  }
}

const browser = await startBrowser()
const fouten = []

for (const formaat of [
  { naam: 'breed', viewport: { width: 1280, height: 900 } },
  { naam: 'telefoon', viewport: { width: 390, height: 844 } },
]) {
  const context = await browser.newContext({
    ...formaat,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  const pagina = await context.newPage()
  pagina.on('console', (bericht) => {
    if (bericht.type() === 'error') fouten.push(`${formaat.naam} — ${bericht.text()}`)
  })
  pagina.on('pageerror', (fout) => fouten.push(`${formaat.naam} — ${fout.message}`))

  for (const { naam, pad } of PAGINAS) {
    await pagina.goto(`${BASIS}${pad}`, { waitUntil: 'networkidle' })
    await pagina.screenshot({
      path: join(uit, `${naam}-${formaat.naam}.png`),
      fullPage: true,
    })
    console.log(`${naam} (${formaat.naam})`)
  }
  // Aanmelden bij de redactie en ook die schermen vastleggen.
  await pagina.goto(`${BASIS}/redactie`, { waitUntil: 'networkidle' })
  await pagina.fill('#wachtwoord', process.env.VONK_REDACTIE_WACHTWOORD ?? 'demo-redactie')
  await pagina.click('button[type="submit"]')
  await pagina.waitForSelector('text=Redactie', { timeout: 5000 })

  for (const { naam, pad } of REDACTIEPAGINAS) {
    await pagina.goto(`${BASIS}${pad}`, { waitUntil: 'networkidle' })
    await pagina.screenshot({
      path: join(uit, `${naam}-${formaat.naam}.png`),
      fullPage: true,
    })
    console.log(`${naam} (${formaat.naam})`)
  }

  await context.close()
}

await browser.close()

if (fouten.length > 0) {
  console.error('\nFouten in de console van de browser:')
  for (const fout of fouten) console.error(` - ${fout}`)
  process.exit(1)
}
console.log('\nGeen fouten in de console.')
