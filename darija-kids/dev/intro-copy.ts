/**
 * Wat er in de promofilm geschreven staat, per taal.
 *
 * Apart van `intro.ts` omdat dat bestand bij het inladen meteen aan `window`
 * zit: wie alleen de teksten wil nalezen, start dan de hele filmmachine op.
 * En nalezen moet, want hier stond een prijs die niet meer bestond --
 * € 4,99 per maand, lang nadat het jaar op € 59,99 was gezet en de
 * maandprijs dus € 5,00 werd. Een film met een verkeerd bedrag erin gaat
 * naar de App Store, naar Google Play en naar TikTok.
 *
 * `src/site/intro.test.ts` legt de prijs en de getallen hier naast
 * `billing.ts` en de echte inhoud.
 */

import { UNITS } from '../src/content/curriculum'
import { unitSubtitle } from '../src/content/localise'
import { word } from '../src/content/lexicon'
import type { Lang } from '../src/i18n/languages'

/** Welke film. Zie FILMS in intro.ts. */
export type FilmId = 'intro' | 'bonus' | 'spelen' | 'weetje'
  | 'alfabet' | 'route' | 'onthouden' | 'verzamelen' | 'leerpad' | 'alvast'
  | 'ontdekken'

export interface Copy {
  /** Under the title, in the opening card. */
  sub: string
  /** One line per screen, in the order of SHOTS -- dus zeven of twee. */
  lines: string[]
  /**
   * De knop op de slotkaart: het grootste element van het laatste beeld.
   *
   * Hier stond "Gratis beginnen" -- en zijn vijf vertalingen -- uit de tijd dat
   * de eerste lessen gratis waren. Sinds 23 november is dat onwaar, en het is
   * geen detail: deze kaart gaat als voorvertoning naar de App Store, als
   * promofilm naar Google Play en naar TikTok, en dit is het woord dat er het
   * grootst op staat. Apple 2.3.1 noemt een misleidende prijsbelofte grond
   * voor verwijdering, binnen én buiten de App Store.
   *
   * Wat er nu staat is waar en verkoopt hetzelfde: de app is gratis te
   * downloaden. De prijs van de cursus staat er één regel onder, dus niemand
   * leest dit als "de cursus kost niets".
   */
  cta: string
  /**
   * De prijs op de slotkaart, met het bedrag dat werkelijk wordt afgeschreven
   * eróór.
   *
   * Hier stond alleen de omrekening -- "Vanaf € 5,00 per maand" -- en dat is
   * precies waarop Apple build 5 heeft afgewezen: richtlijn 3.1.2(c), de
   * omgerekende maandprijs mag niet opvallender zijn dan het bedrag dat de
   * winkel afschrijft. Die afwijzing ging over het abonnementsscherm in de app
   * (`src/pages/prijsweergave.test.ts` bewaakt het daar), maar deze kaart gaat
   * naar dezelfde winkel -- als voorvertoning bij Apple, als promofilm bij
   * Google, en naar TikTok. Dus staat het jaarbedrag er nu voorop en de
   * omrekening erachter.
   *
   * Met opzet de staande prijs en niet de tijdelijke actie van € 29,99: deze
   * film staat in git (`site-assets/film/<taal>/intro.mp4`) en wordt niet
   * opnieuw gezet als een actie afloopt. De actie hoort op de plekken die wél
   * meebewegen -- de winkelafbeeldingen en de campagneteksten.
   */
  price: string
  /** One line of plain numbers, so the film ends on something checkable. */
  feiten: string
  /**
   * Waar je hem haalt, onder aan de slotkaart. Alleen waar hij hoort.
   *
   * Een winkel-url is onleesbaar op beeld en in een film niet aan te klikken,
   * dus hier staat het adres van de site -- kort, te onthouden, en daar staan
   * de twee winkelknoppen. De klikbare links horen in de tekst onder de post.
   */
  waar?: string
}

/**
 * The Dutch arc is one of the slogans, cut in half and hung over the whole
 * film: it opens on the children and lands, five screens later, on the parent.
 * The other four languages carry the same joke.
 */
