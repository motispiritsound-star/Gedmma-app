import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categorieOpId } from '../domein/categorieen.ts'
import { duurInWoorden, duurKort, kapittelsAanbevolen, LEEFTIJD_LABELS } from '../domein/leeftijden.ts'
import { LICENTIE_LABELS, LICENTIE_URLS } from '../domein/licenties.ts'
import type { PubliekeVideo } from '../domein/publiek.ts'
import { api, ApiFout } from '../ui/api.ts'
import { useOuderinstelling } from '../ui/instellingen.ts'
import { Demobericht, Kaart, Koppeling, Laden, Markering } from '../ui/kit.tsx'
import { Speler } from '../ui/Speler.tsx'

export function Videopagina() {
  const { slug } = useParams<{ slug: string }>()
  const { instelling } = useOuderinstelling()
  const [video, setVideo] = useState<PubliekeVideo | null>(null)
  const [fout, setFout] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    setVideo(null)
    setFout(null)
    api
      .video(slug)
      .then((antwoord) => setVideo(antwoord.video))
      .catch((f: unknown) => {
        if (f instanceof ApiFout && f.status === 404) {
          setFout('niet-gevonden')
        } else {
          setFout(f instanceof Error ? f.message : 'Onbekende fout')
        }
      })
  }, [slug])

  if (fout === 'niet-gevonden') {
    return (
      <div className="max-w-prose space-y-4">
        <h1 className="text-2xl font-bold text-diep">Deze video staat er niet</h1>
        <p className="leading-relaxed text-inkt">
          Dat kan twee dingen betekenen: de video heeft nooit bestaan, of hij staat er niet meer.
          Video&rsquo;s verdwijnen uit het aanbod zodra hun rechten verlopen, zodra ze opnieuw
          beoordeeld moeten worden, of nadat iemand ze heeft gemeld en de redactie ze onderzoekt.
        </p>
        <p>
          <Koppeling naar="/" soort="rand">
            Terug naar de onderwerpen
          </Koppeling>
        </p>
      </div>
    )
  }

  if (fout) return <p className="text-inkt">{fout}</p>
  if (!video) return <Laden wat="De video" />

  const categorie = categorieOpId(video.categorieId)
  const licentieUrl = video.herkomst.licentieUrl ?? LICENTIE_URLS[video.herkomst.licentie]

  return (
    <article className="max-w-3xl space-y-6">
      <nav aria-label="Kruimelpad" className="text-sm text-zacht">
        <Link to="/" className="text-rust underline underline-offset-4">
          Kijken
        </Link>
        {categorie ? (
          <>
            <span aria-hidden="true"> › </span>
            <Link to={`/categorie/${categorie.slug}`} className="text-rust underline underline-offset-4">
              {categorie.naam}
            </Link>
          </>
        ) : null}
      </nav>

      <header className="space-y-3">
        <h1 className="text-3xl font-bold leading-tight text-diep">{video.titel}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Markering>
            <span aria-hidden="true">{duurKort(video.duurSeconden)}</span>
            <span className="sr-only">{duurInWoorden(video.duurSeconden)}</span>
          </Markering>
          <Markering>{LEEFTIJD_LABELS[video.leeftijdsgroep]}</Markering>
          {categorie ? <Markering>{categorie.naam}</Markering> : null}
          {video.demo ? <Markering toon="let-op">Demo</Markering> : null}
        </div>
        <p className="text-lg leading-relaxed text-inkt">{video.beschrijving}</p>
      </header>

      {video.gevoeligheden.length > 0 ? (
        <div className="rand-zichtbaar rounded-[var(--radius-zacht)] border border-[#f0d6ab] bg-[#fdf1df] p-4 text-sm text-vonk-diep">
          <p className="font-semibold">Goed om te weten voordat je kijkt</p>
          <p className="mt-1">In deze video komt voor: {video.gevoeligheden.join(', ')}.</p>
        </div>
      ) : null}

      {video.demo ? <Demobericht /> : null}

      <Speler video={video} pauzeherinneringMinuten={instelling.pauzeherinneringMinuten} />

      {kapittelsAanbevolen(video.duurSeconden) ? (
        <p className="text-sm text-zacht">
          Deze video duurt langer dan twintig minuten. Je kunt rustig stoppen en later terugkomen.
        </p>
      ) : null}

      {video.watJeLeert.length > 0 ? (
        <Kaart>
          <h2 className="text-xl font-bold text-diep">Wat je leert</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 leading-relaxed text-inkt">
            {video.watJeLeert.map((punt) => (
              <li key={punt}>{punt}</li>
            ))}
          </ul>
        </Kaart>
      ) : null}

      {video.reflectievragen.length > 0 ? (
        <Kaart>
          <h2 id="nadenken" tabIndex={-1} className="text-xl font-bold text-diep">
            Om over na te denken
          </h2>
          <p className="mt-1 text-sm text-zacht">
            Geen opdracht en geen cijfer. Je mag het overslaan.
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-inkt">
            {video.reflectievragen.map((vraag) => (
              <li key={vraag}>{vraag}</li>
            ))}
          </ul>
          {video.offlineSuggestie ? (
            <p className="mt-4 border-t border-rand pt-4 leading-relaxed text-inkt">
              <strong className="font-semibold">Zonder scherm:</strong> {video.offlineSuggestie}
            </p>
          ) : null}
        </Kaart>
      ) : null}

      <Kaart className="text-sm">
        <h2 className="text-base font-bold text-diep">Waar dit vandaan komt</h2>
        <dl className="mt-3 space-y-2 text-inkt">
          <div className="flex flex-wrap gap-x-2">
            <dt className="font-semibold">Maker:</dt>
            <dd>{video.maker.naam}</dd>
          </div>
          <div className="flex flex-wrap gap-x-2">
            <dt className="font-semibold">Rechthebbende:</dt>
            <dd>{video.herkomst.rechthebbende}</dd>
          </div>
          <div className="flex flex-wrap gap-x-2">
            <dt className="font-semibold">Licentie:</dt>
            <dd>
              {licentieUrl ? (
                <a
                  href={licentieUrl}
                  className="text-rust underline underline-offset-4"
                  rel="noreferrer noopener"
                >
                  {LICENTIE_LABELS[video.herkomst.licentie]}
                </a>
              ) : (
                LICENTIE_LABELS[video.herkomst.licentie]
              )}
            </dd>
          </div>
          {video.ondertitels.length > 0 ? (
            <div className="flex flex-wrap gap-x-2">
              <dt className="font-semibold">Ondertiteling:</dt>
              <dd>{video.ondertitels.map((o) => o.taal).join(', ')}</dd>
            </div>
          ) : null}
        </dl>
        {/* Naamsvermelding is een licentievoorwaarde, dus die staat hier op de
            pagina zelf en niet in een colofon. */}
        {video.herkomst.naamsvermelding ? (
          <p className="mt-3 border-t border-rand pt-3 text-zacht">{video.herkomst.naamsvermelding}</p>
        ) : null}
        <p className="mt-4">
          <Link
            to={`/melden?video=${encodeURIComponent(video.id)}`}
            className="text-rust underline underline-offset-4"
          >
            Iets niet in orde met deze video? Meld het
          </Link>
        </p>
      </Kaart>
    </article>
  )
}
