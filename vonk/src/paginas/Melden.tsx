import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Meldingsoort } from '../domein/types.ts'
import { api } from '../ui/api.ts'
import { Foutmelding, Kaart, Knop } from '../ui/kit.tsx'

const SOORTEN: { waarde: Meldingsoort; label: string; uitleg: string }[] = [
  {
    waarde: 'inhoud',
    label: 'De inhoud is niet geschikt',
    uitleg: 'Te eng, onjuist, niet passend bij de leeftijd, of iets anders dat niet hoort.',
  },
  {
    waarde: 'rechten',
    label: 'Dit is mijn materiaal, of de rechten kloppen niet',
    uitleg: 'Meldingen over auteursrecht, portretrecht of een licentie die niet klopt.',
  },
  { waarde: 'techniek', label: 'Er werkt iets niet', uitleg: 'De video start niet, de ondertiteling klopt niet.' },
  { waarde: 'anders', label: 'Iets anders', uitleg: '' },
]

export function Melden() {
  const [zoek] = useSearchParams()
  const videoId = zoek.get('video')

  const [soort, setSoort] = useState<Meldingsoort>('inhoud')
  const [bericht, setBericht] = useState('')
  const [email, setEmail] = useState('')
  const [bezig, setBezig] = useState(false)
  const [verstuurd, setVerstuurd] = useState(false)
  const [fout, setFout] = useState<string | null>(null)

  if (verstuurd) {
    return (
      <div className="max-w-prose space-y-4">
        <h1 className="text-3xl font-bold text-diep">Dank u. De melding is binnen.</h1>
        <Kaart>
          <p className="leading-relaxed text-inkt">
            Een redacteur kijkt ernaar. Gaat het over rechten, dan halen we de video in de regel
            direct offline terwijl we het uitzoeken; bij een melding over de inhoud gebeurt dat
            zodra er twijfel is.
          </p>
          <p className="mt-3 leading-relaxed text-inkt">
            {email
              ? 'U hoort van ons op het opgegeven e-mailadres.'
              : 'U heeft geen e-mailadres opgegeven, dus we kunnen niet terugkoppelen. De melding wordt wel bekeken.'}
          </p>
          <p className="mt-3 text-sm text-zacht">
            In deze demo blijft de melding op deze computer staan en gaat er niets naar buiten.
          </p>
        </Kaart>
      </div>
    )
  }

  return (
    <div className="max-w-prose space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-diep">Iets melden</h1>
        <p className="mt-3 text-lg leading-relaxed text-inkt">
          Ziet u iets dat niet hoort? Laat het weten. U hoeft geen account te hebben en geen naam
          achter te laten.
        </p>
      </header>

      {fout ? <Foutmelding bericht={fout} /> : null}

      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault()
          setBezig(true)
          setFout(null)
          api
            .melding({ soort, bericht, email: email || undefined, videoId })
            .then(() => setVerstuurd(true))
            .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
            .finally(() => setBezig(false))
        }}
      >
        <fieldset className="rand-zichtbaar rounded-[var(--radius-zacht)] border border-rand bg-white p-5">
          <legend className="px-2 font-semibold text-inkt">Waar gaat het over?</legend>
          <div className="space-y-3">
            {SOORTEN.map((optie) => (
              <label key={optie.waarde} className="flex items-start gap-3">
                <input
                  type="radio"
                  name="soort"
                  value={optie.waarde}
                  checked={soort === optie.waarde}
                  onChange={() => setSoort(optie.waarde)}
                  className="mt-1 size-4"
                />
                <span>
                  <span className="text-inkt">{optie.label}</span>
                  {optie.uitleg ? (
                    <span className="block text-sm text-zacht">{optie.uitleg}</span>
                  ) : null}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="bericht" className="block font-semibold text-inkt">
            Wat is er aan de hand?
          </label>
          <textarea
            id="bericht"
            required
            minLength={5}
            rows={6}
            value={bericht}
            onChange={(e) => setBericht(e.target.value)}
            className="rand-zichtbaar mt-2 w-full rounded-[var(--radius-zacht)] border border-rand bg-white px-3 py-2 text-base"
          />
          {videoId ? (
            <p className="mt-2 text-sm text-zacht">
              Deze melding wordt gekoppeld aan de video waar u vandaan kwam.
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="email" className="block font-semibold text-inkt">
            E-mailadres <span className="font-normal text-zacht">(mag u weglaten)</span>
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-describedby="email-uitleg"
            className="rand-zichtbaar mt-2 w-full rounded-[var(--radius-zacht)] border border-rand bg-white px-3 py-2 text-base"
          />
          <p id="email-uitleg" className="mt-2 text-sm text-zacht">
            Alleen nodig als u antwoord wilt. Zonder e-mailadres kunnen we de melding wel bekijken,
            maar niet terugkoppelen. Gaat het over rechten op materiaal, dan hebben we wél een
            manier nodig om u te bereiken.
          </p>
        </div>

        <Knop type="submit" disabled={bezig || bericht.trim().length < 5}>
          {bezig ? 'Versturen…' : 'Melding versturen'}
        </Knop>
      </form>
    </div>
  )
}