/**
 * Uitgevoerd omdat `src/site/intro.test.ts` de prijs en de getallen hier
 * naast de echte inhoud legt. Dat is niet overdreven: de prijs hieronder
 * stond op € 4,99 lang nadat die prijs was losgelaten, en een film met een
 * verkeerd bedrag erin gaat naar de App Store, Google Play en TikTok.
 */
const INTRO: Record<string, Copy> = {
  nl: {
    sub: 'Voor jong — en stiekem ook voor oud',
    lines: [
      'Eén pad: van de eerste\nletter tot de souq.',
      'Laat je kinderen hun\nmoedertaal leren.',
      'Het Arabische alfabet,\nletter voor letter.',
      'Horen, kiezen, herhalen —\ntot het blijft hangen.',
      'En na elke toets\neen stukje Marokko.',
      'En schrijven, met je vinger.\nLetter voor letter.',
      'En pik zelf stiekem\nwat mee.',
    ],
    cta: 'Gratis downloaden',
    feiten: '17 units · 304 woorden · 100 zinnen',
    price: '€ 59,99 per jaar · € 5,00 per maand',
  },
  fr: {
    sub: 'Pour les jeunes — et pour les grands aussi',
    lines: [
      'Un parcours : de la lettre\njusqu’au souk.',
      'Laisse tes enfants apprendre\nleur langue maternelle.',
      'L’alphabet arabe,\nlettre par lettre.',
      'Écouter, choisir, répéter —\njusqu’à ce que ça reste.',
      'Et après chaque test,\nun morceau du Maroc.',
      'Et écrire, au doigt.\nLettre par lettre.',
      'Et rafraîchis la tienne\nsans rien dire.',
    ],
    cta: 'Télécharger gratuitement',
    feiten: '17 unités · 304 mots · 100 phrases',
    price: '59,99 € par an · 5,00 € par mois',
  },
  de: {
    sub: 'Für die Jungen — und heimlich für dich',
    lines: [
      'Ein Weg: vom ersten\nBuchstaben bis zum Souk.',
      'Lass deine Kinder ihre\nMuttersprache lernen.',
      'Das arabische Alphabet,\nBuchstabe für Buchstabe.',
      'Hören, wählen, wiederholen —\nbis es sitzt.',
      'Und nach jedem Test\nein Stück Marokko.',
      'Und schreiben, mit dem Finger.\nBuchstabe für Buchstabe.',
      'Und frisch deins ganz\nnebenbei auf.',
    ],
    cta: 'Gratis herunterladen',
    feiten: '17 Einheiten · 304 Wörter · 100 Sätze',
    price: '59,99 € pro Jahr · 5,00 € pro Monat',
  },
  es: {
    sub: 'Para los jóvenes — y también para ti',
    lines: [
      'Un camino: de la primera\nletra hasta el zoco.',
      'Deja que tus hijos aprendan\nsu lengua materna.',
      'El alfabeto árabe,\nletra a letra.',
      'Escuchar, elegir, repetir —\nhasta que se queda.',
      'Y tras cada test,\nun trozo de Marruecos.',
      'Y escribir, con el dedo.\nLetra a letra.',
      'Y refresca la tuya\nde paso.',
    ],
    cta: 'Descargar gratis',
    feiten: '17 unidades · 304 palabras · 100 frases',
    price: '59,99 € al año · 5,00 € al mes',
  },
  it: {
    sub: 'Per i giovani — e anche per te',
    lines: [
      'Un percorso: dalla prima\nlettera fino al souk.',
      'Fai imparare ai tuoi figli\nla lingua di casa.',
      'L\u2019alfabeto arabo,\nlettera per lettera.',
      'Sentire, scegliere, ripetere —\nfinché resta.',
      'E dopo ogni test\nun pezzo di Marocco.',
      'E scrivere, con il dito.\nLettera per lettera.',
      'E tu, ripassala\nsenza dirlo a nessuno.',
    ],
    cta: 'Scarica gratis',
    price: '59,99 € all’anno · 5,00 € al mese',
    feiten: '17 unità · 304 parole · 100 frasi',
  },
  en: {
    sub: 'For the young — and quietly for you',
    lines: [
      'One path: from the first\nletter to the souq.',
      'Let your children learn\ntheir mother tongue.',
      'The Arabic alphabet,\nletter by letter.',
      'Listen, choose, repeat —\nuntil it sticks.',
      'And after every test,\na piece of Morocco.',
      'And writing, with a finger.\nLetter by letter.',
      'And quietly pick some up\nyourself.',
    ],
    cta: 'Free to download',
    feiten: '17 units · 304 words · 100 sentences',
    price: '€ 59.99 a year · € 5.00 a month',
  },
}


