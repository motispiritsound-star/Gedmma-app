import { useState } from 'react'
import { Kaart } from '../ui/kit.tsx'

/**
 * Elk belangrijk feit op deze pagina heeft een bron, of het staat er niet.
 *
 * Twee regels waar niet van wordt afgeweken:
 * - Geen medische claims. Niet over het brein, niet over verslaving.
 * - Onderscheid tussen een verband en een oorzaak, elke keer.
 */

type Bron = { tekst: string; url: string; kanttekening?: string }

type Onderwerp = {
  id: string
  vraag: string
  voorWie: 'kind' | 'ouder' | 'beide'
  antwoord: string[]
  bronnen?: Bron[]
}

const ONDERWERPEN: Onderwerp[] = [
  {
    id: 'scrollen',
    vraag: 'Wat gebeurt er als je lang blijft scrollen?',
    voorWie: 'beide',
    antwoord: [
      'Eerlijk antwoord: dat weten we niet precies. Er is onderzoek dat een verband vindt tussen veel korte video’s kijken en zwakkere aandacht en zelfbeheersing. Zo’n verband betekent dat de twee samen voorkomen.',
      'Het betekent niet dat het ene het andere veroorzaakt. Het kan ook andersom zijn: iemand die moeite heeft om zijn aandacht vast te houden, kiest misschien juist korte video’s. Of er is iets anders dat beide verklaart, zoals slecht slapen of verveling.',
      'Wat je wel kunt merken: dat je niet meer weet hoe lang je bezig bent, en dat je niet had besloten om te beginnen. Dat is geen medische kwestie maar wel iets om op te letten.',
    ],
    bronnen: [
      {
        tekst: 'Systematische review over kort videogebruik en aandacht bij jongeren (2026)',
        url: 'https://www.tandfonline.com/doi/full/10.1080/02673843.2026.2623337',
      },
      {
        tekst: 'Onderzoek onder basisschoolkinderen: samenhang met onoplettend gedrag (2025)',
        url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12230358/',
        kanttekening: 'Cross-sectioneel onderzoek: het meet op één moment en kan geen oorzaak aantonen.',
      },
      {
        tekst: 'Samenvatting van een meta-analyse uit 2025',
        url: 'https://www.psychologytoday.com/us/blog/no-more-fomo/202602/short-videos-big-impact-on-youth-mental-health',
        kanttekening:
          'Secundaire bron. De genoemde effectgroottes zijn niet in de publicatie zelf nagekeken.',
      },
    ],
  },
  {
    id: 'aanbevelingen',
    vraag: 'Hoe werken aanbevelingen?',
    voorWie: 'beide',
    antwoord: [
      'Een app die video’s aanraadt, kijkt naar wat je eerder deed: waar je bleef hangen, wat je afmaakte, waar je op drukte. Daaruit maakt hij een voorspelling van wat je nog langer vasthoudt.',
      'Dat is niet hetzelfde als wat goed voor je is, en ook niet hetzelfde als wat waar is. Het is een voorspelling van wat je zult blijven kijken.',
      'Daarom werkt het ook zo goed. En daarom heeft deze site het niet: wij weten niet wat jij eerder keek, dus we kunnen niets voorspellen. Wat je hier ziet, heeft een redacteur uitgezocht voor een leeftijdsgroep — niet voor jou persoonlijk.',
    ],
  },
  {
    id: 'aandacht',
    vraag: 'Waarom zijn sommige apps gemaakt om je aandacht vast te houden?',
    voorWie: 'beide',
    antwoord: [
      'Omdat veel apps geld verdienen met advertenties. Hoe langer je kijkt, hoe meer advertenties er passen, hoe meer er te verdienen is. Dat is geen complot, dat is hoe het verdienmodel werkt.',
      'Daar horen ontwerpkeuzes bij die je kunt leren herkennen: iets dat automatisch doorgaat, een lijst die nooit ophoudt, een melding die je terugroept, een teller die bijhoudt hoeveel dagen je op rij bent geweest.',
      'In Europa mogen bedrijven geen advertenties aan kinderen tonen op basis van een profiel van hun gedrag. Dat staat in de Digital Services Act.',
    ],
    bronnen: [
      {
        tekst: 'Digital Services Act, artikel 28: bescherming van minderjarigen',
        url: 'https://tremau.com/resources/what-article-28-of-the-dsa-means-for-platforms-serving-minors/',
        kanttekening: 'Uitleg van een adviesbureau, geen officiële tekst.',
      },
    ],
  },
  {
    id: 'reclame',
    vraag: 'Hoe herken je reclame?',
    voorWie: 'kind',
    antwoord: [
      'Soms staat er gewoon “reclame” bij. Vaker staat er iets als “betaalde samenwerking”, “advertentie”, “sponsored” of “ik kreeg dit van”. In Nederland moet dat erbij staan.',
      'Let ook op wat er níet gezegd wordt. Iemand die alleen maar goede dingen zegt over één merk, en nooit iets over een ander, heeft daar misschien een reden voor.',
      'Een goede vraag om jezelf te stellen: wie verdient er iets als ik dit geloof?',
    ],
  },
  {
    id: 'betrouwbaar',
    vraag: 'Hoe weet je of iets online klopt?',
    voorWie: 'beide',
    antwoord: [
      'Zoek eerst wie het zegt. Een naam, een organisatie, een datum. Staat dat er niet, dan weet je al iets.',
      'Kijk dan of iemand anders het ook zegt — iemand die het niet van dezelfde bron heeft. Tien plekken die hetzelfde bericht doorgeven, zijn samen nog één bron.',
      'En let op je eigen gevoel. Berichten die je meteen heel kwaad of heel bang maken, worden het meest doorgestuurd. Dat is precies het moment om even niets te doen.',
    ],
  },
  {
    id: 'afspraken',
    vraag: 'Hoe maak je thuis afspraken over schermgebruik?',
    voorWie: 'ouder',
    antwoord: [
      'Wat in de praktijk helpt, is afspraken maken over momenten in plaats van over minuten. Niet aan tafel, niet in de slaapkamer, niet het laatste half uur voor bed — dat is makkelijker na te komen dan een urenteller.',
      'Maak de afspraak samen en schrijf hem op. Een afspraak die je kind zelf mee heeft bedacht, houdt langer.',
      'En maak hem voor iedereen in huis, inclusief uzelf. Dat is minder leuk, maar het is wel het enige dat werkt.',
      'Dit zijn praktische suggesties, geen onderzoeksuitkomsten. Wij hebben geen onderzoek dat zegt dat juist deze aanpak werkt.',
    ],
  },
  {
    id: 'balans',
    vraag: 'En de balans tussen online en offline?',
    voorWie: 'beide',
    antwoord: [
      'Daar bestaat geen getal voor. Hoeveel schermtijd goed is, hangt af van de leeftijd, van wat er gebeurt op dat scherm, en van wat er niet gebeurt doordat het scherm aanstaat.',
      'Een bruikbaarder vraag dan “hoeveel uur” is: gaat er iets niet door wat je eigenlijk wel wilde? Slapen, buiten zijn, iemand zien, iets afmaken.',
      'Maak je je zorgen over je gezondheid of over hoeveel je op je telefoon zit? Praat erover met iemand die je vertrouwt: een ouder, verzorger, docent of je huisarts. Wij kunnen daar niets over zeggen, en een website zou dat ook niet moeten doen.',
    ],
  },
]

