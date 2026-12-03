import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIEEN, mvpCategorieen } from '../domein/categorieen.ts'
import { LEEFTIJDSGROEPEN, LEEFTIJD_LABELS, MINIMUMDUUR_SECONDEN, MVP_LEEFTIJDSGROEPEN } from '../domein/leeftijden.ts'
import type { Leeftijdsgroep } from '../domein/types.ts'
import { useOuderinstelling } from '../ui/instellingen.ts'
import { Kaart, Knop, Markering } from '../ui/kit.tsx'

const POORT_SLEUTEL = 'vonk.ouderpoort'

export function Ouders() {
  const [open, setOpen] = useState(() => {
    try {
      return sessionStorage.getItem(POORT_SLEUTEL) === 'open'
    } catch {
      return false
    }
  })

  return (
    <div className="max-w-prose space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-diep">Voor ouders en verzorgers</h1>
        <p className="mt-3 text-lg leading-relaxed text-inkt">
          Wat uw kind hier kan zien, wat u kunt instellen, en wat wij wel en niet van uw kind
          weten.
        </p>
      </header>

      <Uitleg />

      {open ? (
        <Instellingen />
      ) : (
        <Ouderpoort
          opOpenen={() => {
            setOpen(true)
            try {
              sessionStorage.setItem(POORT_SLEUTEL, 'open')
            } catch {
              // Niet kunnen onthouden is niet erg: dan staat de vraag er straks weer.
            }
          }}
        />
      )}

      <Privacy />
    </div>
  )
}

function Uitleg() {
  return (
    <section>
      <h2 className="text-2xl font-bold text-diep">Hoe de redactie kiest</h2>
      <p className="mt-3 leading-relaxed text-inkt">
        Elke video wordt door een redacteur bekeken en beoordeeld op elf punten. Pas als die
        beoordeling compleet is én de rechten op de video zijn vastgelegd, kan hij gepubliceerd
        worden. Het systeem staat publiceren niet toe zolang er één ding ontbreekt — ook niet als
        een redacteur het zou willen.
      </p>
      <Kaart className="mt-4">
        <h3 className="font-bold text-diep">Waarop elke video wordt beoordeeld</h3>
        <ol className="mt-3 list-decimal space-y-1 pl-5 leading-relaxed text-inkt">
          <li>Educatieve waarde</li>
          <li>Geschiktheid voor de beoogde leeftijd</li>
          <li>Betrouwbaarheid en actualiteit</li>
          <li>Taal en begrijpelijkheid</li>
          <li>Geweld, angstaanjagende elementen en andere gevoeligheden</li>
          <li>Commerciële beïnvloeding en reclame</li>
          <li>Beeldvorming, inclusiviteit en respect</li>
          <li>Duur en geschiktheid voor een langere kijkervaring</li>
          <li>Ondertiteling en toegankelijkheid</li>
          <li>Status van de auteursrechten en de licentie</li>
          <li>Tot wanneer de rechten gelden</li>
        </ol>
        <p className="mt-3 text-sm text-zacht">
          Video&rsquo;s worden periodiek opnieuw bekeken. Is die datum voorbij, dan verdwijnt de
          video uit het aanbod tot iemand ernaar heeft gekeken.
        </p>
      </Kaart>
    </section>
  )
}

/**
 * Een drempel, geen slot.
 *
 * Een echt slot vraagt een account met een wachtwoord, en dat betekent
 * persoonsgegevens van een ouder opslaan. Dat doen we in deze versie niet. Dit
 * is een rekenvraag die een kind van negen makkelijk kan oplossen — het punt is
 * dat het niet per ongeluk gebeurt, niet dat het onmogelijk is. We zeggen dat
 * hier ook gewoon, in plaats van te doen alsof dit beveiliging is.
 */
