import type { Beoordeling, Rechten, Video } from '../domein/types.ts'

/**
 * DEMOCONTENT. Alles hier is verzonnen.
 *
 * Er staan geen echte makers, instellingen, licenties of partners in. De
 * namen zijn met opzet herkenbaar onecht ("Stichting Demo ..."), en elke
 * video heeft demo: true, waardoor de interface een waarschuwing toont.
 *
 * Alle video's wijzen naar dezelfde democlip van twaalf seconden. De duur in
 * de metadata is de duur die de (niet-bestaande) echte video zou hebben; die
 * is nodig om de redactionele ondergrens te kunnen laten werken.
 */

const CLIP = '/demo/democlip.mp4'

function rechten(waarden: Partial<Rechten> = {}): Rechten {
  return {
    model: 'B-open',
    licentie: 'CC-BY-4.0',
    rechthebbende: 'Stichting Demo Beeldarchief',
    naamsvermelding: undefined,
    herkomstUrl: 'https://voorbeeld.invalid/demo',
    gebieden: ['wereldwijd'],
    talen: ['nl'],
    ingangsdatum: '2026-09-01',
    einddatum: null,
    derden: {
      muziek: 'vrijgegeven',
      beeld: 'niet_aanwezig',
      portret: 'niet_aanwezig',
      archief: 'niet_aanwezig',
    },
    commercieelToegestaan: true,
    bewerkenToegestaan: true,
    ondertitelenToegestaan: true,
    vrijwaring: false,
    ...waarden,
  }
}

function beoordeling(waarden: Partial<Beoordeling> = {}): Beoordeling {
  return {
    beoordelaar: 'Demoredacteur',
    datum: '2026-10-15',
    herbeoordelenOp: '2027-10-15',
    educatieveWaarde: 4,
    betrouwbaarheid: 4,
    leeftijdPassend: true,
    taalHelder: true,
    duurPassend: true,
    gevoeligheden: [],
    commercieleBeinvloeding: 'geen',
    inclusiviteitOpmerking: 'Diverse mensen in beeld, geen stereotypering opgemerkt.',
    toegankelijkheidOpmerking: 'Nederlandse ondertiteling aanwezig.',
    opmerkingen: '',
    ...waarden,
  }
}

type Bouwsteen = Omit<Video, 'demo' | 'logboek' | 'poster' | 'taal'> & Partial<Pick<Video, 'poster' | 'taal'>>

function video(b: Bouwsteen): Video {
  return {
    poster: null,
    taal: 'nl',
    logboek: [
      { wanneer: '2026-10-01T09:00:00.000Z', wie: 'Demoredacteur', van: 'concept', naar: 'rechtencontrole', reden: 'Voorgesteld voor de demo.' },
      { wanneer: '2026-10-10T09:00:00.000Z', wie: 'Demoredacteur', van: 'rechtencontrole', naar: 'inhoudelijke_beoordeling', reden: 'Rechten vastgelegd.' },
    ],
    ...b,
    demo: true,
  }
}