export function Mediawijs() {
  const [filter, setFilter] = useState<'alles' | 'kind' | 'ouder'>('alles')

  const zichtbaar = ONDERWERPEN.filter((o) => {
    if (filter === 'alles') return true
    return o.voorWie === filter || o.voorWie === 'beide'
  })

  return (
    <div className="max-w-prose space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-diep">Mediawijs</h1>
        <p className="mt-3 text-lg leading-relaxed text-inkt">
          Hoe apps, reclame en aanbevelingen werken. Zonder dreigende verhalen en zonder te doen
          alsof wij weten wat jij moet doen. Waar iets niet zeker is, staat dat erbij.
        </p>
      </header>

      <fieldset className="rand-zichtbaar rounded-[var(--radius-zacht)] border border-rand bg-white p-4">
        <legend className="px-2 font-semibold text-inkt">Laat zien</legend>
        <div className="flex flex-wrap gap-4">
          {(
            [
              ['alles', 'Alles'],
              ['kind', 'Voor kinderen en jongeren'],
              ['ouder', 'Voor ouders'],
            ] as const
          ).map(([waarde, label]) => (
            <label key={waarde} className="flex items-center gap-2">
              <input
                type="radio"
                name="mediawijs-filter"
                value={waarde}
                checked={filter === waarde}
                onChange={() => setFilter(waarde)}
                className="size-4"
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-6">
        {zichtbaar.map((onderwerp) => (
          <Kaart key={onderwerp.id}>
            <h2 className="text-xl font-bold text-diep">{onderwerp.vraag}</h2>
            {onderwerp.antwoord.map((alinea) => (
              <p key={alinea.slice(0, 40)} className="mt-3 leading-relaxed text-inkt">
                {alinea}
              </p>
            ))}
            {onderwerp.bronnen ? (
              <div className="mt-4 border-t border-rand pt-3 text-sm">
                <h3 className="font-semibold text-inkt">Bronnen</h3>
                <ul className="mt-2 space-y-2">
                  {onderwerp.bronnen.map((bron) => (
                    <li key={bron.url}>
                      <a
                        href={bron.url}
                        className="text-rust underline underline-offset-4"
                        rel="noreferrer noopener"
                      >
                        {bron.tekst}
                      </a>
                      {bron.kanttekening ? (
                        <span className="block text-zacht">{bron.kanttekening}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Kaart>
        ))}
      </div>

      <Kaart>
        <h2 className="text-lg font-bold text-diep">Waarom er bij sommige antwoorden geen bron staat</h2>
        <p className="mt-2 leading-relaxed text-inkt">
          Omdat we die niet hebben. Waar we iets uitleggen over hoe techniek of reclame werkt, is
          dat beschrijvend. Waar we een uitspraak doen over wat iets met mensen dóet, hoort er een
          bron bij — en als die er niet is, staat het er niet, of staat erbij dat het onze
          inschatting is.
        </p>
      </Kaart>
    </div>
  )
}