/**
 * De korte film, voor WhatsApp en Facebook.
 *
 * Twee schermen in plaats van zeven, en ze zijn met opzet dezelfde twee die in
 * geen enkele schermafdruk goed overkomen: schrijven met je vinger en jezelf
 * opnemen. Allebei zijn het bewegingen -- een stilstaand beeld laat er niets
 * van zien.
 *
 * Alleen de ondertitel en de twee regels staan hier. De slotkaart -- de prijs,
 * de getallen, de knop -- komt ongewijzigd uit de winkelfilm, zodat er geen
 * tweede plek is waar een prijs kan verouderen. Dat is precies hoe de € 4,99
 * hierboven is blijven staan.
 */
const KORT: Record<string, Pick<Copy, 'sub' | 'lines'>> = {
  nl: {
    sub: 'Twee dingen die een boek niet kan',
    lines: ['Schrijven met je vinger.\nVan rechts naar links.', 'En jezelf terughoren,\nnaast de stem.'],
  },
  fr: {
    sub: 'Deux choses qu\u2019un livre ne peut pas faire',
    lines: ['\u00c9crire avec le doigt.\nDe droite \u00e0 gauche.', 'Et s\u2019\u00e9couter soi-m\u00eame,\n\u00e0 c\u00f4t\u00e9 de la voix.'],
  },
  de: {
    sub: 'Zwei Dinge, die ein Buch nicht kann',
    lines: ['Mit dem Finger schreiben.\nVon rechts nach links.', 'Und sich selbst h\u00f6ren,\nneben der Stimme.'],
  },
  es: {
    sub: 'Dos cosas que un libro no puede hacer',
    lines: ['Escribir con el dedo.\nDe derecha a izquierda.', 'Y escucharte a ti mismo,\njunto a la voz.'],
  },
  it: {
    sub: 'Due cose che un libro non pu\u00f2 fare',
    lines: ['Scrivere con il dito.\nDa destra a sinistra.', 'E riascoltarti,\naccanto alla voce.'],
  },
  en: {
    sub: 'Two things a book cannot do',
    lines: ['Write with your finger.\nRight to left.', 'And hear yourself back,\nnext to the voice.'],
  },
}

const BONUS: Record<string, Copy> = Object.fromEntries(
  Object.entries(INTRO).map(([taal, c]) => [taal, { ...c, ...(KORT[taal] ?? KORT.nl!) }]),
)


/**
 * De derde film: wat er te doen is als de les klaar is.
 *
 * Het geheugenspel en de verhalen. Allebei zijn ze oefenen zonder dat het
 * oefenen heet, en allebei laten ze iets zien wat een schermafdruk niet kan:
 * een kaartje dat omdraait, en een gesprek dat doorloopt.
 *
 * Net als bij de korte film erft de slotkaart -- prijs, getallen, knop --
 * ongewijzigd van de winkelfilm. Eén plek waar een prijs staat.
 */
