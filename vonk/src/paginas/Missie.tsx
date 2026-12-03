import { Kaart, Koppeling } from '../ui/kit.tsx'
import { MERK } from '../merk.ts'
import { MINIMUMDUUR_SECONDEN } from '../domein/leeftijden.ts'

export function Missie() {
  return (
    <div className="max-w-prose space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-diep">Wat we doen, en wat we niet beloven</h1>
        <p className="mt-3 text-lg leading-relaxed text-inkt">
          {MERK.naam} is een kleine videobibliotheek met langere educatieve video&rsquo;s, die door
          mensen zijn uitgezocht. Dat is alles. Hieronder staat precies wat dat wel en niet
          betekent, want aan een belofte die we niet kunnen nakomen heeft niemand iets.
        </p>
      </header>

      <section>
        <h2 className="text-2xl font-bold text-diep">Wat we wel doen</h2>
        <ul className="mt-3 space-y-3 leading-relaxed text-inkt">
          <li>
            <strong className="font-semibold">Elke video is door een mens bekeken.</strong> Niet
            door een filter en niet door een machine. Een redacteur vult een beoordeling in op elf
            punten, van educatieve waarde tot de vraag of er iets angstaanjagends in zit.
          </li>
          <li>
            <strong className="font-semibold">De rechten staan per video vastgelegd.</strong> Wie de
            rechthebbende is, wat er is gecontroleerd, en tot wanneer de afspraak geldt. Weten we
            iets niet, dan gaat de video niet online.
          </li>
          <li>
            <strong className="font-semibold">Er begint nooit zomaar een volgende video.</strong>{' '}
            Geen autoplay, geen aftelling, geen suggesties aan het eind. Wat je daarna doet, kies
            je zelf.
          </li>
          <li>
            <strong className="font-semibold">Er is geen eindeloze lijst.</strong> Je kiest een
            onderwerp en ziet wat er is. Dat is het.
          </li>
          <li>
            <strong className="font-semibold">We houden niet bij wat je kijkt.</strong> Geen
            profiel, geen kijkgeschiedenis, geen advertenties. De instellingen die een ouder
            maakt, staan in de browser en niet bij ons.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-diep">Wat we niet beloven</h2>
        <Kaart className="mt-3">
          <ul className="space-y-3 leading-relaxed text-inkt">
            <li>
              <strong className="font-semibold">Niet dat dit veilig is.</strong> Redactie is
              mensenwerk, en mensen maken fouten. Daarom staat er onder elke video een meldknop en
              is er een procedure om iets binnen een paar dagen offline te halen. Dat is iets
              anders dan een garantie, en we doen niet alsof het hetzelfde is.
            </li>
            <li>
              <strong className="font-semibold">
                Niet dat dit beter is voor de concentratie van je kind.
              </strong>{' '}
              Er is onderzoek dat een verband laat zien tussen veel korte video&rsquo;s kijken en
              zwakkere aandacht. Dat is een verband, geen aangetoonde oorzaak, en er is geen
              onderzoek dat zegt dat langere video&rsquo;s dat herstellen. Wij kiezen voor langere
              video&rsquo;s omdat we denken dat het beter past bij leren — niet omdat het bewezen
              is.
            </li>
            <li>
              <strong className="font-semibold">Niet dat lang automatisch goed is.</strong> Een
              video van twintig minuten kan slechter zijn dan een van acht. Wat erin zit, voor
              welke leeftijd het is en hoe het gemaakt is, weegt zwaarder dan de lengte.
            </li>
            <li>
              <strong className="font-semibold">Niet dat we het grootste aanbod hebben.</strong> Dat
              zullen we ook nooit hebben. Dat is de prijs van alles zelf bekijken.
            </li>
          </ul>
        </Kaart>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-diep">Waarom langere video&rsquo;s</h2>
        <p className="mt-3 leading-relaxed text-inkt">
          We nemen alleen video&rsquo;s op die lang genoeg zijn om één onderwerp uit te werken. De
          ondergrens hangt af van de leeftijd: {MINIMUMDUUR_SECONDEN['6-8'] / 60} minuten voor de
          jongste groep, {MINIMUMDUUR_SECONDEN['9-12'] / 60} minuten voor 9 tot 12 jaar en{' '}
          {MINIMUMDUUR_SECONDEN['13-15'] / 60} minuten daarboven.
        </p>
        <p className="mt-3 leading-relaxed text-inkt">
          Die grenzen zijn een <strong className="font-semibold">redactionele keuze</strong>, geen
          gezondheidsgrens. Er is geen onderzoek dat acht minuten aanwijst als goed of vijf minuten
          als slecht. Het is een manier om korte, snel opvolgende video&rsquo;s buiten de
          bibliotheek te houden. Belangrijker nog zijn drie andere eisen: één onderwerp met opbouw,
          geen video die is gemaakt om in een scroll te zitten, en bij meer dan twintig minuten een
          indeling zodat stoppen net zo makkelijk is als doorkijken.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-diep">Hoe de redactie kiest</h2>
        <p className="mt-3 leading-relaxed text-inkt">
          Elke video gaat langs dezelfde elf punten: educatieve waarde, geschiktheid voor de
          leeftijd, betrouwbaarheid en actualiteit, taal en begrijpelijkheid, geweld en
          angstaanjagende elementen, commerciële beïnvloeding, beeldvorming en inclusiviteit, duur,
          ondertiteling en toegankelijkheid, de status van de rechten, en tot wanneer die rechten
          gelden.
        </p>
        <p className="mt-3 leading-relaxed text-inkt">
          Pas als dat allemaal is ingevuld én een redacteur met naam de video heeft goedgekeurd,
          kan hij gepubliceerd worden. Er is geen route in het systeem waarlangs dat automatisch
          gebeurt.
        </p>
        <p className="mt-5">
          <Koppeling naar="/ouders" soort="rand">
            Naar de instellingen voor ouders
          </Koppeling>
        </p>
      </section>
    </div>
  )
}
