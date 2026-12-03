/**
 * Maakt één democlip waar alle demovideo's naar wijzen.
 *
 * Waarom zelfgemaakt en niet iets gedownload: dit bestand staat straks in de
 * repository, en dan moeten de rechten erop kloppen. Dit is gegenereerd beeld
 * met gegenereerde toon, dus daar is niets van iemand anders in.
 *
 * Het bestand staat ingecheckt, dus je hoeft dit script niet te draaien.
 * ffmpeg is er alleen voor nodig als je de clip wilt vernieuwen.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const uit = join(import.meta.dirname, '..', 'public', 'demo')
mkdirSync(uit, { recursive: true })
const bestand = join(uit, 'democlip.mp4')

const tekst =
  'DEMOCLIP - geen echte video'
const filter = [
  `color=c=0x0f2a3f:s=640x360:d=12:r=25`,
  `drawbox=x=0:y=0:w=640:h=360:color=0x123b56@1:t=fill`,
  // Een langzaam bewegende cirkel, zodat je ziet dat hij echt speelt.
  `drawbox=x='160+140*sin(2*PI*t/12)':y=150:w=56:h=56:color=0xffb703@1:t=fill`,
  `drawtext=text='${tekst}':fontcolor=white:fontsize=26:x=(w-text_w)/2:y=60`,
  `drawtext=text='Vonk %{eif\\:floor(t)\\:d} s':fontcolor=0x9ecae1:fontsize=20:x=(w-text_w)/2:y=270`,
].join(',')

try {
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-f', 'lavfi',
      '-i', filter,
      '-f', 'lavfi',
      '-i', 'sine=frequency=220:duration=12,volume=0.03',
      '-c:v', 'libx264',
      '-preset', 'veryslow',
      '-crf', '34',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      '-c:a', 'aac',
      '-b:a', '32k',
      '-shortest',
      bestand,
    ],
    { stdio: ['ignore', 'ignore', 'inherit'] },
  )
} catch (fout) {
  console.error('ffmpeg kon de democlip niet maken.')
  console.error('De ingecheckte clip blijft staan; dit script is alleen nodig om hem te vernieuwen.')
  console.error(String(fout instanceof Error ? fout.message : fout))
  process.exit(1)
}

const kb = Math.round(statSync(bestand).size / 1024)
console.log(`democlip.mp4 gemaakt (${kb} kB)`)