const SPELEN: Record<string, Pick<Copy, 'sub' | 'lines'>> = {
  nl: {
    sub: 'Oefenen zonder dat het oefenen heet',
    lines: ['Twaalf kaartjes, zes paren.\nEn ondertussen leer je woorden.', 'En verhalen waarin je\nmeeluistert bij jedda.'],
  },
  fr: {
    sub: 'S\u2019entra\u00eener sans que \u00e7a en ait l\u2019air',
    lines: ['Douze cartes, six paires.\nEt des mots en chemin.', 'Et des histoires o\u00f9 l\u2019on\n\u00e9coute chez jedda.'],
  },
  de: {
    sub: '\u00dcben, ohne dass es nach \u00dcben aussieht',
    lines: ['Zw\u00f6lf Karten, sechs Paare.\nUnd nebenbei W\u00f6rter.', 'Und Geschichten, in denen du\nbei Jedda mith\u00f6rst.'],
  },
  es: {
    sub: 'Practicar sin que lo parezca',
    lines: ['Doce cartas, seis parejas.\nY palabras por el camino.', 'E historias donde escuchas\nen casa de jedda.'],
  },
  it: {
    sub: 'Allenarsi senza che sembri un esercizio',
    lines: ['Dodici carte, sei coppie.\nE parole lungo la strada.', 'E storie in cui ascolti\na casa di jedda.'],
  },
  en: {
    sub: 'Practice that does not feel like practice',
    lines: ['Twelve cards, six pairs.\nAnd words along the way.', 'And stories where you listen\nin at jedda\u2019s.'],
  },
}

const SPEL: Record<string, Copy> = Object.fromEntries(
  Object.entries(INTRO).map(([taal, c]) => [taal, { ...c, ...(SPELEN[taal] ?? SPELEN.nl!) }]),
)


/**
 * De vierde: een weetje en een spel.
 *
 * De geschiedeniskaart die na elke toets komt -- een tekening die zichzelf
 * tekent, en op de achterkant een wist-je-dat -- naast het geheugenspel. Samen
 * zeggen ze wat de andere films niet zeggen: dat er geleerd wordt op plekken
 * die niet naar een les ruiken.
 *
 * Het geheugenspel staat ook in `spelen`. Dat mag: het zijn twee posts die
 * weken uit elkaar liggen, en het spel is daar de hoofdzaak en hier het
 * tweede beeld.
 */
const WEETJE: Record<string, Pick<Copy, 'sub' | 'lines'>> = {
  nl: {
    sub: 'Leren zit niet alleen in de lessen',
    lines: ['Na elke toets een stukje\nMarokko, met een wist-je-dat.', 'En een spel waarin je leert\nzonder dat je het merkt.'],
  },
  fr: {
    sub: 'Apprendre ne se passe pas que dans les le\u00e7ons',
    lines: ['Apr\u00e8s chaque test, un bout\nde Maroc, et un le-saviez-vous.', 'Et un jeu o\u00f9 l\u2019on apprend\nsans s\u2019en rendre compte.'],
  },
  de: {
    sub: 'Lernen steckt nicht nur in den Lektionen',
    lines: ['Nach jedem Test ein St\u00fcck\nMarokko, mit einem Wusstest-du.', 'Und ein Spiel, in dem du lernst,\nohne es zu merken.'],
  },
  es: {
    sub: 'Aprender no ocurre solo en las lecciones',
    lines: ['Tras cada prueba, un trozo\nde Marruecos, con un sab\u00edas-que.', 'Y un juego donde aprendes\nsin darte cuenta.'],
  },
  it: {
    sub: 'Imparare non succede solo nelle lezioni',
    lines: ['Dopo ogni test un pezzo\ndi Marocco, con un lo-sapevi.', 'E un gioco in cui impari\nsenza accorgertene.'],
  },
  en: {
    sub: 'Learning does not only happen in the lessons',
    lines: ['After every checkpoint a piece\nof Morocco, with a did-you-know.', 'And a game where you learn\nwithout noticing.'],
  },
}

const WEET: Record<string, Copy> = Object.fromEntries(
  Object.entries(INTRO).map(([taal, c]) => [taal, { ...c, ...(WEETJE[taal] ?? WEETJE.nl!) }]),
)

/**
 * Deel vier: het schrift.
 *
 * De drempel die ouders noemen is niet de taal maar het alfabet -- dat
 * ziet eruit als iets waar je jaren voor nodig hebt. Achtentwintig is
 * een getal dat je kunt overzien, en `src/content/alphabet.ts` heeft er
 * precies zoveel.
 */
