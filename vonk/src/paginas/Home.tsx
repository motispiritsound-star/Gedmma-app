import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MERK } from '../merk.ts'
import { mvpCategorieen } from '../domein/categorieen.ts'
import { LEEFTIJD_LABELS } from '../domein/leeftijden.ts'
import type { PubliekeVideo } from '../domein/publiek.ts'
import { api } from '../ui/api.ts'
import { useOuderinstelling } from '../ui/instellingen.ts'
import { Demobericht, Foutmelding, Koppeling, Laden } from '../ui/kit.tsx'
import { Videokaart } from '../ui/Videokaart.tsx'

export function Home() {
  const { instelling, geladen } = useOuderinstelling()
  const [videos, setVideos] = useState<PubliekeVideo[] | null>(null)
  const [fout, setFout] = useState<string | null>(null)

  useEffect(() => {
    if (!geladen) return
    api
      .videos({
        leeftijd: instelling.leeftijdsgroep,
        uit: instelling.uitgezetteCategorieen,
      })
      .then((antwoord) => setVideos(antwoord.videos))
      .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
  }, [geladen, instelling.leeftijdsgroep, instelling.uitgezetteCategorieen])

  const categorieen = mvpCategorieen().filter(
    (c) => !instelling.uitgezetteCategorieen.includes(c.id),
  )

  return (
    <div className="space-y-10">
      <section>
        <h1 className="max-w-2xl text-3xl font-bold leading-tight text-diep sm:text-4xl">
          Kijk iets uit, en kijk het af.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-inkt">{MERK.belofte}</p>
        <p className="mt-3 text-sm text-zacht">
          Ingesteld op {LEEFTIJD_LABELS[instelling.leeftijdsgroep].toLowerCase()}.{' '}
          <Link to="/ouders" className="text-rust underline underline-offset-4">
            Instellingen voor ouders
          </Link>
        </p>
      </section>

      <Demobericht />

      <section aria-labelledby="kop-onderwerpen">
        <h2 id="kop-onderwerpen" className="text-2xl font-bold text-diep">
          Kies een onderwerp
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {categorieen.map((categorie) => (
            <li key={categorie.id}>
              <Link
                to={`/categorie/${categorie.slug}`}
                className="rand-zichtbaar block h-full rounded-[var(--radius-zacht)] border border-rand bg-white p-5 hover:bg-grond-2"
              >
                <h3 className="text-xl font-bold text-diep">{categorie.naam}</h3>
                <p className="mt-1 leading-relaxed text-inkt">{categorie.omschrijving}</p>
              </Link>
            </li>
          ))}
        </ul>
        {categorieen.length === 0 ? (
          <p className="mt-4 text-inkt">
            Alle onderwerpen staan uit.{' '}
            <Link to="/ouders" className="text-rust underline underline-offset-4">
              Zet er een aan bij de instellingen
            </Link>
            .
          </p>
        ) : null}
      </section>

      <section aria-labelledby="kop-uitgelicht">
        <h2 id="kop-uitgelicht" className="text-2xl font-bold text-diep">
          Een paar om te beginnen
        </h2>
        <p className="mt-1 text-zacht">
          Door de redactie uitgezocht. Niet op jouw gedrag gebaseerd, want dat houden we niet bij.
        </p>

        {fout ? <div className="mt-4"><Foutmelding bericht={fout} /></div> : null}
        {videos === null && !fout ? <Laden wat="De video's" /> : null}

        {videos !== null ? (
          videos.length === 0 ? (
            <p className="mt-4 text-inkt">
              Er staat nu niets klaar voor deze instellingen. Dat kan: video&rsquo;s verdwijnen uit
              het aanbod zodra hun rechten verlopen of ze opnieuw bekeken moeten worden.
            </p>
          ) : (
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {videos.slice(0, 4).map((video) => (
                <Videokaart key={video.id} video={video} />
              ))}
            </ul>
          )
        ) : null}
      </section>

      <section className="rand-zichtbaar rounded-[var(--radius-zacht)] border border-rand bg-white p-6">
        <h2 className="text-xl font-bold text-diep">Hoe dit werkt</h2>
        <ul className="mt-3 space-y-2 leading-relaxed text-inkt">
          <li>Elke video is door een mens bekeken en goedgekeurd.</li>
          <li>Er begint nooit zomaar een volgende video.</li>
          <li>Er is geen eindeloze lijst om door te scrollen.</li>
          <li>We houden niet bij wat jij kijkt.</li>
        </ul>
        <p className="mt-4">
          <Koppeling naar="/missie" soort="rand">
            Wat we wel en niet beloven
          </Koppeling>
        </p>
      </section>
    </div>
  )
}