function Ouderpoort({ opOpenen }: { opOpenen: () => void }) {
  const som = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 7)
    const b = 7 + Math.floor(Math.random() * 7)
    return { a, b, antwoord: a * b }
  }, [])
  const [invoer, setInvoer] = useState('')
  const [misgegaan, setMisgegaan] = useState(false)

  return (
    <Kaart>
      <h2 className="text-xl font-bold text-diep">Instellingen</h2>
      <p className="mt-2 leading-relaxed text-inkt">
        Om te voorkomen dat een kind hier per ongeluk iets verandert: hoeveel is{' '}
        <strong className="font-semibold">
          {som.a} &times; {som.b}
        </strong>
        ?
      </p>
      <form
        className="mt-4 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (Number(invoer) === som.antwoord) {
            opOpenen()
          } else {
            setMisgegaan(true)
          }
        }}
      >
        <div>
          <label htmlFor="poort" className="block text-sm font-semibold text-inkt">
            Uitkomst
          </label>
          <input
            id="poort"
            type="number"
            inputMode="numeric"
            value={invoer}
            onChange={(e) => {
              setInvoer(e.target.value)
              setMisgegaan(false)
            }}
            aria-describedby={misgegaan ? 'poort-fout' : undefined}
            className="rand-zichtbaar mt-1 w-28 rounded-[var(--radius-zacht)] border border-rand bg-white px-3 py-2 text-base"
          />
        </div>
        <Knop type="submit">Verder</Knop>
      </form>
      {misgegaan ? (
        <p id="poort-fout" role="alert" className="mt-3 text-[#7d2420]">
          Dat klopt niet. Probeer het nog eens.
        </p>
      ) : null}
      <p className="mt-4 text-sm text-zacht">
        Dit is een drempel en geen slot. Een echt slot vraagt een account met een wachtwoord, en
        dan zouden we gegevens van u moeten opslaan. Dat doen we in deze versie niet.
      </p>
    </Kaart>
  )
}