const ALFABET_T: Record<string, Pick<Copy, 'sub' | 'lines'>> = {
  nl: {
    sub: 'Het schrift is niet het moeilijke deel',
    lines: ['Achtentwintig letters,\néén voor één.', 'En dan lees je je\neerste woord zelf.'],
  },
  fr: {
    sub: 'L’écriture n’est pas le plus dur',
    lines: ['Vingt-huit lettres,\nune par une.', 'Et tu lis ton premier\nmot toi-même.'],
  },
  de: {
    sub: 'Die Schrift ist nicht das Schwere',
    lines: ['Achtundzwanzig Buchstaben,\neiner nach dem anderen.', 'Und dann liest du dein\nerstes Wort selbst.'],
  },
  es: {
    sub: 'La escritura no es lo difícil',
    lines: ['Veintiocho letras,\nuna por una.', 'Y entonces lees tu\nprimera palabra solo.'],
  },
  it: {
    sub: 'La scrittura non è la parte difficile',
    lines: ['Ventotto lettere,\nuna alla volta.', 'E poi leggi la tua\nprima parola da solo.'],
  },
  en: {
    sub: 'The script is not the hard part',
    lines: ['Twenty-eight letters,\none at a time.', 'And then you read your\nfirst word yourself.'],
  },
}

const ALFA: Record<string, Copy> = Object.fromEntries(
  Object.entries(INTRO).map(([taal, c]) => [taal, { ...c, ...(ALFABET_T[taal] ?? ALFABET_T.nl!) }]),
)

/**
 * Deel vijf: de route.
 *
 * Wat een app voor Darija eigenlijk is, in één beeld: zeventien units die
 * ergens heen gaan. Het getal staat ook in `feiten` en wordt daar tegen
 * de echte inhoud gelegd.
 */
const ROUTE_T: Record<string, Pick<Copy, 'sub' | 'lines'>> = {
  nl: {
    sub: 'Je ziet meteen waar het eindigt',
    lines: ['Zeventien units, van de\neerste letter tot de souq.', 'Horen, kiezen, herhalen —\ntot het blijft hangen.'],
  },
  fr: {
    sub: 'On voit tout de suite où ça mène',
    lines: ['Dix-sept unités, de la\npremière lettre au souk.', 'Écouter, choisir, répéter —\njusqu’à ce que ça reste.'],
  },
  de: {
    sub: 'Man sieht sofort, wo es endet',
    lines: ['Siebzehn Einheiten, vom\nersten Buchstaben zum Souk.', 'Hören, wählen, wiederholen —\nbis es sitzt.'],
  },
  es: {
    sub: 'Se ve enseguida adónde lleva',
    lines: ['Diecisiete unidades, de la\nprimera letra al zoco.', 'Escuchar, elegir, repetir —\nhasta que se queda.'],
  },
  it: {
    sub: 'Si vede subito dove si arriva',
    lines: ['Diciassette unità, dalla\nprima lettera al souk.', 'Ascoltare, scegliere, ripetere —\nfinché non resta.'],
  },
  en: {
    sub: 'You can see where it ends',
    lines: ['Seventeen units, from the\nfirst letter to the souk.', 'Listen, choose, repeat —\nuntil it sticks.'],
  },
}

const ROUTE: Record<string, Copy> = Object.fromEntries(
  Object.entries(INTRO).map(([taal, c]) => [taal, { ...c, ...(ROUTE_T[taal] ?? ROUTE_T.nl!) }]),
)

/**
 * Deel zes: wat de app onthoudt.
 *
 * Het enige deel dat aan de ouder uitlegt waar het geld heen gaat. Niet
 * met een belofte maar met een scherm: drie tellers en een lijst met de
 * woorden die nog het minst vastzitten.
 */
