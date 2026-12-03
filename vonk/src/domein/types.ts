/** Alle leeftijdsgroepen die het systeem kent. Zie FASE-1-STRATEGIE.md §4. */
export type Leeftijdsgroep = '6-8' | '9-12' | '13-15' | '16-17'

/**
 * Het contentmodel waaronder een video bij ons staat.
 *
 * 'C-embed' (video insluiten via de YouTube-speler) staat hier bewust NIET in.
 * Dat model is in fase 1 afgevallen: YouTube's Developer Policies staan niet
 * toe dat gebruikers betalen om content in een ingesloten speler te bekijken,
 * de speler mag niet worden aangepast (dus advertenties en aanbevelingen
 * blijven), en YouTube's eigen ondergrens is 13 jaar.
 *
 * Wie het later alsnog wil, krijgt hier een compileerfout. Dat is de bedoeling:
 * dan is het een besluit en geen uitbreiding die niemand heeft gezien.
 */
export type Contentmodel = 'A-direct' | 'B-open' | 'D-eigen'

/**
 * Toegestane licenties. NC-varianten (CC BY-NC, CC BY-NC-SA) ontbreken omdat
 * ze commercieel gebruik verbieden en dus botsen met een abonnement.
 */
export type Licentie = 'CC-BY-4.0' | 'CC-BY-SA-4.0' | 'CC0-1.0' | 'maatwerk' | 'eigen'

/**
 * Per soort materiaal van derden: is het geregeld?
 *
 * 'onbekend' is de belangrijkste waarde in dit hele datamodel. De makkelijke
 * fout is één vinkje 'rechten gecontroleerd'. Hier moet per soort materiaal
 * een antwoord komen, en 'weet ik niet' blokkeert publicatie.
 */
export type Derdenstatus = 'niet_aanwezig' | 'vrijgegeven' | 'niet_vrijgegeven' | 'onbekend'

export type Derdencontrole = {
  /** Muziek, inclusief achtergrondmuziek en jingles. */
  muziek: Derdenstatus
  /** Beeldmateriaal van derden: stockbeeld, foto's, kaarten, animaties. */
  beeld: Derdenstatus
  /** Portretrecht van de mensen in beeld; bij kinderen ook hun ouders. */
  portret: Derdenstatus
  /** Archiefbeeld en -geluid. */
  archief: Derdenstatus
}

export type Status =
  | 'concept'
  | 'rechtencontrole'
  | 'inhoudelijke_beoordeling'
  | 'goedgekeurd'
  | 'gepubliceerd'
  | 'tijdelijk_verborgen'
  | 'rechten_verlopen'
  | 'afgewezen'

export type Rechten = {
  model: Contentmodel
  licentie: Licentie
  licentieUrl?: string
  /** Wie de rechten heeft en bevoegd is te licentiëren. */
  rechthebbende: string
  /** Verplichte tekst bij CC BY en CC BY-SA. Zichtbaar op de videopagina. */
  naamsvermelding?: string
  /** Waar het materiaal vandaan komt, zodat de herkomst na te lopen is. */
  herkomstUrl?: string
  /** Landen of regio's waarvoor de rechten gelden, bijv. ['NL'] of ['wereldwijd']. */
  gebieden: string[]
  /** Talen waarvoor de rechten gelden. */
  talen: string[]
  /** ISO-datum (JJJJ-MM-DD). Vóór deze dag mag de video niet zichtbaar zijn. */
  ingangsdatum: string
  /** ISO-datum, of null bij onbepaalde tijd. De laatste dag is inbegrepen. */
  einddatum: string | null
  derden: Derdencontrole
  commercieelToegestaan: boolean
  bewerkenToegestaan: boolean
  ondertitelenToegestaan: boolean
  /** Verwijzing naar de overeenkomst in de administratie, bij model A. */
  overeenkomstRef?: string
  /** Heeft de rechthebbende ons gevrijwaard tegen claims? */
  vrijwaring: boolean
}

export type Commercieel = 'geen' | 'merk_zichtbaar' | 'gesponsord'

export type Beoordeling = {
  /** Naam van de mens die dit heeft beoordeeld. Zonder dit geen publicatie. */
  beoordelaar: string
  /** ISO-datum van de beoordeling. */
  datum: string
  /** ISO-datum waarop dit opnieuw bekeken moet worden. */
  herbeoordelenOp: string
  educatieveWaarde: 1 | 2 | 3 | 4 | 5
  betrouwbaarheid: 1 | 2 | 3 | 4 | 5
  /** Tot wanneer de inhoud waarschijnlijk actueel blijft. */
  actueelTot?: string
  leeftijdPassend: boolean
  taalHelder: boolean
  duurPassend: boolean
  /** Bijv. 'geweld', 'angst', 'verlies', 'dierenleed'. Leeg is prima. */
  gevoeligheden: string[]
  commercieleBeinvloeding: Commercieel
  inclusiviteitOpmerking: string
  toegankelijkheidOpmerking: string
  opmerkingen: string
}

export type Ondertitel = {
  taal: string
  /** 'origineel' komt met het materiaal mee; 'eigen' hebben wij gemaakt. */
  soort: 'origineel' | 'eigen'
  /** Alleen bij 'eigen': onder welke licentie wij die ondertiteling geven. */
  licentie?: Licentie
}

export type Logregel = {
  /** ISO-tijdstempel. */
  wanneer: string
  wie: string
  van: Status
  naar: Status
  reden: string
}

export type Video = {
  id: string
  slug: string
  titel: string
  beschrijving: string
  /** Twee tot vier regels: wat leer je van deze video? */
  watJeLeert: string[]
  duurSeconden: number
  taal: string
  categorieId: string
  leeftijdsgroep: Leeftijdsgroep
  /** Pad naar het videobestand, of het id bij een streamingleverancier. */
  bestand: string | null
  poster: string | null
  ondertitels: Ondertitel[]
  maker: { naam: string; url?: string }
  rechten: Rechten
  beoordeling: Beoordeling | null
  reflectievragen: string[]
  offlineSuggestie: string
  status: Status
  logboek: Logregel[]
  /**
   * true = verzonnen content, alleen om de applicatie te laten werken.
   * Er staan geen echte makers, licenties of partners in dit systeem.
   */
  demo: boolean
}

export type Meldingsoort = 'inhoud' | 'rechten' | 'techniek' | 'anders'

export type Melding = {
  id: string
  videoId: string | null
  soort: Meldingsoort
  bericht: string
  /** Optioneel. Een melding mag anoniem. */
  email?: string
  aangemaakt: string
  status: 'nieuw' | 'in_behandeling' | 'afgehandeld'
  behandeling?: string
}

/** Wat de ouder instelt. Staat in de browser, niet op de server. */
export type Ouderinstelling = {
  leeftijdsgroep: Leeftijdsgroep
  uitgezetteCategorieen: string[]
  pauzeherinneringMinuten: number | null
}
