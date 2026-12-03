import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { PubliekeVideo } from '../domein/publiek.ts'
import { categorieOpId } from '../domein/categorieen.ts'
import { Knop } from './kit.tsx'

/**
 * De speler.
 *
 * Drie dingen die hier met opzet ontbreken, en die het halve product zijn:
 *
 * 1. Geen `autoplay`. De video begint als het kind erop drukt, niet eerder.
 * 2. Geen volgende video, geen aftelling, geen suggesties bij het einde.
 *    Aan het eind staan drie keuzes en verder niets.
 * 3. Geen meting van wat er wordt gekeken. De pauzeherinnering telt in de
 *    browser en gaat nergens naartoe.
 */
export function Speler({
  video,
  pauzeherinneringMinuten,
  onKlaar,
}: {
  video: PubliekeVideo
  pauzeherinneringMinuten: number | null
  onKlaar?: () => void
}) {
  const spelerRef = useRef<HTMLVideoElement>(null)
  const [afgelopen, setAfgelopen] = useState(false)
  const [pauzeBericht, setPauzeBericht] = useState(false)
  const gekekenSeconden = useRef(0)
  const herinneringGegeven = useRef(false)

  // De pauzeherinnering telt alleen de tijd dat er echt wordt gekeken, en
  // staat los van de serverkant: er wordt niets geregistreerd.
  useEffect(() => {
    if (pauzeherinneringMinuten === null) return
    const speler = spelerRef.current
    if (!speler) return

    const klok = window.setInterval(() => {
      if (speler.paused || speler.ended) return
      gekekenSeconden.current += 1
      if (
        !herinneringGegeven.current &&
        gekekenSeconden.current >= pauzeherinneringMinuten * 60
      ) {
        herinneringGegeven.current = true
        setPauzeBericht(true)
      }
    }, 1000)
    return () => window.clearInterval(klok)
  }, [pauzeherinneringMinuten])

  function opnieuw() {
    const speler = spelerRef.current
    setAfgelopen(false)
    if (speler) {
      speler.currentTime = 0
      void speler.play()
    }
  }

  const eigenOndertitels = video.ondertitels.filter((o) => o.taal === 'nl')

  return (
    <div>
      <div className="overflow-hidden rounded-[var(--radius-zacht)] bg-diep">
        {video.bestand ? (
          <video
            ref={spelerRef}
            className="aspect-video w-full"
            controls
            preload="metadata"
            poster={video.poster ?? undefined}
            playsInline
            onEnded={() => {
              setAfgelopen(true)
              onKlaar?.()
            }}
            onPlay={() => setAfgelopen(false)}
          >
            <source src={video.bestand} type="video/mp4" />
            {eigenOndertitels.length > 0 ? (
              <track
                kind="subtitles"
                src="/demo/democlip.nl.vtt"
                srcLang="nl"
                label="Nederlands"
                default
              />
            ) : null}
            Je browser kan deze video niet afspelen.
          </video>
        ) : (
          <p className="p-8 text-center text-white">Er is geen videobestand bij deze video.</p>
        )}
      </div>

      {pauzeBericht ? (
        <div
          role="status"
          className="rand-zichtbaar mt-4 rounded-[var(--radius-zacht)] border-2 border-[#f0d6ab] bg-[#fdf1df] p-4 text-vonk-diep"
        >
          <p className="font-semibold">
            Je kijkt nu {pauzeherinneringMinuten} minuten. Even pauze?
          </p>
          <p className="mt-1 text-sm">
            Je hoeft niets te doen. De video gaat door als je dat wilt.
          </p>
          <div className="mt-3">
            <Knop soort="rand" onClick={() => setPauzeBericht(false)}>
              Ik heb het gezien
            </Knop>
          </div>
        </div>
      ) : null}

      {afgelopen ? <Eindscherm video={video} opnieuw={opnieuw} /> : null}
    </div>
  )
}

/**
 * Het eindscherm. Dit is de plek waar elk ander platform de volgende video
 * laat beginnen. Hier staan drie keuzes en gebeurt er niets van zichzelf.
 */
function Eindscherm({
  video,
  opnieuw,
}: {
  video: PubliekeVideo
  opnieuw: () => void
}) {
  return (
    <div className="rand-zichtbaar mt-4 rounded-[var(--radius-zacht)] border border-rand bg-white p-6">
      <h2 className="text-xl font-bold text-diep">Klaar.</h2>
      <p className="mt-2 max-w-prose leading-relaxed text-inkt">
        Er begint nu niets nieuws. Wat je hierna doet, kies je zelf.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Knop onClick={opnieuw}>Nog een keer kijken</Knop>
        <Knop
          soort="rand"
          onClick={() => {
            document.getElementById('nadenken')?.scrollIntoView({ behavior: 'smooth' })
            document.getElementById('nadenken')?.focus()
          }}
        >
          Vragen om over na te denken
        </Knop>
        <Link
          to={`/categorie/${categorieOpId(video.categorieId)?.slug ?? ''}`}
          className="inline-flex items-center justify-center gap-2 rounded-[var(--radius-zacht)] px-5 py-3 text-base font-semibold text-rust underline underline-offset-4 hover:text-diep"
        >
          Zelf iets anders zoeken
        </Link>
      </div>
    </div>
  )
}
