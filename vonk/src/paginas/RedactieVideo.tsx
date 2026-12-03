import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { categorieOpId } from '../domein/categorieen.ts'
import { datumNederlands, vandaagIso } from '../domein/datum.ts'
import { duurKort, MINIMUMDUUR_SECONDEN } from '../domein/leeftijden.ts'
import { LICENTIE_LABELS, TOEGESTANE_LICENTIES, naamsvermeldingTekst } from '../domein/licenties.ts'
import type { RedactieVideo as RedactieVideoType } from '../domein/publiek.ts'
import { STATUS_LABELS } from '../domein/status.ts'
import type { Derdenstatus, Licentie, Status } from '../domein/types.ts'
import { api, ApiFout } from '../ui/api.ts'
import { Foutmelding, Kaart, Knop, Laden, Markering } from '../ui/kit.tsx'
import { invoerStijl, Veld } from './RedactieOverzicht.tsx'

const DERDEN_KEUZES: { waarde: Derdenstatus; label: string }[] = [
  { waarde: 'niet_aanwezig', label: 'Zit er niet in' },
  { waarde: 'vrijgegeven', label: 'Vrijgegeven' },
  { waarde: 'niet_vrijgegeven', label: 'Niet vrijgegeven' },
  { waarde: 'onbekend', label: 'Weet ik niet' },
]

const DERDEN_VELDEN = [
  { sleutel: 'muziek', label: 'Muziek', hulp: 'Ook achtergrondmuziek en jingles.' },
  { sleutel: 'beeld', label: 'Beeld van derden', hulp: 'Stockbeeld, foto’s, kaarten, animaties.' },
  { sleutel: 'portret', label: 'Portretrecht', hulp: 'Mensen in beeld; bij kinderen ook hun ouders.' },
  { sleutel: 'archief', label: 'Archiefmateriaal', hulp: 'Oud beeld of geluid uit een archief.' },
] as const

export function RedactieVideoPagina() {
  const { id } = useParams<{ id: string }>()
  const [video, setVideo] = useState<RedactieVideoType | null>(null)
  const [fout, setFout] = useState<string | null>(null)
  const vandaag = vandaagIso()

  useEffect(() => {
    if (!id) return
    api.redactie
      .video(id)
      .then((antwoord) => setVideo(antwoord.video))
      .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
  }, [id])

  if (fout) return <Foutmelding bericht={fout} />
  if (!video) return <Laden wat="De video" />

  const categorie = categorieOpId(video.categorieId)
  const zichtbaar = video.status === 'gepubliceerd' && video.blokkades.length === 0

  return (
    <div className="space-y-6">
      <nav aria-label="Kruimelpad" className="text-sm text-zacht">
        <Link to="/redactie" className="text-rust underline underline-offset-4">
          Redactie
        </Link>
        <span aria-hidden="true"> › </span>
        <span>{video.titel}</span>
      </nav>

      <header className="space-y-3">
        <h1 className="text-3xl font-bold text-diep">{video.titel}</h1>
        <div className="flex flex-wrap gap-2">
          <Markering>{STATUS_LABELS[video.status]}</Markering>
          {video.effectieveStatus !== video.status ? (
            <Markering toon="blok">feitelijk: {STATUS_LABELS[video.effectieveStatus]}</Markering>
          ) : null}
          {zichtbaar ? <Markering toon="goed">zichtbaar op de site</Markering> : null}
          {video.demo ? <Markering toon="let-op">demo</Markering> : null}
        </div>
        <p className="text-sm text-zacht">
          {categorie?.naam ?? video.categorieId} · {video.leeftijdsgroep} ·{' '}
          {duurKort(video.duurSeconden)} (ondergrens voor deze groep:{' '}
          {MINIMUMDUUR_SECONDEN[video.leeftijdsgroep] / 60} min) · {video.maker.naam}
        </p>
      </header>

      <Blokkades video={video} />
      <Statusbalk video={video} opGewijzigd={setVideo} />
      <Rechtenformulier video={video} opGewijzigd={setVideo} vandaag={vandaag} />
      <Beoordelingsformulier video={video} opGewijzigd={setVideo} />
      <Logboek video={video} />
    </div>
  )
}

