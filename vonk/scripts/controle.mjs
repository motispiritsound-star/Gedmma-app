/**
 * Alles in één opdracht: typecontrole, tests en de bouw.
 *
 * Eén opdracht omdat `npm run typecheck && npm test && npm run build` in
 * PowerShell 5.1 niet werkt: die kent `&&` niet als scheidingsteken. Zie
 * ../darija-kids/CLAUDE.md.
 */
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const STAPPEN = [
  { naam: 'Typecontrole', args: ['-b', '--noEmit'], via: ['typescript', 'bin', 'tsc'] },
  { naam: 'Tests', args: ['run'], via: ['vitest', 'vitest.mjs'] },
  { naam: 'Bouw', args: ['build'], via: ['vite', 'bin', 'vite.js'] },
]

const uitslagen = []

for (const stap of STAPPEN) {
  console.log(`\n=== ${stap.naam} ===`)
  // Het javascript rechtstreeks aanroepen, niet via npx: op Windows heten die
  // npx.cmd en npm.cmd, en dan vindt Node ze niet. join() zorgt voor de juiste
  // scheidingstekens, dus dit pad klopt ook op Windows.
  const pad = join(process.cwd(), 'node_modules', ...stap.via)
  if (!existsSync(pad)) {
    console.error(`Niet gevonden: ${pad}`)
    console.error('Draai eerst `npm install` in deze map.')
    process.exit(1)
  }
  const uitslag = spawnSync(process.execPath, [pad, ...stap.args], {
    stdio: 'inherit',
    cwd: process.cwd(),
  })
  uitslagen.push({ naam: stap.naam, goed: uitslag.status === 0 })
  if (uitslag.status !== 0) break
}

console.log('\n=== Samenvatting ===')
for (const { naam, goed } of uitslagen) {
  console.log(`${goed ? 'goed' : 'MIS '}  ${naam}`)
}
const overgeslagen = STAPPEN.length - uitslagen.length
if (overgeslagen > 0) console.log(`${overgeslagen} stap(pen) niet gedraaid.`)

process.exit(uitslagen.every((u) => u.goed) ? 0 : 1)