const ONTHOUD_T: Record<string, Pick<Copy, 'sub' | 'lines'>> = {
  nl: {
    sub: 'Jij hoeft niet bij te houden wat je vergeet',
    lines: ['De app ziet welke woorden\nlos beginnen te zitten.', 'En elke dag een opdracht\ndie af kan.'],
  },
  fr: {
    sub: 'Tu n’as pas à suivre ce que tu oublies',
    lines: ['L’appli voit quels mots\ncommencent à se défaire.', 'Et chaque jour une mission\nqu’on peut finir.'],
  },
  de: {
    sub: 'Du musst nicht nachhalten, was du vergisst',
    lines: ['Die App sieht, welche Wörter\nsich zu lösen beginnen.', 'Und jeden Tag eine Aufgabe,\ndie zu schaffen ist.'],
  },
  es: {
    sub: 'No tienes que llevar la cuenta de lo que olvidas',
    lines: ['La app ve qué palabras\nempiezan a aflojarse.', 'Y cada día una misión\nque se puede terminar.'],
  },
  it: {
    sub: 'Non devi tenere il conto di ciò che dimentichi',
    lines: ['L’app vede quali parole\niniziano ad allentarsi.', 'E ogni giorno una missione\nche si può finire.'],
  },
  en: {
    sub: 'You do not have to track what you forget',
    lines: ['The app sees which words\nare starting to slip.', 'And a daily mission small\nenough to finish.'],
  },
}

const ONTHOUD: Record<string, Copy> = Object.fromEntries(
  Object.entries(INTRO).map(([taal, c]) => [taal, { ...c, ...(ONTHOUD_T[taal] ?? ONTHOUD_T.nl!) }]),
)

/**
 * Deel zeven: wat je verzamelt en wat je wint.
 *
 * De losse geschiedeniskaart staat in deel een; dit is de plank eronder,
 * met de twaalf die nog op slot staan en alleen hun jaartal laten zien.
 * Daarnaast het tijdspel, want een plank alleen is stil.
 *
 * Veertien is nageteld in `src/content/history.ts`, zestig seconden staat
 * zo in `TimeRace`.
 */
const VERZAMEL_T: Record<string, Pick<Copy, 'sub' | 'lines'>> = {
  nl: {
    sub: 'Er valt iets te verzamelen',
    lines: ['Veertien kaarten. Elke toets\ndie je haalt levert er een.', 'En zestig seconden om\nzoveel mogelijk te raden.'],
  },
  fr: {
    sub: 'Il y a de quoi collectionner',
    lines: ['Quatorze cartes. Chaque test\nréussi en donne une.', 'Et soixante secondes pour\nen deviner un maximum.'],
  },
  de: {
    sub: 'Es gibt etwas zu sammeln',
    lines: ['Vierzehn Karten. Jeder Test,\nden du schaffst, bringt eine.', 'Und sechzig Sekunden, um\nso viel wie möglich zu raten.'],
  },
  es: {
    sub: 'Hay algo que coleccionar',
    lines: ['Catorce cartas. Cada prueba\nque apruebas da una.', 'Y sesenta segundos para\nacertar todo lo que puedas.'],
  },
  it: {
    sub: 'C’è qualcosa da collezionare',
    lines: ['Quattordici carte. Ogni test\nsuperato ne dà una.', 'E sessanta secondi per\nindovinarne il più possibile.'],
  },
  en: {
    sub: 'There is something to collect',
    lines: ['Fourteen cards. Every checkpoint\nyou pass hands you one.', 'And sixty seconds to guess\nas many as you can.'],
  },
}

const VERZAMEL: Record<string, Copy> = Object.fromEntries(
  Object.entries(INTRO).map(([taal, c]) => [taal, { ...c, ...(VERZAMEL_T[taal] ?? VERZAMEL_T.nl!) }]),
)

/** De ondertitel op de titelkaart van de routefilm. */
const PAD_SUB: Record<string, string> = {
  nl: 'Zeventien units, van de eerste letter tot de souq',
  fr: 'Dix-sept unit\u00e9s, de la premi\u00e8re lettre au souk',
  de: 'Siebzehn Einheiten, vom ersten Buchstaben zum Souk',
  es: 'Diecisiete unidades, de la primera letra al zoco',
  it: 'Diciassette unit\u00e0, dalla prima lettera al souk',
  en: 'Seventeen units, from the first letter to the souk',
}

