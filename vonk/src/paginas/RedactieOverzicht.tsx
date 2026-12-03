import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIEEN, categorieOpId } from '../domein/categorieen.ts'
import { duurKort, LEEFTIJDSGROEPEN } from '../domein/leeftijden.ts'
import type { RedactieVideo } from '../domein/publiek.ts'
import { STATUSSEN, STATUS_LABELS, STATUS_UITLEG } from '../domein/status.ts'
import type { Status } from '../domein/types.ts'
import { api } from '../ui/api.ts'
import { Foutmelding, Kaart, Knop, Laden, Markering } from '../ui/kit.tsx'

export function RedactieOverzicht({ opAfgemeld }: { opAfgemeld: () => void }) {
  const [videos, setVideos] = useState<RedactieVideo[] | null>(null)
  const [fout, setFout] = useState<string | null>(null)
  const [nieuwOpen, setNieuwOpen] = useState(false)

  function herlaad() {
    api.redactie
      .videos()
      .then((antwoord) => setVideos(antwoord.videos))
      .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
  }

  useEffect(herlaad, [])

  if (fout) return <Foutmelding bericht={fout} />
  if (!videos) return <Laden wat="De catalogus" />

  const perStatus = new Map<Status, RedactieVideo[]>()
  for (const status of STATUSSEN) perStatus.set(status, [])
  for (const video of videos) {
    perStatus.get(video.effectieveStatus)?.push(video)
  }

  const zichtbaarAantal = videos.filter(
    (v) => v.status === 'gepubliceerd' && v.blokkades.length === 0,
  ).length

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-diep">Redactie</h1>
          <p className="mt-2 text-inkt">
            {videos.length} video&rsquo;s in de catalogus, waarvan{' '}
            <strong className="font-semibold">{zichtbaarAantal}</strong> nu daadwerkelijk zichtbaar
            voor bezoekers.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Knop soort="rand" onClick={() => setNieuwOpen((o) => !o)}>
            {nieuwOpen ? 'Sluiten' : 'Video voorstellen'}
          </Knop>
          <Knop
            soort="stil"
            onClick={() => {
              api.redactie.afmelden().then(opAfgemeld).catch(() => opAfgemeld())
            }}
          >
            Afmelden
          </Knop>
        </div>
      </header>

      {nieuwOpen ? (
        <NieuweVideo
          opGemaakt={() => {
            setNieuwOpen(false)
            herlaad()
          }}
        />
      ) : null}

      <Kaart>
        <h2 className="font-bold text-diep">Het verschil tussen gepubliceerd en zichtbaar</h2>
        <p className="mt-2 text-sm leading-relaxed text-inkt">
          Een video met de status <em>gepubliceerd</em> is nog niet per definitie te zien. Bij elke
          opvraging wordt opnieuw gecontroleerd of de rechten vandaag geldig zijn, of de
          herbeoordelingsdatum niet is verstreken en of er niets op &lsquo;onbekend&rsquo; staat.
          Daarom hoeft er geen opruimtaak te draaien: een video met verlopen rechten verdwijnt van
          de site op de dag na de einddatum, of iemand daarnaar kijkt of niet.
        </p>
      </Kaart>

      {STATUSSEN.map((status) => {
        const lijst = perStatus.get(status) ?? []
        if (lijst.length === 0) return null
        return (
          <section key={status} aria-labelledby={`kop-${status}`}>
            <h2 id={`kop-${status}`} className="text-xl font-bold text-diep">
              {STATUS_LABELS[status]} <span className="font-normal text-zacht">({lijst.length})</span>
            </h2>
            <p className="mt-1 text-sm text-zacht">{STATUS_UITLEG[status]}</p>
            <ul className="mt-3 space-y-3">
              {lijst.map((video) => (
                <Rij key={video.id} video={video} />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

function Rij({ video }: { video: RedactieVideo }) {
  const categorie = categorieOpId(video.categorieId)
  const zichtbaar = video.status === 'gepubliceerd' && video.blokkades.length === 0
  return (
    <li className="rand-zichtbaar rounded-[var(--radius-zacht)] border border-rand bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            to={`/redactie/video/${video.id}`}
            className="text-lg font-bold text-rust underline underline-offset-4 hover:text-diep"
          >
            {video.titel}
          </Link>
          <p className="mt-1 text-sm text-zacht">
            {categorie?.naam ?? video.categorieId} · {video.leeftijdsgroep} ·{' '}
            {duurKort(video.duurSeconden)} · {video.maker.naam}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {video.demo ? <Markering toon="let-op">demo</Markering> : null}
          {zichtbaar ? (
            <Markering toon="goed">zichtbaar</Markering>
          ) : (
            <Markering toon={video.blokkades.length > 0 ? 'blok' : 'neutraal'}>
              {video.blokkades.length > 0
                ? `${video.blokkades.length} ${video.blokkades.length === 1 ? 'blokkade' : 'blokkades'}`
                : 'niet zichtbaar'}
            </Markering>
          )}
        </div>
      </div>
      {video.blokkades.length > 0 ? (
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[#7d2420]">
          {video.blokkades.map((blokkade) => (
            <li key={blokkade.code + blokkade.uitleg}>{blokkade.uitleg}</li>
          ))}
        </ul>
      ) : null}
    </li>
  )
}

function NieuweVideo({ opGemaakt }: { opGemaakt: () => void }) {
  const [titel, setTitel] = useState('')
  const [maker, setMaker] = useState('')
  const [categorieId, setCategorieId] = useState(CATEGORIEEN[0]?.id ?? '')
  const [leeftijdsgroep, setLeeftijdsgroep] = useState<string>('9-12')
  const [minuten, setMinuten] = useState('10')
  const [herkomstUrl, setHerkomstUrl] = useState('')
  const [fout, setFout] = useState<string | null>(null)
  const [bezig, setBezig] = useState(false)

  return (
    <Kaart>
      <h2 className="text-xl font-bold text-diep">Video voorstellen</h2>
      <p className="mt-1 text-sm text-zacht">
        Een nieuwe video begint als concept, met alle rechtencontroles op <em>onbekend</em> en
        commercieel gebruik op <em>nee</em>. Hij kan dus nooit per ongeluk online komen.
      </p>

      {fout ? <div className="mt-3"><Foutmelding bericht={fout} /></div> : null}

      <form
        className="mt-4 grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          setBezig(true)
          setFout(null)
          api.redactie
            .nieuweVideo({
              titel,
              maker,
              categorieId,
              leeftijdsgroep,
              duurSeconden: Math.round(Number(minuten) * 60),
              herkomstUrl: herkomstUrl || undefined,
              bestand: '/demo/democlip.mp4',
            })
            .then(opGemaakt)
            .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
            .finally(() => setBezig(false))
        }}
      >
        <Veld label="Titel" id="n-titel">
          <input
            id="n-titel"
            required
            value={titel}
            onChange={(e) => setTitel(e.target.value)}
            className={invoerStijl}
          />
        </Veld>
        <Veld label="Maker" id="n-maker">
          <input
            id="n-maker"
            required
            value={maker}
            onChange={(e) => setMaker(e.target.value)}
            className={invoerStijl}
          />
        </Veld>
        <Veld label="Categorie" id="n-categorie">
          <select
            id="n-categorie"
            value={categorieId}
            onChange={(e) => setCategorieId(e.target.value)}
            className={invoerStijl}
          >
            {CATEGORIEEN.map((c) => (
              <option key={c.id} value={c.id}>
                {c.naam}
                {c.inMvp ? '' : ' (nog niet in het aanbod)'}
              </option>
            ))}
          </select>
        </Veld>
        <Veld label="Leeftijdsgroep" id="n-leeftijd">
          <select
            id="n-leeftijd"
            value={leeftijdsgroep}
            onChange={(e) => setLeeftijdsgroep(e.target.value)}
            className={invoerStijl}
          >
            {LEEFTIJDSGROEPEN.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </Veld>
        <Veld label="Duur in minuten" id="n-duur">
          <input
            id="n-duur"
            type="number"
            min="1"
            step="0.5"
            required
            value={minuten}
            onChange={(e) => setMinuten(e.target.value)}
            className={invoerStijl}
          />
        </Veld>
        <Veld label="Herkomst (URL)" id="n-herkomst">
          <input
            id="n-herkomst"
            type="url"
            value={herkomstUrl}
            onChange={(e) => setHerkomstUrl(e.target.value)}
            className={invoerStijl}
          />
        </Veld>
        <div className="sm:col-span-2">
          <Knop type="submit" disabled={bezig}>
            {bezig ? 'Bezig…' : 'Als concept toevoegen'}
          </Knop>
        </div>
      </form>
    </Kaart>
  )
}

export const invoerStijl =
  'rand-zichtbaar mt-1 w-full rounded-[var(--radius-zacht)] border border-rand bg-white px-3 py-2 text-base'

export function Veld({
  label,
  id,
  children,
  hulp,
}: {
  label: string
  id: string
  children: React.ReactNode
  hulp?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-inkt">
        {label}
      </label>
      {children}
      {hulp ? <p className="mt-1 text-sm text-zacht">{hulp}</p> : null}
    </div>
  )
}
