import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categorieOpSlug } from '../domein/categorieen.ts'
import { LEEFTIJD_LABELS } from '../domein/leeftijden.ts'
import type { PubliekeVideo } from '../domein/publiek.ts'
import { api } from '../ui/api.ts'
import { useOuderinstelling } from '../ui/instellingen.ts'
import { Demobericht, Foutmelding, Laden } from '../ui/kit.tsx'
import { Videokaart } from '../ui/Videokaart.tsx'

type Sortering = 'titel' | 'kort-eerst' | 'lang-eerst'

export function Categorie() {
  const { slug } = useParams<{ slug: string }>()
  const categorie = slug ? categorieOpSlug(slug) : undefined
  const { instelling, geladen } = useOuderinstelling()
  const [videos, setVideos] = useState<PubliekeVideo[] | null>(null)
  const [fout, setFout] = useState<string | null>(null)
  const [sortering, setSortering] = useState<Sortering>('titel')

  useEffect(() => {
    if (!categorie || !geladen) return
    setVideos(null)
    api
      .videos({ categorie: categorie.slug, leeftijd: instelling.leeftijdsgroep })
      .then((antwoord) => setVideos(antwoord.videos))
      .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
  }, [categorie, geladen, instelling.leeftijdsgroep])

  const gesorteerd = useMemo(() => {
    if (!videos) return null
    const lijst = [...videos]
    if (sortering === 'titel') lijst.sort((a, b) => a.titel.localeCompare(b.titel, 'nl'))
    if (sortering === 'kort-eerst') lijst.sort((a, b) => a.duurSeconden - b.duurSeconden)
    if (sortering === 'lang-eerst') lijst.sort((a, b) => b.duurSeconden - a.duurSeconden)
    return lijst
  }, [videos, sortering])

  if (!categorie) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-diep">Dit onderwerp bestaat niet</h1>
        <p>
          <Link to="/" className="text-rust underline underline-offset-4">
            Terug naar de onderwerpen
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <nav aria-label="Kruimelpad" className="text-sm text-zacht">
        <Link to="/" className="text-rust underline underline-offset-4">
          Kijken
        </Link>
        <span aria-hidden="true"> › </span>
        <span>{categorie.naam}</span>
      </nav>

      <header>
        <h1 className="text-3xl font-bold text-diep">{categorie.naam}</h1>
        <p className="mt-2 text-lg text-inkt">{categorie.omschrijving}</p>
        <p className="mt-2 text-sm text-zacht">
          Wat je hier ziet is uitgezocht voor {LEEFTIJD_LABELS[instelling.leeftijdsgroep].toLowerCase()}.
        </p>
      </header>

      <Demobericht />

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="sortering" className="font-semibold text-inkt">
          Volgorde
        </label>
        <select
          id="sortering"
          value={sortering}
          onChange={(e) => setSortering(e.target.value as Sortering)}
          className="rand-zichtbaar rounded-[var(--radius-zacht)] border border-rand bg-white px-3 py-2 text-base"
        >
          <option value="titel">Op naam</option>
          <option value="kort-eerst">Kortste eerst</option>
          <option value="lang-eerst">Langste eerst</option>
        </select>
      </div>

      {fout ? <Foutmelding bericht={fout} /> : null}
      {gesorteerd === null && !fout ? <Laden wat="De video's" /> : null}

      {gesorteerd !== null ? (
        gesorteerd.length === 0 ? (
          <p className="text-inkt">
            Er staat nu niets in dit onderwerp voor deze leeftijd. Video&rsquo;s verdwijnen hier
            automatisch uit zodra hun rechten verlopen of ze opnieuw beoordeeld moeten worden.
          </p>
        ) : (
          <>
            <p className="text-zacht" role="status">
              {gesorteerd.length} {gesorteerd.length === 1 ? 'video' : "video's"}
            </p>
            <ul className="grid gap-4 sm:grid-cols-2">
              {gesorteerd.map((video) => (
                <Videokaart key={video.id} video={video} />
              ))}
            </ul>
          </>
        )
      ) : null}
    </div>
  )
}