/**
 * Deel acht: de hele route, unit voor unit.
 *
 * Anders dan de andere films: geen twee schermen maar zeventien, een per
 * unit. Het bijschrift mag daarom niet herhalen wat er op het kaartje staat
 * -- de naam en de ondertitel zijn daar al te lezen. Het geeft drie echte
 * woorden uit die unit, en dat is het enige wat een kaartje niet laat zien:
 * dat er iets concreets in zit.
 *
 * De lijst wordt uit `curriculum.ts` gelezen in plaats van hier uitgeschreven.
 * Honderd regels met de hand overtypen in zes talen is honderd kansen om iets
 * te laten staan dat elders veranderd is, en de ondertitels staan al vertaald
 * in de inhoudspakketten.
 */
const DRIE_LETTERS = 'alif \u00b7 ba \u00b7 ta'

function woordenVan(unit: (typeof UNITS)[number]): string {
  const tr: string[] = []
  for (const id of unit.lessons.flatMap((les) => les.words ?? [])) {
    try {
      const w = word(id)
      if (w?.tr && !tr.includes(w.tr)) tr.push(w.tr)
    } catch { /* geen woord maar een letter; die unit vangt DRIE_LETTERS op */ }
    if (tr.length === 3) break
  }
  // De alfabet-unit leert letters, geen woorden, en levert dus niets op.
  return tr.length ? tr.join(' \u00b7 ') : DRIE_LETTERS
}

const LEERPAD: Record<string, Copy> = Object.fromEntries(
  Object.entries(INTRO).map(([taal, c]) => [taal, {
    ...c,
    sub: PAD_SUB[taal] ?? PAD_SUB.nl!,
    lines: UNITS.map((unit) => `${unitSubtitle(unit, taal as Lang)}\n${woordenVan(unit)}`),
  }]),
)

/**
 * Deel negen: de herinnering, met het adres erbij.
 *
 * Voor wie de app al eens voorbij zag komen en er niets mee deed. De
 * titelkaart stelt de vraag, het eerste scherm geeft de reden om hem nu wel te
 * halen, en de slotkaart zegt waar.
 *
 * Het getal is wat de twee consoles tellen en niet meer dan dat: 149
 * iOS-downloads en 38 Android-installaties op 3 november, samen 187. Er zit
 * geen enkele meting in de app zelf -- dat is met opzet zo -- dus over
 * gebruikers valt niets te zeggen, alleen over downloads. Loopt het over de
 * driehonderd, dan mag hier "honderden" staan en is het nog steeds waar.
 */
const ALVAST_T: Record<string, Pick<Copy, 'sub' | 'lines'>> = {
  nl: {
    sub: 'Heb je hem al geprobeerd?',
    lines: ['Bijna tweehonderd keer\ngedownload in vier weken.', 'Schrijven met je vinger,\nvan rechts naar links.', 'En er zit meer in dan woorden:\nna elke toets een stukje Marokko.'],
  },
  fr: {
    sub: 'Tu l’as déjà essayée ?',
    lines: ['Presque deux cents\ntéléchargements en quatre semaines.', 'Écrire avec le doigt,\nde droite à gauche.', 'Et il y a plus que des mots :\naprès chaque test, un bout de Maroc.'],
  },
  de: {
    sub: 'Hast du sie schon probiert?',
    lines: ['Fast zweihundert Mal\nheruntergeladen in vier Wochen.', 'Mit dem Finger schreiben,\nvon rechts nach links.', 'Und es steckt mehr drin als Wörter:\nnach jedem Test ein Stück Marokko.'],
  },
  es: {
    sub: '¿Ya la has probado?',
    lines: ['Casi doscientas descargas\nen cuatro semanas.', 'Escribir con el dedo,\nde derecha a izquierda.', 'Y hay más que palabras:\ntras cada prueba, un trozo de Marruecos.'],
  },
  it: {
    sub: 'L’hai già provata?',
    lines: ['Quasi duecento download\nin quattro settimane.', 'Scrivere con il dito,\nda destra a sinistra.', 'E c’è più delle parole:\ndopo ogni test, un pezzo di Marocco.'],
  },
  en: {
    sub: 'Have you tried it yet?',
    lines: ['Almost two hundred downloads\nin four weeks.', 'Writing with your finger,\nright to left.', 'And there is more than words:\nafter every test, a piece of Morocco.'],
  },
}