export const DEMOVIDEOS: Video[] = [
  // --- Natuur, dieren en milieu ---
  video({
    id: 'v-wad',
    slug: 'een-jaar-op-het-wad',
    titel: 'Een jaar op het wad',
    beschrijving:
      'Twaalf maanden op dezelfde plek aan de Waddenzee. Je ziet hoe het water, het weer en de vogels elkaar afwisselen, en waarom eb en vloed alles bepalen.',
    watJeLeert: [
      'Waarom er twee keer per dag eb en vloed is',
      'Welke vogels op het wad hun eten vinden',
      'Hoe een gebied in een jaar verandert',
    ],
    duurSeconden: 14 * 60 + 20,
    categorieId: 'natuur',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    ondertitels: [{ taal: 'nl', soort: 'origineel' }],
    maker: { naam: 'Stichting Demo Natuurbeeld', url: 'https://voorbeeld.invalid/natuurbeeld' },
    rechten: rechten({
      naamsvermelding: '"Een jaar op het wad" van Stichting Demo Natuurbeeld, onder CC BY 4.0.',
    }),
    beoordeling: beoordeling({ educatieveWaarde: 5 }),
    reflectievragen: [
      'Welk jaargetijde zou jij het liefst op het wad meemaken, en waarom?',
      'De film laat één plek zien. Wat zou je missen als je alleen die plek bekijkt?',
    ],
    offlineSuggestie: 'Kijk een week lang elke dag naar dezelfde boom of struik in de buurt en schrijf op wat er verandert.',
    status: 'gepubliceerd',
  }),
  video({
    id: 'v-bomen',
    slug: 'waarom-bomen-elkaar-waarschuwen',
    titel: 'Waarom bomen elkaar waarschuwen',
    beschrijving:
      'Onder de grond zitten boomwortels en schimmels aan elkaar vast. Onderzoekers leggen uit wat er door dat netwerk gaat, en waar hun kennis ophoudt.',
    watJeLeert: [
      'Wat schimmeldraden met boomwortels doen',
      'Hoe onderzoekers zoiets onder de grond meten',
      'Waarom wetenschappers het hier nog niet over eens zijn',
    ],
    duurSeconden: 18 * 60 + 45,
    categorieId: 'natuur',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    // Eigen ondertiteling bij een GelijkDelen-video: die moet dezelfde
    // licentie krijgen. De poort controleert dat.
    ondertitels: [{ taal: 'nl', soort: 'eigen', licentie: 'CC-BY-SA-4.0' }],
    maker: { naam: 'Demo Universiteit Bosbouw', url: 'https://voorbeeld.invalid/bosbouw' },
    rechten: rechten({
      licentie: 'CC-BY-SA-4.0',
      rechthebbende: 'Demo Universiteit Bosbouw',
      naamsvermelding: '"Waarom bomen elkaar waarschuwen" van Demo Universiteit Bosbouw, onder CC BY-SA 4.0.',
      derden: { muziek: 'vrijgegeven', beeld: 'vrijgegeven', portret: 'vrijgegeven', archief: 'niet_aanwezig' },
    }),
    beoordeling: beoordeling({
      betrouwbaarheid: 5,
      opmerkingen: 'De film zegt zelf waar het onderzoek onzeker is. Dat is precies wat we willen.',
    }),
    reflectievragen: [
      'De onderzoekers zijn het niet met elkaar eens. Hoe zou je kunnen uitzoeken wie er gelijk heeft?',
      'Wat zou je nog willen weten na deze film?',
    ],
    offlineSuggestie: 'Graaf voorzichtig een klein beetje bosgrond weg en kijk of je witte draden tussen de bladeren ziet.',
    status: 'gepubliceerd',
  }),
  video({
    id: 'v-diepzee',
    slug: 'de-diepzee-bij-nacht',
    titel: 'De diepzee bij nacht',
    beschrijving:
      'Een opname met een camera die bijna geen licht nodig heeft. Diep in de oceaan maken dieren zelf licht, en je ziet waarvoor ze dat gebruiken.',
    watJeLeert: [
      'Waarom het donker is op 800 meter diepte',
      'Hoe dieren zelf licht maken',
      'Wat een onderzoeksduikboot aan boord heeft',
    ],
    duurSeconden: 22 * 60 + 10,
    categorieId: 'natuur',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    ondertitels: [{ taal: 'nl', soort: 'origineel' }],
    maker: { naam: 'Demo Oceaaninstituut' },
    rechten: rechten({
      model: 'A-direct',
      licentie: 'maatwerk',
      rechthebbende: 'Demo Oceaaninstituut',
      overeenkomstRef: 'DEMO-OVK-2026-004',
      gebieden: ['NL', 'BE'],
      einddatum: '2028-08-31',
      vrijwaring: true,
      derden: { muziek: 'vrijgegeven', beeld: 'vrijgegeven', portret: 'niet_aanwezig', archief: 'vrijgegeven' },
    }),
    beoordeling: beoordeling({
      gevoeligheden: ['donkere beelden'],
      opmerkingen: 'Lange, donkere stukken. Voor 6-8 zou dit te spannend kunnen zijn; voor 9-12 goed.',
    }),
    reflectievragen: [
      'Waarvoor zou jij licht gebruiken als je in het donker leefde?',
      'Deze film duurt ruim twintig minuten. Merkte je dat tijdens het kijken?',
    ],
    offlineSuggestie: 'Doe in een donkere kamer een zaklamp aan en uit, en kijk hoe lang je ogen nodig hebben om te wennen.',
    status: 'gepubliceerd',
  }),

  // --- Wetenschap en techniek ---
  video({
    id: 'v-planeet',
    slug: 'hoe-weeg-je-een-planeet',
    titel: 'Hoe weeg je een planeet?',
    beschrijving:
      'Je kunt een planeet niet op een weegschaal zetten. Toch weten we hoe zwaar ze zijn. Deze film laat stap voor stap zien hoe dat gaat.',
    watJeLeert: [
      'Waarom zwaartekracht iets zegt over gewicht',
      'Hoe een maan je helpt om een planeet te wegen',
      'Dat meten soms rekenen is',
    ],
    duurSeconden: 11 * 60 + 30,
    categorieId: 'wetenschap',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    ondertitels: [{ taal: 'nl', soort: 'origineel' }],
    maker: { naam: 'Demo Sterrenwacht' },
    rechten: rechten({
      licentie: 'CC0-1.0',
      rechthebbende: 'Demo Sterrenwacht',
      derden: { muziek: 'niet_aanwezig', beeld: 'vrijgegeven', portret: 'niet_aanwezig', archief: 'niet_aanwezig' },
    }),
    beoordeling: beoordeling({ educatieveWaarde: 5, betrouwbaarheid: 5 }),
    reflectievragen: [
      'Wat zou je nog kunnen wegen zonder weegschaal?',
      'Welke stap in de uitleg vond je het moeilijkst?',
    ],
    offlineSuggestie: 'Weeg een voorwerp met een elastiekje: hoe verder het uitrekt, hoe zwaarder het is.',
    status: 'gepubliceerd',
  }),
  video({
    id: 'v-bliksem',
    slug: 'wat-er-in-een-bliksemflits-gebeurt',
    titel: 'Wat er in een bliksemflits gebeurt',
    beschrijving:
      'Een bliksemflits duurt minder dan een seconde. Met een camera die duizenden beelden per seconde maakt, zie je dat er veel meer gebeurt dan één flits.',
    watJeLeert: [
      'Hoe spanning zich opbouwt in een wolk',
      'Waarom je donder later hoort dan je bliksem ziet',
      'Wat een snelle camera zichtbaar maakt',
    ],
    duurSeconden: 9 * 60 + 15,
    categorieId: 'wetenschap',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    ondertitels: [{ taal: 'nl', soort: 'origineel' }],
    maker: { naam: 'Demo Weerinstituut' },
    rechten: rechten({
      naamsvermelding: '"Wat er in een bliksemflits gebeurt" van Demo Weerinstituut, onder CC BY 4.0.',
      rechthebbende: 'Demo Weerinstituut',
    }),
    beoordeling: beoordeling({
      gevoeligheden: ['harde geluiden'],
      opmerkingen: 'Eén harde donderslag op 4:12. Niet verontrustend, wel hard.',
    }),
    reflectievragen: [
      'Tel bij het volgende onweer de seconden tussen flits en knal. Hoe ver was het?',
      'Waarom is het verstandig om bij onweer naar binnen te gaan?',
    ],
    offlineSuggestie: 'Wrijf een ballon over je haar en houd hem bij een kraantje water. Dat is dezelfde soort lading.',
    status: 'gepubliceerd',
  }),
  video({
    id: 'v-geluid',
    slug: 'de-machine-die-geluid-zichtbaar-maakt',
    titel: 'De machine die geluid zichtbaar maakt',
    beschrijving:
      'Zand op een metalen plaat gaat bij elke toon in een ander patroon liggen. Een natuurkundige laat zien waarom.',
    watJeLeert: ['Dat geluid trilling is', 'Waarom elke toon een eigen patroon maakt', 'Hoe je dit zelf kunt proberen'],
    duurSeconden: 16 * 60,
    categorieId: 'wetenschap',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    ondertitels: [{ taal: 'nl', soort: 'origineel' }],
    maker: { naam: 'Demo Wetenschapsmuseum' },
    rechten: rechten({
      rechthebbende: 'Demo Wetenschapsmuseum',
      naamsvermelding: '"De machine die geluid zichtbaar maakt" van Demo Wetenschapsmuseum, onder CC BY 4.0.',
    }),
    beoordeling: beoordeling(),
    reflectievragen: ['Welk patroon verwacht je bij een hoge toon?'],
    offlineSuggestie: 'Strooi zout op een stuk huishoudfolie over een schaal en zing ernaast.',
    // Alles in orde, maar bewust nog niet gepubliceerd: dit laat zien dat
    // goedgekeurd niet hetzelfde is als zichtbaar.
    status: 'goedgekeurd',
  }),

  // --- Geschiedenis en wereldculturen ---
  video({
    id: 'v-stad',
    slug: 'een-dag-in-een-middeleeuwse-stad',
    titel: 'Een dag in een middeleeuwse stad',
    beschrijving:
      'Van zonsopgang tot het sluiten van de poorten. Wat je rook, hoorde en at in een stad van rond 1400, en hoe historici dat weten.',
    watJeLeert: [
      'Hoe een dag was ingedeeld zonder klok',
      'Wat mensen aten en waar dat vandaan kwam',
      'Hoe je uit afval kunt opmaken hoe mensen leefden',
    ],
    duurSeconden: 25 * 60 + 40,
    categorieId: 'geschiedenis',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    ondertitels: [
      { taal: 'nl', soort: 'origineel' },
      { taal: 'en', soort: 'eigen', licentie: 'CC-BY-SA-4.0' },
    ],
    maker: { naam: 'Demo Stadsarchief' },
    rechten: rechten({
      licentie: 'CC-BY-SA-4.0',
      rechthebbende: 'Demo Stadsarchief',
      naamsvermelding: '"Een dag in een middeleeuwse stad" van Demo Stadsarchief, onder CC BY-SA 4.0.',
      talen: ['nl', 'en'],
      derden: { muziek: 'vrijgegeven', beeld: 'vrijgegeven', portret: 'vrijgegeven', archief: 'vrijgegeven' },
    }),
    beoordeling: beoordeling({
      gevoeligheden: ['ziekte', 'armoede'],
      opmerkingen: 'Een rustig stuk over ziekte rond 18:00. Feitelijk, niet eng gemaakt.',
    }),
    reflectievragen: [
      'Wat zou jij het meest missen als je in die stad woonde?',
      'De film zegt dat historici dingen opmaken uit afval. Wat zou jouw afval over jou vertellen?',
    ],
    offlineSuggestie: 'Zoek op hoe oud het oudste gebouw in jouw dorp of stad is.',
    status: 'gepubliceerd',
  }),
  video({
    id: 'v-schrift',
    slug: 'hoe-het-schrift-is-uitgevonden',
    titel: 'Hoe het schrift is uitgevonden',
    beschrijving:
      'Het eerste schrift was geen verhaal maar een boekhouding. Hoe tekeningen van graan en vee veranderden in letters.',
    watJeLeert: ['Waarvoor schrift eerst werd gebruikt', 'Hoe een tekening een letter werd', 'Dat schrift op meer plekken apart is ontstaan'],
    duurSeconden: 13 * 60 + 5,
    categorieId: 'geschiedenis',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    ondertitels: [{ taal: 'nl', soort: 'origineel' }],
    maker: { naam: 'Demo Oudheidmuseum' },
    rechten: rechten({
      rechthebbende: 'Demo Oudheidmuseum',
      naamsvermelding: '"Hoe het schrift is uitgevonden" van Demo Oudheidmuseum, onder CC BY 4.0.',
      derden: { muziek: 'vrijgegeven', beeld: 'vrijgegeven', portret: 'niet_aanwezig', archief: 'vrijgegeven' },
    }),
    beoordeling: beoordeling({ educatieveWaarde: 5 }),
    reflectievragen: [
      'Als jij een teken moest verzinnen voor "water", hoe zou dat eruitzien?',
      'Waarom denk je dat mensen eerst gingen rekenen en pas later verhalen opschreven?',
    ],
    offlineSuggestie: 'Schrijf een boodschap voor iemand in alleen tekeningen en kijk of het aankomt.',
    status: 'gepubliceerd',
  }),
  video({
    id: 'v-werf',
    slug: 'de-scheepswerf-van-1650',
    titel: 'De scheepswerf van 1650',
    beschrijving:
      'Hoe bouw je een schip zonder machines? Op een werf waar het nog met de hand gebeurt, zie je het hele werk van kiel tot mast.',
    watJeLeert: ['Hoe een romp wordt gebouwd', 'Welke ambachten op een werf werkten', 'Waarom hout kiezen een vak is'],
    duurSeconden: 19 * 60 + 30,
    categorieId: 'geschiedenis',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    ondertitels: [{ taal: 'nl', soort: 'origineel' }],
    maker: { naam: 'Demo Scheepvaartcollectie' },
    rechten: rechten({
      model: 'A-direct',
      licentie: 'maatwerk',
      rechthebbende: 'Demo Scheepvaartcollectie',
      overeenkomstRef: 'DEMO-OVK-2025-011',
      ingangsdatum: '2025-11-01',
      // Verlopen. De video staat op 'gepubliceerd' en verdwijnt tóch uit het
      // publieke aanbod, zonder dat er een opruimtaak hoeft te draaien.
      einddatum: '2026-11-15',
      vrijwaring: true,
      derden: { muziek: 'vrijgegeven', beeld: 'vrijgegeven', portret: 'vrijgegeven', archief: 'vrijgegeven' },
    }),
    beoordeling: beoordeling({ datum: '2025-10-20', herbeoordelenOp: '2027-10-20' }),
    reflectievragen: ['Welk gereedschap uit de film gebruiken we nu nog?'],
    offlineSuggestie: 'Maak een bootje van hout of papier en kijk hoeveel muntjes erin kunnen voordat het zinkt.',
    status: 'gepubliceerd',
  }),

  // --- Mediawijsheid en online ---
  video({
    id: 'v-aanbeveling',
    slug: 'hoe-een-app-beslist-wat-jij-ziet',
    titel: 'Hoe een app beslist wat jij ziet',
    beschrijving:
      'Een app kiest niet willekeurig wat je te zien krijgt. In deze film bouwen we samen een heel eenvoudige aanbevelingsmachine, zodat je ziet waarop hij let.',
    watJeLeert: [
      'Wat een app van je gedrag opslaat',
      'Waarom je steeds meer van hetzelfde krijgt',
      'Hoe je zelf kunt kiezen in plaats van kiezen voor jou te laten doen',
    ],
    duurSeconden: 12 * 60 + 50,
    categorieId: 'mediawijs',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    ondertitels: [{ taal: 'nl', soort: 'eigen', licentie: 'eigen' }],
    maker: { naam: 'Vonk (demo-eigen productie)' },
    rechten: rechten({
      model: 'D-eigen',
      licentie: 'eigen',
      rechthebbende: 'Vonk (demo)',
      herkomstUrl: undefined,
      naamsvermelding: undefined,
      vrijwaring: false,
      derden: { muziek: 'vrijgegeven', beeld: 'vrijgegeven', portret: 'vrijgegeven', archief: 'niet_aanwezig' },
    }),
    beoordeling: beoordeling({
      educatieveWaarde: 5,
      opmerkingen:
        'Zegt niet dat aanbevelingen slecht zijn, maar legt uit hoe ze werken. Dat is de toon die we willen.',
    }),
    reflectievragen: [
      'Noem iets dat je laatst zag op je telefoon. Waarom denk je dat je dat te zien kreeg?',
      'Wat zou je morgen anders kunnen doen als je zelf wilt kiezen?',
    ],
    offlineSuggestie: 'Vraag iemand thuis wat hij vandaag op zijn telefoon zag, en vergelijk het met wat jij zag.',
    status: 'gepubliceerd',
  }),
  video({
    id: 'v-reclame',
    slug: 'reclame-die-niet-op-reclame-lijkt',
    titel: 'Reclame die niet op reclame lijkt',
    beschrijving:
      'Soms is iets reclame zonder dat er "reclame" bij staat. Hoe je dat herkent, en wat de regels zijn.',
    watJeLeert: ['Wat betaalde samenwerking is', 'Welke woorden je moeten opvallen', 'Waar je het kunt melden'],
    duurSeconden: 10 * 60 + 20,
    categorieId: 'mediawijs',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    ondertitels: [],
    maker: { naam: 'Demo Mediacollectief' },
    rechten: rechten({
      rechthebbende: 'Demo Mediacollectief',
      naamsvermelding: '"Reclame die niet op reclame lijkt" van Demo Mediacollectief, onder CC BY 4.0.',
      // Nog niet uitgezocht. Dit blokkeert publicatie, en dat hoort zo.
      derden: { muziek: 'onbekend', beeld: 'onbekend', portret: 'niet_aanwezig', archief: 'niet_aanwezig' },
    }),
    beoordeling: null,
    reflectievragen: [],
    offlineSuggestie: '',
    status: 'rechtencontrole',
  }),
  video({
    id: 'v-viraal',
    slug: 'waarom-iets-viraal-gaat',
    titel: 'Waarom iets viraal gaat',
    beschrijving:
      'Waarom wordt het ene filmpje miljoenen keren bekeken en het andere niet? Over emotie, timing en wat je niet ziet.',
    watJeLeert: ['Welke gevoelens mensen laten delen', 'Dat getallen gestuurd kunnen zijn', 'Waarom je niet alles ziet wat er is'],
    duurSeconden: 15 * 60 + 15,
    categorieId: 'mediawijs',
    leeftijdsgroep: '9-12',
    bestand: CLIP,
    ondertitels: [{ taal: 'nl', soort: 'origineel' }],
    maker: { naam: 'Demo Mediacollectief' },
    rechten: rechten({
      rechthebbende: 'Demo Mediacollectief',
      naamsvermelding: '"Waarom iets viraal gaat" van Demo Mediacollectief, onder CC BY 4.0.',
    }),
    beoordeling: beoordeling({
      opmerkingen: 'Na een melding offline gehaald: een voorbeeld in de film verwijst naar een account dat niet meer bestaat.',
    }),
    reflectievragen: ['Heb jij ooit iets doorgestuurd? Waarom juist dat?'],
    offlineSuggestie: 'Vraag drie mensen wat het laatste was dat ze doorstuurden.',
    // Na een melding tijdelijk offline. Laat de meldroute zien.
    status: 'tijdelijk_verborgen',
  }),
]