function Instellingen() {
  const { instelling, bewaar } = useOuderinstelling()
  const [bewaard, setBewaard] = useState(false)

  function zetLeeftijd(groep: Leeftijdsgroep) {
    bewaar({ ...instelling, leeftijdsgroep: groep })
    setBewaard(true)
  }

  function wisselCategorie(id: string) {
    const uit = instelling.uitgezetteCategorieen.includes(id)
      ? instelling.uitgezetteCategorieen.filter((c) => c !== id)
      : [...instelling.uitgezetteCategorieen, id]
    bewaar({ ...instelling, uitgezetteCategorieen: uit })
    setBewaard(true)
  }

  function zetPauze(minuten: number | null) {
    bewaar({ ...instelling, pauzeherinneringMinuten: minuten })
    setBewaard(true)
  }

  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-bold text-diep">Instellingen</h2>
      {bewaard ? (
        <p role="status" className="text-[#14543c]">
          Opgeslagen in deze browser.
        </p>
      ) : null}

      <Kaart>
        <h3 className="font-bold text-diep">Leeftijd</h3>
        <p className="mt-1 text-sm text-zacht">
          Bepaalt welke video&rsquo;s te zien zijn en welke minimumduur de redactie aanhoudt.
        </p>
        <div className="mt-3 space-y-2">
          {LEEFTIJDSGROEPEN.map((groep) => {
            const beschikbaar = MVP_LEEFTIJDSGROEPEN.includes(groep)
            return (
              <label key={groep} className="flex items-start gap-3">
                <input
                  type="radio"
                  name="leeftijd"
                  checked={instelling.leeftijdsgroep === groep}
                  onChange={() => zetLeeftijd(groep)}
                  disabled={!beschikbaar}
                  className="mt-1 size-4"
                />
                <span>
                  <span className={beschikbaar ? 'text-inkt' : 'text-zacht'}>
                    {LEEFTIJD_LABELS[groep]}
                  </span>
                  <span className="ml-2 text-sm text-zacht">
                    (vanaf {MINIMUMDUUR_SECONDEN[groep] / 60} min)
                  </span>
                  {!beschikbaar ? (
                    <span className="ml-2">
                      <Markering>nog geen aanbod</Markering>
                    </span>
                  ) : null}
                </span>
              </label>
            )
          })}
        </div>
      </Kaart>

      <Kaart>
        <h3 className="font-bold text-diep">Onderwerpen</h3>
        <p className="mt-1 text-sm text-zacht">
          Zet uit wat u niet wilt laten zien. Uitgezette onderwerpen verdwijnen uit het menu en uit
          de overzichten.
        </p>
        <div className="mt-3 space-y-2">
          {mvpCategorieen().map((categorie) => (
            <label key={categorie.id} className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={!instelling.uitgezetteCategorieen.includes(categorie.id)}
                onChange={() => wisselCategorie(categorie.id)}
                className="mt-1 size-4"
              />
              <span>
                <span className="text-inkt">{categorie.naam}</span>
                <span className="block text-sm text-zacht">{categorie.omschrijving}</span>
              </span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-sm text-zacht">
          Later komen er meer onderwerpen bij:{' '}
          {CATEGORIEEN.filter((c) => !c.inMvp)
            .map((c) => c.naam.toLowerCase())
            .join(', ')}
          .
        </p>
      </Kaart>

      <Kaart>
        <h3 className="font-bold text-diep">Pauzeherinnering</h3>
        <p className="mt-1 text-sm text-zacht">
          Een vriendelijk bericht na een tijdje kijken. Het stopt de video niet en blokkeert niets;
          het staat er alleen even.
        </p>
        <div className="mt-3 space-y-2">
          {[null, 20, 30, 45].map((minuten) => (
            <label key={String(minuten)} className="flex items-center gap-3">
              <input
                type="radio"
                name="pauze"
                checked={instelling.pauzeherinneringMinuten === minuten}
                onChange={() => zetPauze(minuten)}
                className="size-4"
              />
              <span className="text-inkt">
                {minuten === null ? 'Geen herinnering' : `Na ${minuten} minuten kijken`}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-sm text-zacht">
          De teller loopt in de browser en alleen terwijl er echt wordt gekeken. Er wordt niets
          opgeslagen en niets verstuurd.
        </p>
      </Kaart>
    </section>
  )
}

function Privacy() {
  return (
    <section>
      <h2 className="text-2xl font-bold text-diep">Wat wij van uw kind weten</h2>
      <Kaart className="mt-3">
        <p className="font-semibold text-inkt">Niets.</p>
        <p className="mt-2 leading-relaxed text-inkt">
          Er is geen account voor kinderen, geen naam, geen bijnaam en geen kijkgeschiedenis. De
          instellingen hierboven staan in de browser van dit apparaat en komen niet bij ons
          terecht. Daarom verhuizen ze ook niet mee naar een andere telefoon — dat is het nadeel
          van deze keuze, en wij vinden dat het opweegt tegen het alternatief.
        </p>
        <h3 className="mt-4 font-bold text-diep">Waarom er geen kijkoverzicht is</h3>
        <p className="mt-2 leading-relaxed text-inkt">
          Een overzicht van wat uw kind heeft gekeken klinkt als een service, maar het betekent dat
          wij per kind moeten gaan bijhouden wat het bekijkt. Dat is precies de registratie waarvan
          we zeggen dat we die niet doen. Voor een kind van twaalf is het ook een vorm van toezicht
          die het gesprek thuis zelden beter maakt. Wat u wél kunt zien is wat er in de ingestelde
          onderwerpen beschikbaar is — hetzelfde inzicht, zonder dossier.
        </p>
        <h3 className="mt-4 font-bold text-diep">Geen derde partijen in de pagina</h3>
        <p className="mt-2 leading-relaxed text-inkt">
          De video&rsquo;s staan bij ons, niet in een ingesloten speler van een ander platform. Dat
          is een bewuste keuze: een ingesloten speler brengt advertenties, aanbevelingen en cookies
          van een ander bedrijf mee in de pagina van uw kind. Deze site haalt niets van buiten op
          — geen lettertypen, geen statistiek, geen knoppen van sociale media.
        </p>
        <p className="mt-4">
          <Link to="/melden" className="text-rust underline underline-offset-4">
            Een video melden
          </Link>
        </p>
      </Kaart>
    </section>
  )
}