const ALVAST: Record<string, Copy> = Object.fromEntries(
  Object.entries(INTRO).map(([taal, c]) => [taal, {
    ...c, ...(ALVAST_T[taal] ?? ALVAST_T.nl!), waar: 'darijaforkids.eu',
  }]),
)

/**
 * De tiende: de drie dingen die een schermafdruk niet kan laten zien.
 *
 * Schrijven met je vinger, de geschiedeniskaart die zichzelf tekent, en
 * jezelf opnemen en terugluisteren. Alle drie zijn ze beweging of geluid --
 * precies waarom ze op de winkelbladzijde onzichtbaar blijven, waar alleen
 * stilstaande beelden staan.
 *
 * `bonus` laat de eerste en de derde al zien. Het verschil is de kaart in het
 * midden, en de lengte: daar twee schermen van bijna vijf seconden, hier drie
 * van ruim vier. Deze is gemaakt om op Facebook te delen, dus staat het adres
 * van de site op de slotkaart -- net als bij `alvast`.
 */
const ONTDEK_T: Record<string, Pick<Copy, 'sub' | 'lines'>> = {
  nl: {
    sub: 'Drie dingen die een schermafdruk niet laat zien',
    lines: [
      'De letter schrijf je zelf,\nmet je vinger, van rechts naar links.',
      'En na elke toets een kaart\ndie zichzelf tekent.',
      'Spreek het woord in\nen hoor jezelf terug.',
    ],
  },
  fr: {
    sub: 'Trois choses qu\u2019une capture d\u2019\u00e9cran ne montre pas',
    lines: [
      'La lettre, tu l\u2019\u00e9cris toi-m\u00eame,\nau doigt, de droite \u00e0 gauche.',
      'Et apr\u00e8s chaque test, une carte\nqui se dessine toute seule.',
      'Enregistre le mot\net \u00e9coute-toi.',
    ],
  },
  de: {
    sub: 'Drei Dinge, die ein Screenshot nicht zeigt',
    lines: [
      'Den Buchstaben schreibst du selbst,\nmit dem Finger, von rechts nach links.',
      'Und nach jedem Test eine Karte,\ndie sich selbst zeichnet.',
      'Sprich das Wort ein\nund h\u00f6r dich selbst.',
    ],
  },
  es: {
    sub: 'Tres cosas que una captura no ense\u00f1a',
    lines: [
      'La letra la escribes t\u00fa,\ncon el dedo, de derecha a izquierda.',
      'Y tras cada prueba, una l\u00e1mina\nque se dibuja sola.',
      'Graba la palabra\ny escúchate.',
    ],
  },
  it: {
    sub: 'Tre cose che uno screenshot non mostra',
    lines: [
      'La lettera la scrivi tu,\ncon il dito, da destra a sinistra.',
      'E dopo ogni test una carta\nche si disegna da sola.',
      'Registra la parola\ne riascoltati.',
    ],
  },
  en: {
    sub: 'Three things a screenshot cannot show',
    lines: [
      'You write the letter yourself,\nwith your finger, right to left.',
      'And after every test, a card\nthat draws itself.',
      'Record the word\nand hear yourself back.',
    ],
  },
}

const ONTDEK: Record<string, Copy> = Object.fromEntries(
  Object.entries(INTRO).map(([taal, c]) => [taal, {
    ...c, ...(ONTDEK_T[taal] ?? ONTDEK_T.nl!), waar: 'darijaforkids.eu',
  }]),
)

export const COPY: Record<FilmId, Record<string, Copy>> = {
  intro: INTRO, bonus: BONUS, spelen: SPEL, weetje: WEET,
  alfabet: ALFA, route: ROUTE, onthouden: ONTHOUD, verzamelen: VERZAMEL,
  leerpad: LEERPAD, alvast: ALVAST, ontdekken: ONTDEK,
}