function Blokkades({ video }: { video: RedactieVideoType }) {
  if (video.blokkades.length === 0) {
    return (
      <Kaart className="border-[#bcdccd] bg-[#e4f0ea]">
        <h2 className="font-bold text-[#14543c]">Niets blokkeert publicatie.</h2>
        <p className="mt-1 text-sm text-[#14543c]">
          De rechten zijn vandaag geldig, de beoordeling is compleet, en er staat niets op
          &lsquo;weet ik niet&rsquo;.
        </p>
      </Kaart>
    )
  }
  return (
    <Kaart className="border-[#eec4c0] bg-[#fbe6e4]">
      <h2 className="font-bold text-[#7d2420]">
        Wat publicatie nu blokkeert ({video.blokkades.length})
      </h2>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-[#7d2420]">
        {video.blokkades.map((blokkade) => (
          <li key={blokkade.code + blokkade.uitleg}>{blokkade.uitleg}</li>
        ))}
      </ul>
    </Kaart>
  )
}

function Statusbalk({
  video,
  opGewijzigd,
}: {
  video: RedactieVideoType
  opGewijzigd: (video: RedactieVideoType) => void
}) {
  const [reden, setReden] = useState('')
  const [wie, setWie] = useState('')
  const [fout, setFout] = useState<string | null>(null)
  const [bezig, setBezig] = useState(false)

  function zet(naar: Status) {
    setBezig(true)
    setFout(null)
    api.redactie
      .status(video.id, naar, reden, wie || undefined)
      .then((antwoord) => {
        opGewijzigd(antwoord.video)
        setReden('')
      })
      .catch((f: unknown) => {
        if (f instanceof ApiFout) {
          const extra = f.extra as { blokkades?: { uitleg: string }[] } | undefined
          if (extra?.blokkades && extra.blokkades.length > 0) {
            setFout(
              `${f.message} ${extra.blokkades.map((b) => b.uitleg).join(' ')}`,
            )
            return
          }
          setFout(f.message)
          return
        }
        setFout(f instanceof Error ? f.message : 'Onbekende fout')
      })
      .finally(() => setBezig(false))
  }

  return (
    <Kaart>
      <h2 className="text-xl font-bold text-diep">Status</h2>
      <p className="mt-1 text-sm text-zacht">
        Alleen overgangen die in het schema staan zijn mogelijk. Publiceren kan pas als de lijst
        met blokkades leeg is — de server controleert dat opnieuw, ook als de knop hier wel
        verschijnt.
      </p>

      {fout ? <div className="mt-3"><Foutmelding bericht={fout} /></div> : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Veld label="Wie doet dit" id="s-wie">
          <input
            id="s-wie"
            value={wie}
            onChange={(e) => setWie(e.target.value)}
            placeholder="naam van de redacteur"
            className={invoerStijl}
          />
        </Veld>
        <Veld label="Reden" id="s-reden" hulp="Komt in het logboek te staan.">
          <input
            id="s-reden"
            value={reden}
            onChange={(e) => setReden(e.target.value)}
            className={invoerStijl}
          />
        </Veld>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {video.volgendeStatussen.length === 0 ? (
          <p className="text-zacht">Vanuit deze status is geen overgang mogelijk.</p>
        ) : (
          video.volgendeStatussen.map((naar) => {
            const publiceren = naar === 'gepubliceerd'
            const geblokkeerd = publiceren && video.blokkades.length > 0
            return (
              <Knop
                key={naar}
                soort={publiceren ? 'hoofd' : naar === 'afgewezen' ? 'waarschuwing' : 'rand'}
                disabled={bezig || geblokkeerd}
                onClick={() => zet(naar)}
              >
                {publiceren ? 'Publiceren' : `Naar ${STATUS_LABELS[naar].toLowerCase()}`}
                {geblokkeerd ? ' (geblokkeerd)' : ''}
              </Knop>
            )
          })
        )}
      </div>
    </Kaart>
  )
}

function Rechtenformulier({
  video,
  opGewijzigd,
  vandaag,
}: {
  video: RedactieVideoType
  opGewijzigd: (video: RedactieVideoType) => void
  vandaag: string
}) {
  const [concept, setConcept] = useState(video.rechten)
  const [fout, setFout] = useState<string | null>(null)
  const [bezig, setBezig] = useState(false)
  const [bewaard, setBewaard] = useState(false)

  useEffect(() => setConcept(video.rechten), [video.rechten])

  function bewaar() {
    setBezig(true)
    setFout(null)
    api.redactie
      .rechten(video.id, concept as unknown as Record<string, unknown>)
      .then((antwoord) => {
        opGewijzigd(antwoord.video)
        setBewaard(true)
      })
      .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
      .finally(() => setBezig(false))
  }

  return (
    <Kaart>
      <h2 className="text-xl font-bold text-diep">Rechten</h2>
      <p className="mt-1 text-sm text-zacht">
        Een licentielabel zegt alleen wat de uploader toestaat. Over muziek, beeld van derden,
        portretrecht en archiefmateriaal zegt het niets — daarom staan die hier apart, met
        &lsquo;weet ik niet&rsquo; als geldig en blokkerend antwoord.
      </p>

      {fout ? <div className="mt-3"><Foutmelding bericht={fout} /></div> : null}
      {bewaard ? (
        <p role="status" className="mt-3 text-[#14543c]">
          Opgeslagen.
        </p>
      ) : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Veld label="Contentmodel" id="r-model">
          <select
            id="r-model"
            value={concept.model}
            onChange={(e) =>
              setConcept({ ...concept, model: e.target.value as typeof concept.model })
            }
            className={invoerStijl}
          >
            <option value="A-direct">A — directe afspraak met de rechthebbende</option>
            <option value="B-open">B — open licentie</option>
            <option value="D-eigen">D — eigen productie</option>
          </select>
          {/* Model C (YouTube insluiten) staat hier niet, en bestaat ook niet in
              het type. Zie docs/FASE-1-STRATEGIE.md §6. */}
        </Veld>

        <Veld label="Licentie" id="r-licentie">
          <select
            id="r-licentie"
            value={concept.licentie}
            onChange={(e) => setConcept({ ...concept, licentie: e.target.value as Licentie })}
            className={invoerStijl}
          >
            {TOEGESTANE_LICENTIES.map((licentie) => (
              <option key={licentie} value={licentie}>
                {LICENTIE_LABELS[licentie]}
              </option>
            ))}
          </select>
        </Veld>

        <Veld label="Rechthebbende" id="r-rechthebbende">
          <input
            id="r-rechthebbende"
            value={concept.rechthebbende}
            onChange={(e) => setConcept({ ...concept, rechthebbende: e.target.value })}
            className={invoerStijl}
          />
        </Veld>

        <Veld label="Herkomst (URL)" id="r-herkomst">
          <input
            id="r-herkomst"
            type="url"
            value={concept.herkomstUrl ?? ''}
            onChange={(e) => setConcept({ ...concept, herkomstUrl: e.target.value || undefined })}
            className={invoerStijl}
          />
        </Veld>

        <div className="sm:col-span-2">
          <Veld
            label="Naamsvermelding"
            id="r-naamsvermelding"
            hulp="Verplicht bij CC BY en CC BY-SA. Komt zichtbaar onder de video te staan."
          >
            <textarea
              id="r-naamsvermelding"
              rows={2}
              value={concept.naamsvermelding ?? ''}
              onChange={(e) =>
                setConcept({ ...concept, naamsvermelding: e.target.value || undefined })
              }
              className={invoerStijl}
            />
          </Veld>
          <div className="mt-2">
            <Knop
              soort="stil"
              onClick={() =>
                setConcept({
                  ...concept,
                  naamsvermelding: naamsvermeldingTekst({
                    titel: video.titel,
                    maker: video.maker.naam,
                    licentie: concept.licentie,
                    herkomstUrl: concept.herkomstUrl,
                  }),
                })
              }
            >
              Tekst voorstellen
            </Knop>
          </div>
        </div>

        <Veld label="Ingangsdatum" id="r-ingang">
          <input
            id="r-ingang"
            type="date"
            value={concept.ingangsdatum}
            onChange={(e) => setConcept({ ...concept, ingangsdatum: e.target.value })}
            className={invoerStijl}
          />
        </Veld>

        <Veld
          label="Einddatum"
          id="r-eind"
          hulp={
            concept.einddatum
              ? `Laatste dag waarop de video zichtbaar is: ${datumNederlands(concept.einddatum)}.`
              : 'Leeg = onbepaalde tijd.'
          }
        >
          <input
            id="r-eind"
            type="date"
            value={concept.einddatum ?? ''}
            onChange={(e) => setConcept({ ...concept, einddatum: e.target.value || null })}
            className={invoerStijl}
          />
        </Veld>

        <Veld label="Gebieden" id="r-gebieden" hulp="Komma's ertussen, bijv. NL, BE of wereldwijd.">
          <input
            id="r-gebieden"
            value={concept.gebieden.join(', ')}
            onChange={(e) =>
              setConcept({
                ...concept,
                gebieden: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
              })
            }
            className={invoerStijl}
          />
        </Veld>

        <Veld label="Talen" id="r-talen">
          <input
            id="r-talen"
            value={concept.talen.join(', ')}
            onChange={(e) =>
              setConcept({
                ...concept,
                talen: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
              })
            }
            className={invoerStijl}
          />
        </Veld>

        <Veld label="Verwijzing naar de overeenkomst" id="r-ovk" hulp="Bij model A.">
          <input
            id="r-ovk"
            value={concept.overeenkomstRef ?? ''}
            onChange={(e) =>
              setConcept({ ...concept, overeenkomstRef: e.target.value || undefined })
            }
            className={invoerStijl}
          />
        </Veld>
      </div>

      <fieldset className="mt-6 rand-zichtbaar rounded-[var(--radius-zacht)] border border-rand p-4">
        <legend className="px-2 font-semibold text-inkt">Materiaal van derden</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {DERDEN_VELDEN.map((veld) => (
            <Veld key={veld.sleutel} label={veld.label} id={`r-${veld.sleutel}`} hulp={veld.hulp}>
              <select
                id={`r-${veld.sleutel}`}
                value={concept.derden[veld.sleutel]}
                onChange={(e) =>
                  setConcept({
                    ...concept,
                    derden: { ...concept.derden, [veld.sleutel]: e.target.value as Derdenstatus },
                  })
                }
                className={invoerStijl}
              >
                {DERDEN_KEUZES.map((keuze) => (
                  <option key={keuze.waarde} value={keuze.waarde}>
                    {keuze.label}
                  </option>
                ))}
              </select>
            </Veld>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6 rand-zichtbaar rounded-[var(--radius-zacht)] border border-rand p-4">
        <legend className="px-2 font-semibold text-inkt">Wat mag er met het materiaal</legend>
        <div className="space-y-2">
          {(
            [
              ['commercieelToegestaan', 'Commercieel gebruik toegestaan (nodig bij een betaald aanbod)'],
              ['bewerkenToegestaan', 'Bewerken toegestaan'],
              ['ondertitelenToegestaan', 'Ondertitelen toegestaan'],
              ['vrijwaring', 'De rechthebbende vrijwaart ons bij claims'],
            ] as const
          ).map(([sleutel, label]) => (
            <label key={sleutel} className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={concept[sleutel]}
                onChange={(e) => setConcept({ ...concept, [sleutel]: e.target.checked })}
                className="mt-1 size-4"
              />
              <span className="text-inkt">{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="mt-4 text-sm text-zacht">
        Vandaag is {datumNederlands(vandaag)}. De poort rekent met die datum.
      </p>

      <div className="mt-4">
        <Knop onClick={bewaar} disabled={bezig}>
          {bezig ? 'Bezig…' : 'Rechten opslaan'}
        </Knop>
      </div>
    </Kaart>
  )
}

function Beoordelingsformulier({
  video,
  opGewijzigd,
}: {
  video: RedactieVideoType
  opGewijzigd: (video: RedactieVideoType) => void
}) {
  const leeg = {
    beoordelaar: '',
    datum: vandaagIso(),
    herbeoordelenOp: '',
    educatieveWaarde: 3 as const,
    betrouwbaarheid: 3 as const,
    leeftijdPassend: false,
    taalHelder: false,
    duurPassend: false,
    gevoeligheden: [] as string[],
    commercieleBeinvloeding: 'geen' as const,
    inclusiviteitOpmerking: '',
    toegankelijkheidOpmerking: '',
    opmerkingen: '',
  }
  const [concept, setConcept] = useState(video.beoordeling ?? leeg)
  const [fout, setFout] = useState<string | null>(null)
  const [bezig, setBezig] = useState(false)
  const [bewaard, setBewaard] = useState(false)

  useEffect(() => setConcept(video.beoordeling ?? leeg), [video.beoordeling])

  function bewaar() {
    setBezig(true)
    setFout(null)
    api.redactie
      .beoordeling(video.id, concept as unknown as Record<string, unknown>)
      .then((antwoord) => {
        opGewijzigd(antwoord.video)
        setBewaard(true)
      })
      .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
      .finally(() => setBezig(false))
  }

  return (
    <Kaart>
      <h2 className="text-xl font-bold text-diep">Inhoudelijke beoordeling</h2>
      <p className="mt-1 text-sm text-zacht">
        Hulpmiddelen mogen een beoordeling voorbereiden, maar hier moet een mens staan. Zonder naam
        en datum kan de video niet gepubliceerd worden.
      </p>

      {fout ? <div className="mt-3"><Foutmelding bericht={fout} /></div> : null}
      {bewaard ? (
        <p role="status" className="mt-3 text-[#14543c]">
          Opgeslagen.
        </p>
      ) : null}

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Veld label="Beoordelaar" id="b-wie">
          <input
            id="b-wie"
            value={concept.beoordelaar}
            onChange={(e) => setConcept({ ...concept, beoordelaar: e.target.value })}
            className={invoerStijl}
          />
        </Veld>
        <Veld label="Datum" id="b-datum">
          <input
            id="b-datum"
            type="date"
            value={concept.datum}
            onChange={(e) => setConcept({ ...concept, datum: e.target.value })}
            className={invoerStijl}
          />
        </Veld>
        <Veld
          label="Opnieuw beoordelen op"
          id="b-her"
          hulp="Is deze datum voorbij, dan verdwijnt de video van de site."
        >
          <input
            id="b-her"
            type="date"
            value={concept.herbeoordelenOp}
            onChange={(e) => setConcept({ ...concept, herbeoordelenOp: e.target.value })}
            className={invoerStijl}
          />
        </Veld>
        <Veld label="Commerciële beïnvloeding" id="b-commercieel">
          <select
            id="b-commercieel"
            value={concept.commercieleBeinvloeding}
            onChange={(e) =>
              setConcept({
                ...concept,
                commercieleBeinvloeding: e.target.value as typeof concept.commercieleBeinvloeding,
              })
            }
            className={invoerStijl}
          >
            <option value="geen">Geen</option>
            <option value="merk_zichtbaar">Merk zichtbaar in beeld</option>
            <option value="gesponsord">Gesponsorde inhoud</option>
          </select>
        </Veld>
        <Veld label="Educatieve waarde (1-5)" id="b-educatief">
          <input
            id="b-educatief"
            type="number"
            min="1"
            max="5"
            value={concept.educatieveWaarde}
            onChange={(e) =>
              setConcept({
                ...concept,
                educatieveWaarde: Number(e.target.value) as typeof concept.educatieveWaarde,
              })
            }
            className={invoerStijl}
          />
        </Veld>
        <Veld label="Betrouwbaarheid (1-5)" id="b-betrouwbaar">
          <input
            id="b-betrouwbaar"
            type="number"
            min="1"
            max="5"
            value={concept.betrouwbaarheid}
            onChange={(e) =>
              setConcept({
                ...concept,
                betrouwbaarheid: Number(e.target.value) as typeof concept.betrouwbaarheid,
              })
            }
            className={invoerStijl}
          />
        </Veld>
        <div className="sm:col-span-2">
          <Veld
            label="Gevoeligheden"
            id="b-gevoelig"
            hulp="Komma's ertussen. Komt als waarschuwing boven de video te staan."
          >
            <input
              id="b-gevoelig"
              value={concept.gevoeligheden.join(', ')}
              onChange={(e) =>
                setConcept({
                  ...concept,
                  gevoeligheden: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
              className={invoerStijl}
            />
          </Veld>
        </div>
        <div className="sm:col-span-2">
          <Veld label="Opmerkingen" id="b-opmerkingen" hulp="Intern. Niet zichtbaar op de site.">
            <textarea
              id="b-opmerkingen"
              rows={3}
              value={concept.opmerkingen}
              onChange={(e) => setConcept({ ...concept, opmerkingen: e.target.value })}
              className={invoerStijl}
            />
          </Veld>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {(
          [
            ['leeftijdPassend', 'Passend bij de ingestelde leeftijdsgroep'],
            ['taalHelder', 'Taal is helder en begrijpelijk voor deze leeftijd'],
            ['duurPassend', 'Duur en opbouw passen bij een langere kijkervaring'],
          ] as const
        ).map(([sleutel, label]) => (
          <label key={sleutel} className="flex items-start gap-3">
            <input
              type="checkbox"
              checked={concept[sleutel]}
              onChange={(e) => setConcept({ ...concept, [sleutel]: e.target.checked })}
              className="mt-1 size-4"
            />
            <span className="text-inkt">{label}</span>
          </label>
        ))}
      </div>

      <div className="mt-4">
        <Knop onClick={bewaar} disabled={bezig}>
          {bezig ? 'Bezig…' : 'Beoordeling opslaan'}
        </Knop>
      </div>
    </Kaart>
  )
}

function Logboek({ video }: { video: RedactieVideoType }) {
  return (
    <Kaart>
      <h2 className="text-xl font-bold text-diep">Logboek</h2>
      <p className="mt-1 text-sm text-zacht">
        Elke statuswijziging komt hier terecht, met wie het deed en waarom.
      </p>
      {video.logboek.length === 0 ? (
        <p className="mt-3 text-zacht">Nog geen regels.</p>
      ) : (
        <ol className="mt-3 space-y-2 text-sm">
          {[...video.logboek].reverse().map((regel, index) => (
            <li key={`${regel.wanneer}-${index}`} className="border-b border-rand pb-2 last:border-0">
              <span className="font-semibold text-inkt">
                {STATUS_LABELS[regel.van]} → {STATUS_LABELS[regel.naar]}
              </span>
              <span className="block text-zacht">
                {new Date(regel.wanneer).toLocaleString('nl-NL')} · {regel.wie} · {regel.reden}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Kaart>
  )
}
