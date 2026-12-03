import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Melding } from '../domein/types.ts'
import type { RedactieVideo } from '../domein/publiek.ts'
import { api } from '../ui/api.ts'
import { Foutmelding, Kaart, Knop, Laden, Markering } from '../ui/kit.tsx'
import { invoerStijl, Veld } from './RedactieOverzicht.tsx'

const SOORT_LABELS: Record<Melding['soort'], string> = {
  inhoud: 'Inhoud niet geschikt',
  rechten: 'Rechten',
  techniek: 'Techniek',
  anders: 'Anders',
}

export function RedactieMeldingen() {
  const [meldingen, setMeldingen] = useState<Melding[] | null>(null)
  const [videos, setVideos] = useState<RedactieVideo[]>([])
  const [fout, setFout] = useState<string | null>(null)

  function herlaad() {
    Promise.all([api.redactie.meldingen(), api.redactie.videos()])
      .then(([m, v]) => {
        setMeldingen(m.meldingen)
        setVideos(v.videos)
      })
      .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
  }

  useEffect(herlaad, [])

  if (fout) return <Foutmelding bericht={fout} />
  if (!meldingen) return <Laden wat="De meldingen" />

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-diep">Meldingen</h1>
        <p className="mt-2 text-inkt">
          {meldingen.length === 0
            ? 'Er zijn nog geen meldingen.'
            : `${meldingen.length} ${meldingen.length === 1 ? 'melding' : 'meldingen'}, nieuwste eerst.`}
        </p>
      </header>

      <Kaart>
        <h2 className="font-bold text-diep">Werkwijze</h2>
        <p className="mt-2 text-sm leading-relaxed text-inkt">
          Bij een melding over <strong className="font-semibold">rechten</strong> gaat de video
          direct op <em>tijdelijk verborgen</em> terwijl het wordt uitgezocht. Bij een melding over
          de inhoud gebeurt dat zodra er twijfel is. Tijdelijk verborgen is geen oordeel: het is de
          stand terwijl iemand ernaar kijkt.
        </p>
      </Kaart>

      {meldingen.length === 0 ? (
        <p className="text-zacht">
          Maak er een via{' '}
          <Link to="/melden" className="text-rust underline underline-offset-4">
            het meldformulier
          </Link>
          .
        </p>
      ) : (
        <ul className="space-y-4">
          {meldingen.map((melding) => (
            <Meldingkaart
              key={melding.id}
              melding={melding}
              video={videos.find((v) => v.id === melding.videoId)}
              opGewijzigd={herlaad}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

function Meldingkaart({
  melding,
  video,
  opGewijzigd,
}: {
  melding: Melding
  video?: RedactieVideo
  opGewijzigd: () => void
}) {
  const [behandeling, setBehandeling] = useState(melding.behandeling ?? '')
  const [fout, setFout] = useState<string | null>(null)
  const [bezig, setBezig] = useState(false)

  function zet(status: Melding['status']) {
    setBezig(true)
    setFout(null)
    api.redactie
      .melding(melding.id, { status, behandeling: behandeling || undefined })
      .then(opGewijzigd)
      .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
      .finally(() => setBezig(false))
  }

  function verbergVideo() {
    if (!video) return
    setBezig(true)
    setFout(null)
    api.redactie
      .status(video.id, 'tijdelijk_verborgen', `Melding ${melding.id.slice(0, 8)}: onderzoek`, 'redactie')
      .then(opGewijzigd)
      .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
      .finally(() => setBezig(false))
  }

  const toon =
    melding.status === 'nieuw' ? 'blok' : melding.status === 'in_behandeling' ? 'let-op' : 'goed'

  return (
    <li className="rand-zichtbaar rounded-[var(--radius-zacht)] border border-rand bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-diep">{SOORT_LABELS[melding.soort]}</h2>
          <p className="text-sm text-zacht">
            {new Date(melding.aangemaakt).toLocaleString('nl-NL')} ·{' '}
            {melding.email ?? 'geen e-mailadres opgegeven'}
          </p>
        </div>
        <Markering toon={toon}>{melding.status.replace('_', ' ')}</Markering>
      </div>

      <p className="mt-3 whitespace-pre-wrap leading-relaxed text-inkt">{melding.bericht}</p>

      {video ? (
        <p className="mt-3 text-sm">
          Gaat over:{' '}
          <Link
            to={`/redactie/video/${video.id}`}
            className="text-rust underline underline-offset-4"
          >
            {video.titel}
          </Link>{' '}
          <span className="text-zacht">({video.effectieveStatus})</span>
        </p>
      ) : melding.videoId ? (
        <p className="mt-3 text-sm text-zacht">De gekoppelde video bestaat niet meer.</p>
      ) : null}

      {fout ? <div className="mt-3"><Foutmelding bericht={fout} /></div> : null}

      <div className="mt-4">
        <Veld label="Wat is ermee gedaan" id={`m-${melding.id}`}>
          <textarea
            id={`m-${melding.id}`}
            rows={2}
            value={behandeling}
            onChange={(e) => setBehandeling(e.target.value)}
            className={invoerStijl}
          />
        </Veld>
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        {melding.status !== 'in_behandeling' ? (
          <Knop soort="rand" disabled={bezig} onClick={() => zet('in_behandeling')}>
            In behandeling
          </Knop>
        ) : null}
        {melding.status !== 'afgehandeld' ? (
          <Knop soort="rand" disabled={bezig} onClick={() => zet('afgehandeld')}>
            Afgehandeld
          </Knop>
        ) : null}
        {video && video.status === 'gepubliceerd' ? (
          <Knop soort="waarschuwing" disabled={bezig} onClick={verbergVideo}>
            Video tijdelijk verbergen
          </Knop>
        ) : null}
      </div>
    </li>
  )
}
