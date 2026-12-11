/**
 * Builds darijaforkids.eu — the website, which is not the app.
 *
 * The app is downloaded from the App Store and Google Play. What stands on
 * the website is a shop window: what it is, who it is for, what it sounds
 * like, what it costs, and the three pages the stores insist a buyer can read
 * before they buy — privacy, terms, and the page for parents.
 *
 * Plain HTML, one stylesheet, no JavaScript. Four pages in six languages is
 * twenty-four files that never change between two visitors, so there is
 * nothing for a framework to do. It also means the whole site is a few
 * hundred kilobytes and works on a phone in Morocco.
 *
 * Nearly all the words come out of the app's own modules — the reasons, the
 * path, the questions, the privacy statement, the terms — because they are
 * already written and already translated into six languages, and a website
 * that drifts from the app it advertises is worse than no website. Only what
 * the app has no words for lives in src/site/copy.ts.
 *
 * Run with: node scripts/make-site.mjs [--out site]
 */
import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { sba } from './lib/tekenen.mjs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > 0 ? process.argv[i + 1] : fallback
}
const OUT = path.resolve(ROOT, arg('out', 'site'))

/* ------------------------------------------------------------------ laden */

const server = await createServer({
  configFile: path.join(ROOT, 'vite.config.ts'),
  root: ROOT,
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'error',
})

const load = (id) => server.ssrLoadModule(id)

/**
 * De einddatum van de openingsactie, in de taal van de bladzijde.
 *
 * `ACTIE_TOT` staat in `shop.ts` als ISO-datum en niet als tekst, juist
 * hiervoor: "30 november 2026" en "November 30, 2026" zijn dezelfde dag en
 * een vertaler hoeft er niet aan te pas te komen. Twaalf uur UTC erbij, want
 * middernacht in een tijdzone links van Greenwich is de dag ervoor.
 */
const actieDatum = (lang) =>
  new Intl.DateTimeFormat(localeOf(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${ACTIE_TOT}T12:00:00Z`))

const [
  { LANGS, localeOf },
  { SITE },
  { STORE, SITE_URL, PATHS, SOCIAL, FILM_YOUTUBE, POST_URL, reeksPad, appleKanaalUrl, playKanaalUrl },
  { SHOP, WINKEL_OPEN, ACTIE_TOT },
  { DELEN },
  { REEKS: SLEUTELREEKS },
  { NAMEN },
  { privacyVan },
  { termsVan },
  { winkelnamen },
  { OPERATOR, traderKnown },
  { UNITS },
  { HISTORY },
  { unitSubtitle, lessonTitle, historyOf },
  { toestemmingVan },
  { sleuteldeelIn, sleutelflapIn, schilVanSleutel },
  { DEEL1_HOOFDSTUKKEN },
  { REEKSEN },
  { DELEN: PRENTENBOEKEN },
  { flapIn: prentenflapIn },
  { DELEN: ENC_DELEN },
  { encdeelIn },
  { KOOKHOOFDSTUKKEN, KOOKCIJFERS, KOOKBOEK_KLAAR },
  ...packs
] = await Promise.all([
  load('/src/i18n/languages.ts'),
  load('/src/site/copy.ts'),
  load('/src/site/links.ts'),
  load('/src/site/shop.ts'),
  load('/src/site/delen.ts'),
  load('/src/content/sleutels.ts'),
  load('/src/site/namen.ts'),
  load('/src/i18n/privacy.ts'),
  load('/src/i18n/terms.ts'),
  load('/src/i18n/winkels.ts'),
  load('/src/content/operator.ts'),
  load('/src/content/curriculum.ts'),
  load('/src/content/history.ts'),
  load('/src/content/localise.ts'),
  load('/src/content/toestemming.ts'),
  load('/src/content/sleutels-talen.ts'),
  load('/src/content/sleutels-deel1.ts'),
  load('/src/site/reeksen.ts'),
  load('/src/content/prentenboek.ts'),
  load('/src/content/prentenboek-talen.ts'),
  load('/src/content/encyclopedie/delen.ts'),
  load('/src/content/encyclopedie/delen-talen.ts'),
  load('/src/content/kookboek.ts'),
  load('/src/i18n/nl.ts'),
  load('/src/i18n/fr.ts'),
  load('/src/i18n/de.ts'),
  load('/src/i18n/es.ts'),
  load('/src/i18n/it.ts'),
  load('/src/i18n/en.ts'),
])

const STRINGS = {
  nl: packs[0].nl, fr: packs[1].fr, de: packs[2].de,
  es: packs[3].es, it: packs[4].it, en: packs[5].en,
}

await server.close()

/* ------------------------------------------------------------ gereedschap */

const esc = (value) => String(value)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;')

/** An empty string, null or undefined drops out; everything else is joined. */
const join = (parts) => parts.filter(Boolean).join('\n')

const paragraphs = (lines) => lines.map((line) => `<p>${esc(line)}</p>`).join('\n')

const mailto = `mailto:${OPERATOR.email}`

/* ----------------------------------------------------------------- casco */

/**
 * Het vlaggetje voor een taal.
 *
 * Niet de emoji uit `LANGS.badge`: Windows heeft geen vlagemoji, en toont in
 * plaats daarvan de twee letters waar zo'n vlag uit bestaat — "NL", "FR".
 * Daar staat dan een keurige taalkiezer zonder één vlag in. Een SVG tekent op
 * elk apparaat hetzelfde. Engels houdt zijn letters: die rij is net zo goed
 * voor Detroit en Melbourne, en de Union Jack stuurt vier vijfde van hen weg.
 */
const vlagje = (l) =>
  l.code === 'en'
    ? `<span class="vlagje letters" aria-hidden="true">${esc(l.badge)}</span>`
    : `<img class="vlagje" src="/icons/vlag-${l.code}.svg" alt="" width="21" height="14">`

/**
 * De taalrij onderin de kiezer.
 *
 * `pad` is er voor de bladzijden die niet in `PATHS` staan: een reeks heeft
 * per taal wel een adres, maar het staat samengesteld in `reeksPad` en niet
 * als sleutel in de tabel. Zonder dit kwam de Franse vlag op de Nederlandse
 * boekenpagina terecht — `PATHS.fr['sleutels']` is `undefined`, en dat wordt
 * in een `href` een lege string.
 */
const langRow = (lang, page, pad) => LANGS.map((other) => {
  const adres = pad ?? ((code) => PATHS[code][page])
  const href = adres(other.code)
  const here = other.code === lang
  return `<li><a href="${href}"${here ? ' aria-current="page"' : ''} hreflang="${other.code}">${vlagje(other)}<span>${esc(other.name)}</span></a></li>`
}).join('')

const header = (lang, page, kaalNav = false, pad = undefined) => {
  const c = SITE[lang]
  const here = LANGS.find((l) => l.code === lang)
  const home = PATHS[lang].home
  /**
   * De weg naar je eigen boeken, bovenin.
   *
   * Hij stond alleen in de voettekst. Wie al gekocht had en terugkwam, moest
   * de hele bladzijde door om bij zijn eigen boeken te komen — en dat is
   * precies de bezoeker die weet wat hij zoekt.
   *
   * Op het portaal zelf laten we hem weg; daar ben je al.
   */
  const poort = page === 'portal' ? ''
    : `<a class="poort" href="${PATHS[lang].portal}">${esc(c.portaal.titel)}</a>`

  const nav = page === 'home' && !kaalNav
    ? `<nav aria-label="${esc(c.menu.waarom)}">
        <a class="uit" href="${PATHS[lang].books}">${esc(c.menu.boeken)}</a>
        <a href="#waarom">${esc(c.menu.waarom)}</a>
        <a href="#stem">${esc(c.menu.stem)}</a>
        <a href="#pad">${esc(c.menu.pad)}</a>
        <a href="#vragen">${esc(c.menu.vragen)}</a>
        <a href="${PATHS[lang].parents}">${esc(c.menu.ouders)}</a>
        <a href="#contact">${esc(c.menu.contact)}</a>
        ${poort}
      </nav>`
    : `<nav aria-label="${esc(c.menu.contact)}">
        ${page === 'books' ? '' : `<a class="uit" href="${PATHS[lang].books}">${esc(c.menu.boeken)}</a>`}
        <a href="${home}">${esc(c.terugNaarHome)}</a>
        ${poort}
      </nav>`

  return `<header class="top">
  <div class="wrap">
    <a class="brand" href="${home}"><img src="/icons/icon.svg" alt="" width="32" height="32"><span>Darijaforkids</span><img class="vlag" src="/icons/vlag-ma.svg" alt="${esc(c.marokko)}" width="27" height="18"></a>
    ${nav}
    <details class="langpick">
      <summary>${vlagje(here)}<span class="sr-name">${esc(here.name)}</span></summary>
      <ul>${langRow(lang, page, pad)}</ul>
    </details>
  </div>
</header>`
}

const footer = (lang) => {
  const c = SITE[lang]
  const p = PATHS[lang]
  return `<footer>
  <div class="wrap">
    <div class="cols">
      <div>
        <h3>Darijaforkids</h3>
        <p>${esc(c.voetnoot)}</p>
      </div>
      <div>
        <h3>${esc(c.juridisch)}</h3>
        <ul>
          <li><a href="${p.privacy}">${esc(c.privacyLink)}</a></li>
          <li><a href="${p.terms}">${esc(c.voorwaardenLink)}</a></li>
          <li><a href="${p.parents}">${esc(c.oudersLink)}</a></li>
        </ul>
      </div>
      <div>
        <h3>${esc(c.portaal.titel)}</h3>
        <ul>
          <li><a href="${p.portal}">${esc(c.portaal.mijnBoeken)}</a></li>
        </ul>
      </div>
      <div>
        <h3>${esc(c.contactTitel)}</h3>
        <ul>
          <li><a href="${mailto}">${esc(OPERATOR.email)}</a></li>
        </ul>
      </div>
      <div>
        <h3>${esc(c.taal)}</h3>
        <ul>${langRow(lang, 'home')}</ul>
      </div>
    </div>
    <div class="bottom">
      <span>© ${new Date().getFullYear()} ${esc(OPERATOR.name)}</span>
      <span>${esc(OPERATOR.country)}</span>
      <span>KvK ${esc(OPERATOR.registration)}</span>
    </div>
  </div>
</footer>`
}

/**
 * The page around the content.
 *
 * The inline script is the only JavaScript on the site and it is there to
 * undo something: the app used to be served from this domain and installed a
 * service worker, which would happily keep handing the old app to anybody who
 * had visited before. It unregisters itself and empties the caches.
 */
/**
 * De omschrijving inkorten tot wat een zoekmachine laat zien.
 *
 * Google kapt rond de honderdzestig tekens af, midden in een woord, met een
 * beletselteken erachter. Zestien bladzijden zaten daarboven — de
 * geschiedenispagina's op ruim tweehonderdveertig — omdat de omschrijving
 * gewoon de inleiding van de bladzijde was.
 *
 * Afkappen op een zinseinde als dat kan, anders op een woordgrens. Dat is
 * beter dan de teksten herschrijven: een inleiding hoort te lezen als een
 * inleiding, en dit is een ander veld met een andere maat.
 */
const kort = (tekst, max = 155) => {
  const heel = String(tekst).replace(/\s+/g, ' ').trim()
  if ([...heel].length <= max) return heel
  const stuk = [...heel].slice(0, max + 1).join('')
  const zin = stuk.search(/[.!?](?=[^.!?]*$)/)
  if (zin >= max * 0.6) return stuk.slice(0, zin + 1)
  return `${stuk.slice(0, stuk.lastIndexOf(' ')).replace(/[,;:–—-]$/, '')}…`
}

const layout = ({ lang, page, title, description, body, ogImage = '/og.png', geenIndex = false, kaalNav = false, pad = undefined }) => {
  /**
   * Het adres van deze bladzijde in elke taal.
   *
   * Normaal staat dat in `PATHS`. Een reekspagina staat daar niet in — die
   * hangt onder de boekenpagina en wordt door `reeksPad` samengesteld — dus
   * die geeft zijn eigen `pad` mee. Canonical, de hreflang-regels en de
   * taalkiezer lezen allemaal hieruit, zodat ze niet uit elkaar kunnen lopen.
   */
  const adres = pad ?? ((code) => PATHS[code][page === 'home' ? 'home' : page])
  const canonical = SITE_URL + adres(lang)
  const alternates = LANGS.map((l) =>
    `<link rel="alternate" hreflang="${l.code}" href="${SITE_URL}${adres(l.code)}">`).join('\n  ')

  return `<!doctype html>
<html lang="${localeOf(lang)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(kort(description))}">
  <meta name="theme-color" content="#0d1220">
  <link rel="canonical" href="${canonical}">
  ${geenIndex ? '<meta name="robots" content="noindex, nofollow">' : ''}
  ${alternates}
  <link rel="alternate" hreflang="x-default" href="${SITE_URL}${adres('en')}">
  <link rel="icon" href="/icons/icon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
  <!--
    De twee letters die boven de vouw staan, meteen ophalen.

    Ze stonden alleen in een @font-face in de stylesheet, dus de browser
    ontdekte ze pas nadat hij die had gelezen: eerst de pagina opgehaald, dan
    de css, dán pas de letter. Met font-display: swap betekent dat renderen
    in een systeemletter en daarna omwisselen — en Baloo 2 is breder en hoger
    dan wat er standaard staat, dus bij die wissel springt de kop van formaat
    en schuift alles eronder mee. Gemeten: 0,073 tot 0,113 CLS, en boven de
    0,1 rekent Google het een pagina aan.

    Samen 37 kB, en ze zijn er nu vóór de eerste tekening in plaats van erna.
    De Arabische letters staan hier met opzet niet bij: die hebben een
    unicode-range en worden alleen gehaald als er Arabisch op de bladzijde
    staat. Voorladen zou 103 kB kosten aan iedereen die dat niet ziet.
  -->
  <link rel="preload" href="/fonts/baloo2-800.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/baloo2-600.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/site.css">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Darijaforkids">
  <meta property="og:locale" content="${localeOf(lang).replace('-', '_')}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(kort(description))}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${SITE_URL}${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
</head>
<body>
<a class="skip" href="#main">${esc(SITE[lang].naarInhoud)}</a>
${header(lang, page, kaalNav, pad)}
<main id="main">
${body}
</main>
${footer(lang)}
<script>
// De app stond hier vroeger en liet een service worker achter die hem uit de
// cache blijft serveren. Weg ermee, anders ziet een eerdere bezoeker nooit
// deze site.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(function (rs) { rs.forEach(function (r) { r.unregister() }) })
  if (window.caches) caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k) }) })
}

// De pijlen van de collage. Vegen werkt zonder dit; de knoppen zijn erbij voor
// wie een muis heeft, en staan daarom verstopt tot ze echt iets kunnen doen.
Array.prototype.forEach.call(document.querySelectorAll('.collage'), function (collage) {
  var track = collage.querySelector('.track')
  var prev = collage.querySelector('.prev')
  var next = collage.querySelector('.next')
  if (!track || !prev || !next) return
  prev.hidden = false
  next.hidden = false

  function stap(richting) {
    var eerste = track.querySelector('img')
    var breedte = eerste ? eerste.getBoundingClientRect().width + 16 : track.clientWidth
    track.scrollBy({ left: richting * breedte, behavior: 'smooth' })
  }
  prev.addEventListener('click', function () { stap(-1) })
  next.addEventListener('click', function () { stap(1) })

  function bij() {
    var eind = track.scrollWidth - track.clientWidth
    prev.disabled = track.scrollLeft < 8
    next.disabled = track.scrollLeft > eind - 8
  }
  track.addEventListener('scroll', bij, { passive: true })
  window.addEventListener('resize', bij)
  bij()
})
</script>
</body>
</html>
`
}

/* ------------------------------------------------------------- startpagina */

/** Zolang geen van beide winkels een adres heeft, is de app nog niet te krijgen. */
const LIVE = Boolean(STORE.apple || STORE.google)

/*
 * `esc(href)` en niet `href`: de campagnelink naar Play is het eerste adres op
 * deze hele site met een `&` erin, en in een attribuut hoort dat `&amp;` te
 * zijn. Browsers slikken de kale vorm, maar geldige HTML is het niet -- en een
 * adres dat door een validator of een linkchecker gaat, hoort te kloppen.
 */
const storeButton = (label, sub, href) => href
  ? `<a class="store" href="${esc(href)}" rel="noopener"><span><span class="small">${esc(sub)}</span><span class="big">${esc(label)}</span></span></a>`
  : `<span class="store" aria-disabled="true"><span><span class="small">${esc(sub)}</span><span class="big">${esc(label)}</span></span></span>`

/*
 * De twee knoppen dragen het kanaal `web`.
 *
 * Dit is de enige plek op de hele site waar iemand naar een winkel doorklikt,
 * en de vraag die het beantwoordt is precies één vraag: stuurt deze site
 * mensen door, of niet. Dat was tot nu toe onbekend -- de berichten in de
 * groepen linken rechtstreeks naar de winkels, dus er loopt nauwelijks iemand
 * langs de site, en hóeveel "nauwelijks" is wist niemand.
 *
 * `STORE.apple` blijft de aan/uit-vlag: is er geen adres, dan hoort er een
 * uitgeschakelde knop te staan en geen campagnelink naar niets.
 */
const downloadBlock = (lang) => {
  const c = SITE[lang]
  const live = LIVE
  return `<div class="buttons">
      ${storeButton(c.appStore, STORE.apple ? c.downloadOp : c.binnenkort, STORE.apple && appleKanaalUrl('web'))}
      ${storeButton(c.playStore, STORE.google ? c.verkrijgbaarOp : c.binnenkort, STORE.google && playKanaalUrl('web'))}
    </div>
    <p class="trust">${esc(c.trustLine)}</p>
    ${live ? '' : `<p class="soon">${esc(c.binnenkortBody)}</p>
    ${houForm(lang)}`}`
}

/**
 * Het aanmeldveld onder "binnenkort".
 *
 * Hier stond een `mailto:`-knop. Die opent het mailprogramma van de bezoeker
 * met een voorgeschreven bericht — en als er geen mailprogramma is ingesteld
 * gebeurt er niets. De bezoeker klikt, ziet niets, en is weg; wij merken er
 * niets van. Op een laptop is dat eerder regel dan uitzondering.
 *
 * Erger nog is wat er daarna gebeurde als het wél werkte: dan kwam er een mail
 * in een postvak. Dat is geen lijst. Op de dag van de lancering moet iemand die
 * adressen met de hand overtikken, zonder te weten welke taal ze spraken en
 * zonder bewijs dat ze toestemming gaven.
 *
 * `POST /aanmelden` op de worker bestond al en doet dit allemaal wel: hij slaat
 * de taal op, stuurt een bevestigingsmail, en zet de rij pas op `bevestigd` als
 * de link erin is aangeklikt. De app gebruikt die route al; de website deed het
 * niet. Nu wel.
 *
 * Het formulier draagt zijn eigen script. Dat is met opzet: zo kan het blok
 * ergens anders op de site opnieuw gebruikt worden zonder dat er iets in het
 * paginascript hoeft te worden bijgezet.
 */
const houForm = (lang, noot) => {
  const c = SITE[lang]
  /* Het onderschrift verschilt per bladzijde: op de startpagina gaat het over
     de app, op de boekenbladzijde over een nieuw deel. De rest is hetzelfde,
     en dat hoort ook zo — het is één lijst. */
  const onder = noot ?? c.houNoot
  return `<form class="houform" data-hou novalidate>
      <input type="email" name="email" placeholder="${esc(c.houAdres)}" aria-label="${esc(c.houAdres)}"
             autocomplete="email" inputmode="email" required>
      <button class="mailbtn" type="submit">${esc(c.houMeOpDeHoogte)}</button>
    </form>
    <p class="houmelding" role="status" hidden></p>
    <p class="klein houNoot">${esc(onder)}</p>
    <style>
      .houform { display: flex; flex-wrap: wrap; gap: .6rem; justify-content: center; margin: 1rem 0 .5rem }
      /* display:flex wint van de display:none die bij het hidden-kenmerk
         hoort. Zonder deze regel blijft het formulier staan nadat het verstuurd
         is, onder "kijk in je mail", en vult iemand het een tweede keer in. */
      .houform[hidden] { display: none }
      .houform input {
        flex: 1 1 15rem; max-width: 22rem; min-width: 0;
        padding: .8rem 1rem; border-radius: 999px; border: 2px solid rgba(43,29,22,.22);
        font: inherit; font-size: 1rem; background: #fffaf3; color: #2b1d16;
      }
      .houform input:focus { outline: none; border-color: #e2603c }
      .houform button { flex: 0 0 auto }
      .houmelding { margin: .4rem 0 0; font-weight: 600 }
      .houmelding[data-fout] { color: #a8352c }
      .houNoot { opacity: .78 }
    </style>
    <script>
    (function () {
      var POST = ${JSON.stringify(POST_URL)}, TAAL = ${JSON.stringify(lang)}
      var T = ${JSON.stringify({ gelukt: c.houGelukt, foutAdres: c.houFoutAdres, fout: c.houFout })}
      document.querySelectorAll('form[data-hou]').forEach(function (form) {
        /* Dit blok staat twee keer op de bladzijde — boven bij de knoppen en
           onderaan — en elk van die twee draagt dit script mee. Zonder deze
           rem bindt het tweede script ook het eerste formulier, en dan stuurt
           één klik twee verzoeken. */
        if (form.getAttribute('data-hou') === 'aan') return
        form.setAttribute('data-hou', 'aan')
        /* De melding is de buur, niet "de eerste in dit blok": met twee
           formulieren onder dezelfde ouder zou dat allebei de keren dezelfde
           regel aanwijzen. */
        var melding = form.nextElementSibling
        function zeg(tekst, fout) {
          melding.textContent = tekst
          melding.hidden = !tekst
          if (fout) melding.setAttribute('data-fout', '1'); else melding.removeAttribute('data-fout')
        }
        form.addEventListener('submit', function (e) {
          e.preventDefault()
          var adres = form.email.value.trim()
          /* Geen strenge controle hier: de worker kijkt zelf, en een regexp die
             te streng is weigert geldige adressen die niemand verzint. */
          if (adres.indexOf('@') < 1 || adres.length < 5) return zeg(T.foutAdres, true)
          var knop = form.querySelector('button')
          knop.disabled = true
          zeg('')
          fetch(POST + '/aanmelden', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ email: adres, taal: TAAL, nieuws: true, voortgang: false }),
          }).then(function (r) { return r.json() }).then(function (uit) {
            if (!uit || !uit.ok) return zeg(uit && uit.fout === 'geen-adres' ? T.foutAdres : T.fout, true)
            /* Het formulier weg, want er valt niets meer te doen: de volgende
               stap staat in zijn mail en niet op deze bladzijde. */
            form.hidden = true
            zeg(T.gelukt, false)
          }).catch(function () { zeg(T.fout, true) })
            .then(function () { knop.disabled = false })
        })
      })
    })()
    </script>`
}

const unitList = (lang) => {
  const c = SITE[lang]
  const byLevel = { A0: [], A1: [], A2: [] }
  UNITS.forEach((unit, i) => byLevel[unit.level].push([i + 1, unit]))

  return ['A0', 'A1', 'A2'].map((level) => `<p class="level">${esc(c.padNiveau[level])} · ${level}</p>
    <div class="units">
      ${byLevel[level].map(([no, unit]) => `<div class="unit">
        <span class="no">${no}</span>
        <span>
          <span class="name">${esc(unit.title)}</span> <span class="ar">${esc(unit.ar)}</span>
          <span class="sub">${esc(unitSubtitle(unit, lang))} · ${esc(c.padLessen(unit.lessons.length))}</span>
        </span>
      </div>`).join('\n')}
    </div>`).join('\n')
}

/**
 * De schermen als collage, met pijlen en met vegen.
 *
 * Eén rij die horizontaal schuift, met scroll-snap zodat een veeg op een
 * telefoon netjes op het volgende scherm uitkomt. De pijlen zijn knoppen die
 * pas verschijnen als er JavaScript is: zonder JavaScript kun je nog steeds
 * vegen en met de pijltjestoetsen door de rij lopen, en dan staan er geen
 * knoppen die niets doen.
 */
/**
 * De vier kanalen, met hun eigen merkje.
 *
 * Getekend en niet geladen: vier logo's van een externe server zijn vier
 * verzoeken naar een partij die daarmee ziet wie deze pagina opvraagt, en dat
 * is precies wat de privacyverklaring hier belooft niet te doen. Eén pad per
 * merk weegt minder dan een kilobyte.
 *
 * De vormen zijn de merken van die bedrijven; ze staan hier als verwijzing
 * naar de eigen kanalen, in één kleur, en verder onaangeroerd.
 */
const MERKJE = {
  youtube: '<path d="M23.5 6.5a3 3 0 0 0-2.1-2.1C19.5 3.9 12 3.9 12 3.9s-7.5 0-9.4.5A3 3 0 0 0 .5 6.5C0 8.4 0 12 0 12s0 3.6.5 5.5a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.5.5-5.5s0-3.6-.5-5.5ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/>',
  instagram: '<path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.3 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.3 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.3-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.9c.1-1.2.3-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2ZM12 0C8.7 0 8.3 0 7 .1 5.7.1 4.8.3 4.1.6c-.8.3-1.4.7-2 1.4-.7.6-1.1 1.2-1.4 2C.3 4.8.1 5.7.1 7 0 8.3 0 8.7 0 12s0 3.7.1 5c0 1.3.2 2.2.5 2.9.3.8.7 1.4 1.4 2 .6.7 1.2 1.1 2 1.4.7.3 1.6.5 2.9.5 1.3.1 1.7.1 5 .1s3.7 0 5-.1c1.3 0 2.2-.2 2.9-.5.8-.3 1.4-.7 2-1.4.7-.6 1.1-1.2 1.4-2 .3-.7.5-1.6.5-2.9.1-1.3.1-1.7.1-5s0-3.7-.1-5c0-1.3-.2-2.2-.5-2.9-.3-.8-.7-1.4-1.4-2-.6-.7-1.2-1.1-2-1.4C19.1.3 18.2.1 16.9.1 15.7 0 15.3 0 12 0Zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4Zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm7.9-10.4a1.4 1.4 0 1 1-2.9 0 1.4 1.4 0 0 1 2.9 0Z"/>',
  facebook: '<path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v2.9h-1.5c-1.5 0-2 .9-2 1.9V12h3.3l-.5 3.5h-2.8v8.4A12 12 0 0 0 24 12Z"/>',
  tiktok: '<path d="M16.6 0h-3.3v13.4a2.7 2.7 0 1 1-2.7-2.7c.3 0 .5 0 .8.1V7.4a6.2 6.2 0 0 0-.8-.1 6.1 6.1 0 1 0 6.1 6.1V6.7a7.6 7.6 0 0 0 4.4 1.4V4.8a4.4 4.4 0 0 1-4.5-4.8Z"/>',
}

const socialRij = (lang) => {
  const c = SITE[lang]
  return SOCIAL.length ? `<ul class="socials" aria-label="${esc(c.socialTitel)}">
      ${SOCIAL.map((k) => `<li><a href="${k.url}" target="_blank" rel="noopener me" aria-label="${esc(k.label)}" title="${esc(k.label)}">
        <svg viewBox="0 0 24 24" aria-hidden="true">${MERKJE[k.naam]}</svg>
      </a></li>`).join('')}
    </ul>` : ''
}

const shotGallery = (lang, shots) => {
  const c = SITE[lang]
  const slides = shots.map((file, i) =>
    `<img src="/shots/${lang}/${file}" alt="${esc(c.beeldAlt[i] ?? c.beeldTitel)}" width="430" height="932"` +
    (i === 0 ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">'
  ).join('\n')

  return `<div class="collage">
      <button class="arrow prev" type="button" aria-label="${esc(c.vorige)}" hidden>&#8249;</button>
      <div class="track" tabindex="0" role="group" aria-label="${esc(c.beeldTitel)}">
        ${slides}
      </div>
      <button class="arrow next" type="button" aria-label="${esc(c.volgende)}" hidden>&#8250;</button>
      ${socialRij(lang)}
      <p class="tel">${esc(c.beeldBody(shots.length))}</p>
    </div>`
}

const homePage = (lang, media) => {
  const c = SITE[lang]
  const t = STRINGS[lang]
  const p = PATHS[lang]

  const body = join([
    `<section class="hero">
  <div class="wrap">
    <div>
      ${LIVE ? '' : `<p class="badge"><span class="stip" aria-hidden="true"></span>${esc(c.binnenkortBadge)}</p>`}
      <span class="kicker">${esc(c.heroKicker)}</span>
      <h1>${esc(c.heroTitel1)}<span class="accent">${esc(c.heroAccent)}</span>${esc(c.heroTitel2)}</h1>
      <p class="lead">${esc(c.heroLead)}</p>
      ${downloadBlock(lang)}
      <p class="proof">${esc(c.heroBewijs)}</p>
      <p class="alkocht"><a href="${PATHS[lang].portal}">${esc(c.portaal.alGekocht)}</a></p>
    </div>
    ${media.shots.length ? shotGallery(lang, media.shots) : ''}
  </div>
</section>`,

    `<section class="band">
  <div class="wrap">
    <ul>${c.slogans.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>
  </div>
</section>`,

    media.film ? `<section class="tint">
  <div class="wrap">
    <h2>${esc(c.videoTitel)}</h2>
    <p class="subtitle">${esc(c.videoBody)}</p>
    <video class="film" controls preload="none" playsinline poster="/film/${lang}/poster.webp" width="1280" height="720">
      <source src="/film/${lang}/intro.mp4" type="video/mp4">
      ${esc(c.videoGeen)}
    </video>
    ${FILM_YOUTUBE ? `<p class="opyoutube">
      <a href="${FILM_YOUTUBE}" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true">${MERKJE.youtube}</svg>${esc(c.videoYoutube)}
      </a>
    </p>` : ''}
  </div>
</section>` : '',

    `<section id="waarom">
  <div class="wrap">
    <h2>${esc(t.landing.waaromTitel)}</h2>
    <div class="cards">
      ${t.landing.waarom.map(([emoji, titel, body]) => `<div class="card">
        <span class="emoji" aria-hidden="true">${esc(emoji)}</span>
        <h3>${esc(titel)}</h3>
        <p>${esc(body)}</p>
      </div>`).join('\n')}
    </div>
  </div>
</section>`,

    `<section id="stem" class="tint">
  <div class="wrap voice">
    <div>
      <h2>${esc(c.stemTitel)}</h2>
      <p class="lead">${esc(c.stemBody)}</p>
    </div>
    <div class="counts">
      ${c.stemPunten.map(([getal, wat]) => `<div class="count"><b>${esc(getal)}</b><span>${esc(wat)}</span></div>`).join('\n')}
    </div>
  </div>
</section>`,

    `<section id="pad">
  <div class="wrap">
    <h2>${esc(t.landing.padTitel)}</h2>
    <p class="subtitle">${esc(t.landing.padUitleg(UNITS.length))}</p>
    ${unitList(lang)}
  </div>
</section>`,

    `<section>
  <div class="wrap">
    <h2>${esc(t.landing.oudersTitel)}</h2>
    <div class="cards">
      ${t.landing.oudersPunten.map(([emoji, titel, body]) => `<div class="card">
        <span class="emoji" aria-hidden="true">${esc(emoji)}</span>
        <h3>${esc(titel)}</h3>
        <p>${esc(body)}</p>
      </div>`).join('\n')}
    </div>
    <p style="margin-top:1.5rem"><a class="mailbtn" href="${p.parents}">${esc(c.oudersLees)}</a></p>
  </div>
</section>`,

    `<section class="tint">
  <div class="wrap">
    <div class="quote">
      <p class="big ar">${esc(t.landing.citaat)}</p>
      <p>${esc(t.landing.citaatBody)}</p>
    </div>
  </div>
</section>`,

    `<section id="vragen">
  <div class="wrap" style="max-width:52rem">
    <h2>${esc(t.landing.vragenTitel)}</h2>
    ${t.landing.faq(winkelnamen(lang)).map(([vraag, antwoord]) => `<details class="q">
      <summary>${esc(vraag)}</summary>
      <p>${esc(antwoord)}</p>
    </details>`).join('\n')}
  </div>
</section>`,

    `<section class="tint" id="download">
  <div class="wrap">
    <h2>${esc(c.downloadTitel)}</h2>
    <p class="subtitle">${esc(c.downloadBody)}</p>
    ${downloadBlock(lang)}
  </div>
</section>`,

    `<section id="contact">
  <div class="wrap two">
    <div>
      <h2>${esc(c.contactTitel)}</h2>
      <p class="subtitle">${esc(c.contactBody)}</p>
      <a class="mailbtn" href="${mailto}">${esc(c.mailKnop)}</a>
    </div>
    ${traderTable(lang)}
  </div>
</section>`,
  ])

  return layout({
    lang, page: 'home',
    body: `${body}
<div class="sticky">
  <span>${esc(c.heroKicker)}</span>
  <a href="#download">${esc(LIVE ? c.stickyKnop : c.houMeOpDeHoogte)}</a>
</div>`,
    title: c.metaTitle,
    description: c.metaDescription,
  })
}

/* -------------------------------------------------------------- handelaar */

/**
 * Who sells the app — the public half of it.
 *
 * The app shows more than this page does: the Digital Services Act makes a
 * trader's address and phone number visible to a buyer, and Apple and Google
 * both publish them on the listing where the buying actually happens. The
 * website sells nothing. It is a shop window on the open internet, where a
 * home address and a mobile number are an invitation to everybody with a
 * scraper, so it carries the name, the e-mail and the register numbers and
 * leaves the rest to the stores and to src/ui/Operator.tsx.
 */
/**
 * Wie er achter deze website zit.
 *
 * Hier stonden vier regels: naam, e-mail, KvK en btw. Het adres en de
 * bedrijfsnaam stonden alleen in de app, waar Apple en Google ze afdwingen —
 * terwijl de wet ze juist van een website vraagt. Artikel 3:15d BW, en de
 * Europese regels erachter, willen dat een bezoeker kan zien wie hij voor zich
 * heeft en waar die zit. "KvK 77780868" is een nummer, geen antwoord.
 *
 * `bedrijf` staat erbij omdat de naam op de gevel en de naam in het register
 * verschillen: wie wil klagen over Darijaforkids moet niet hoeven raden dat
 * hij Venship zoekt.
 */
function traderTable(lang) {
  if (!traderKnown()) return ''
  const t = STRINGS[lang]
  const rows = [
    [t.operator.naam, esc(OPERATOR.name)],
    ...(OPERATOR.bedrijf ? [[t.operator.bedrijf, esc(OPERATOR.bedrijf)]] : []),
    [t.operator.adres, `${esc(OPERATOR.address)}, ${esc(OPERATOR.country)}`],
    [t.operator.email, `<a href="${mailto}">${esc(OPERATOR.email)}</a>`],
    /* Geen telefoonnummer, en dat is een keuze en geen omissie.
       Het nummer bestaat (`OPERATOR.phone`) en staat in de app en in de
       consoles van Apple en Google, waar de handelaarsverificatie aan hangt.
       Op een openbare bladzijde leest een 06-nummer naast een bedrijfsnaam
       als een eenmanszaak die je op zijn fiets kunt bellen, en de mailbox op
       het eigen domein doet daar hetzelfde werk.
       Het mag ook: de e-commercebepaling vraagt gegevens voor snel,
       rechtstreeks en effectief contact "met inbegrip van het e-mailadres" —
       een telefoonnummer staat daar niet bij. Bij verkoop op afstand geldt
       "indien beschikbaar", en de verkoper daar is Gumroad respectievelijk
       de winkel, niet wij. */
    [t.operator.kvk, esc(OPERATOR.registration)],
    ...(OPERATOR.vat ? [[t.operator.btw, esc(OPERATOR.vat)]] : []),
  ]
  return `<div>
      <h2>${esc(t.operator.titel)}</h2>
      <table class="trader">
        ${rows.map(([label, value]) => `<tr><th scope="row">${esc(label)}</th><td>${value}</td></tr>`).join('\n')}
      </table>
    </div>`
}

/* ----------------------------------------------------------- tekstpagina's */

const docPage = (lang, page, text, extra = '') => {
  const c = SITE[lang]
  const body = `<div class="wrap doc">
  <h1>${esc(text.title)}</h1>
  <p class="updated">${esc(text.updated)}</p>
  <p class="intro">${esc(text.intro)}</p>
  ${text.sections.map((section) => `<h2>${esc(section.title)}</h2>${paragraphs(section.body)}`).join('\n')}
  ${text.contact ? `<p>${esc(text.contact)} <a href="${mailto}"><b>${esc(OPERATOR.email)}</b></a> — ${esc(OPERATOR.name)}, ${esc(OPERATOR.country)}</p>` : ''}
  ${extra}
  <div class="two" style="margin-top:2.5rem">${traderTable(lang)}</div>
  <p style="margin-top:2rem"><a class="mailbtn" href="${PATHS[lang].home}">${esc(c.terugNaarHome)}</a></p>
</div>`

  return layout({
    lang, page,
    body,
    title: `${text.title} — Darijaforkids`,
    description: text.intro,
  })
}

/**
 * De naam van je kind in Arabisch schrift.
 *
 * De enige pagina met JavaScript, en met opzet: de naam moet in de browser
 * blijven. Er gaat niets naar een server, er wordt niets opgeslagen en er is
 * niets in te loggen -- dezelfde afspraak als in de app, ook hier.
 *
 * De lijst is met de hand nagekeken (`src/site/namen.ts`). Automatisch
 * omzetten van Latijn naar Arabisch gaat juist mis bij Mohamed, Aicha en
 * Chaimae, en de naam van iemands kind verkeerd spellen is erger dan hem
 * niet hebben.
 */
const naamPage = (lang) => {
  const c = SITE[lang]
  const body = `<div class="wrap doc naam">
  <h1>${esc(c.naamTitel)}</h1>
  <p class="intro">${esc(c.naamLead)}</p>

  <form id="naamform" autocomplete="off">
    <label for="naamveld">${esc(c.naamLabel)}</label>
    <div class="naamrij">
      <input id="naamveld" name="naam" type="text" maxlength="24" placeholder="${esc(c.naamPlaceholder)}" spellcheck="false">
      <button type="submit">${esc(c.naamKnop)}</button>
    </div>
  </form>

  <p id="naamfout" class="soon" hidden>${esc(c.naamOnbekend)}
    <a id="naamvraag" href="${mailto}?subject=${encodeURIComponent('Naam: ')}">${esc(c.naamAanvragen)}</a>
  </p>

  <div id="naamuit" hidden>
    <canvas id="naamdoek" width="1080" height="1350" role="img"></canvas>
    <a id="naamdownload" class="mailbtn" download="darijaforkids.png">${esc(c.naamOpslaan)}</a>
  </div>

  <p class="klein">${esc(c.naamUitleg)}</p>
</div>

<script>
var NAMEN = ${JSON.stringify(NAMEN)};
var WOORD = ${JSON.stringify({ merk: 'darijaforkids.eu' })};
function schoon(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '')
}
function hoofd(s) { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() }
function teken(doek, latijn, arabisch) {
  var x = doek.getContext('2d')
  var B = doek.width, H = doek.height
  var lucht = x.createLinearGradient(0, 0, B, H)
  lucht.addColorStop(0, '#1b2340'); lucht.addColorStop(0.55, '#131b30'); lucht.addColorStop(1, '#0b1020')
  x.fillStyle = lucht; x.fillRect(0, 0, B, H)

  // De achtpuntige khatam, flauw, als behang.
  x.fillStyle = 'rgba(255,255,255,.05)'
  for (var gy = 0; gy < H + 200; gy += 200) {
    for (var gx = 0; gx < B + 200; gx += 200) {
      x.beginPath()
      for (var i = 0; i < 16; i++) {
        var a = (Math.PI / 8) * i - Math.PI / 8
        var r = (i % 2 === 0) ? 52 : 22
        var px = gx + Math.cos(a) * r, py = gy + Math.sin(a) * r
        if (i === 0) x.moveTo(px, py); else x.lineTo(px, py)
      }
      x.closePath(); x.fill()
    }
  }

  x.textAlign = 'center'
  x.fillStyle = '#fffaf3'
  var groot = arabisch.length > 10 ? 150 : arabisch.length > 6 ? 200 : 260
  x.font = '700 ' + groot + 'px "Noto Naskh Arabic", serif'
  // Niet op rtl zetten: met textAlign center schuift de tekst dan uit het
  // midden. De letters worden hoe dan ook goed aan elkaar geschreven -- dat
  // doet het lettertype, niet de richting.
  x.fillText(arabisch, B / 2, H / 2 + 40)

  x.fillStyle = '#f59e0b'
  x.font = '800 92px "Baloo 2", system-ui, sans-serif'
  x.fillText(latijn, B / 2, H / 2 + 190)

  x.fillStyle = 'rgba(255,250,243,.6)'
  x.font = '800 40px "Baloo 2", system-ui, sans-serif'
  x.fillText(WOORD.merk, B / 2, H - 110)

  // De vlag, klein, boven de naam.
  var fx = B / 2 - 45, fy = 150
  x.fillStyle = '#c1272d'; x.fillRect(fx, fy, 90, 60)
  x.strokeStyle = '#006233'; x.lineWidth = 5.5; x.lineJoin = 'round'; x.lineCap = 'round'
  var cx = fx + 45, cy = fy + 30, R = 22
  x.beginPath()
  for (var k = 0; k <= 5; k++) {
    var ang = -Math.PI / 2 + (k * 4 * Math.PI) / 5
    var qx = cx + Math.cos(ang) * R, qy = cy + Math.sin(ang) * R
    if (k === 0) x.moveTo(qx, qy); else x.lineTo(qx, qy)
  }
  x.closePath(); x.stroke()
}
document.getElementById('naamform').addEventListener('submit', function (e) {
  e.preventDefault()
  var ruw = document.getElementById('naamveld').value.trim()
  var ar = NAMEN[schoon(ruw)]
  var fout = document.getElementById('naamfout')
  var uit = document.getElementById('naamuit')
  if (!ar) {
    uit.hidden = true
    fout.hidden = false
    document.getElementById('naamvraag').href = ${JSON.stringify(mailto)} + '?subject=' + encodeURIComponent('Naam: ' + ruw)
    return
  }
  fout.hidden = true
  var doek = document.getElementById('naamdoek')
  var klaar = document.fonts ? document.fonts.load('700 200px "Noto Naskh Arabic"').then(function () {
    return document.fonts.load('800 92px "Baloo 2"')
  }) : Promise.resolve()
  klaar.then(function () {
    teken(doek, hoofd(ruw), ar)
    uit.hidden = false
    doek.setAttribute('aria-label', hoofd(ruw) + ' — ' + ar)
    document.getElementById('naamdownload').href = doek.toDataURL('image/png')
    document.getElementById('naamdownload').download = schoon(ruw) + '-darijaforkids.png'
  })
})
</script>`

  return layout({
    lang, page: 'name',
    body,
    title: `${c.naamTitel} — Darijaforkids`,
    description: c.naamLead,
  })
}

/**
 * De geschiedenis van Marokko, veertien keer kort.
 *
 * Dezelfde veertien kaarten die de app na elke toets uitdeelt, op één
 * bladzijde en voor iedereen te lezen. Dat is met opzet weggegeven: wie
 * zoekt op "geschiedenis van Marokko voor kinderen" vindt vrijwel niets
 * fatsoenlijks, en dit is precies de ouder die de app zoekt zonder het te
 * weten.
 */
const historyPage = (lang) => {
  const c = SITE[lang]
  const kaarten = HISTORY.map((kaart) => historyOf(kaart, lang))

  const body = `<div class="wrap doc">
  <h1>${esc(c.gesTitel)}</h1>
  <p class="intro">${esc(c.gesLead)}</p>

  <ol class="tijdlijn">
    ${kaarten.map((k) => `<li>
      <div class="jaar">${esc(k.jaar)}</div>
      <div class="kaart">
        <h2>${esc(k.titel)}</h2>
        <p>${esc(k.body)}</p>
        <p class="wist"><b>${esc(c.gesWist)}</b> ${esc(k.wist)}</p>
      </div>
    </li>`).join('\n')}
  </ol>

  <p class="soon">${esc(c.gesSlot)}</p>
  ${downloadBlock(lang)}
</div>`

  return layout({
    lang, page: 'history', body,
    title: `${c.gesTitel} — Darijaforkids`,
    description: c.gesLead,
  })
}

/**
 * De leesboeken: twee reeksen, twee leeftijden.
 *
 * Ze zijn er nog niet, en dat staat er ook. Een pagina over boeken die nog
 * gemaakt worden is geen loze belofte maar een peiling: wie hier op de
 * mailknop drukt, vertelt je welke van de twee reeksen je eerst moet maken.
 */
/* ---------------------------------------------------------- de boekenkast */

/**
 * De prijs, met de doorgehaalde prijs ervoor als er een actie loopt.
 *
 * Het label ervoor staat buiten beeld maar wel in de tekst, want een
 * doorgehaald bedrag is voor een schermlezer gewoon een bedrag: zonder dat
 * woordje hoort een blinde bezoeker twee prijzen en geen actie. En het zegt
 * "prijs na de actie", niet "normale prijs" — zie de uitleg in `shop.ts`.
 */
const prijsregel = (lang, koop) => {
  const c = SITE[lang]
  const p = SHOP[koop]
  if (!p?.na) return esc(p?.prijs ?? '')
  return `<span class="was"><span class="buitenbeeld">${esc(c.boekActieNa)}: </span>`
    + `<s>${esc(p.na)}</s></span> <span class="nu">${esc(p.prijs)}</span>`
}

/** Tot wanneer de introductieprijs geldt, en wat het daarna kost. */
const actienoot = (lang, koop) =>
  SHOP[koop]?.na
    ? `<p class="actienoot">${esc(SITE[lang].boekActieNoot(actieDatum(lang), SHOP[koop].na))}</p>`
    : ''

/**
 * De plaat bij een reeks.
 *
 * Staat er een geschilderde plaat in `site-assets/boeken/`, dan gaat die
 * voor: die spreekt tot de verbeelding en een vectortekening doet dat niet.
 * Zolang hij er niet is blijft de tekening staan, zodat de pagina nooit een
 * gat heeft.
 */
const kunstwerk = (lang, bestand, terugval, alt) => {
  const eigen = KUNSTTAAL[lang]?.has(bestand)
  if (!eigen && !KUNST.has(bestand)) return terugval
  const bron = eigen ? `/boeken/${lang}/${bestand}` : `/boeken/${bestand}`
  return `<img src="${bron}" alt="${esc(alt)}" loading="lazy" decoding="async">`
}

/**
 * De drie omslagen, als er nog geen geschilderde omslag is.
 *
 * De achtpuntige ster is in alle drie dezelfde vorm — de khatam die ook op de
 * sleutel staat en in de vlag zit. Dat is geen versiering die ik erbij heb
 * gezocht: het is het motief dat de drie reeksen aan elkaar bindt, en op een
 * plank naast elkaar moet je kunnen zien dat ze bij elkaar horen.
 */
const khatam = (r, kleur) =>
  `<g fill="${kleur}"><rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="${r / 6}"/>`
  + `<rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="${r / 6}" transform="rotate(45)"/></g>`

const SLEUTELTEKENING = `<svg viewBox="0 0 300 230" aria-hidden="true">
    <circle cx="150" cy="115" r="96" fill="#1b2340"/>
    <g transform="translate(150 115) rotate(-30)" fill="#e8b93f">
      <circle cx="0" cy="-44" r="26"/><circle cx="0" cy="-44" r="11" fill="#1b2340"/>
      <rect x="-6" y="-24" width="12" height="76" rx="3"/>
      <rect x="-6" y="30" width="26" height="11" rx="3"/>
      <rect x="-6" y="48" width="18" height="11" rx="3"/>
    </g>
  </svg>`

/**
 * De encyclopedie: een roos van driehonderdzestig graden.
 *
 * Vierentwintig streepjes, elk vijftien graden — een windroos en geen klok.
 * De ster in het midden is dezelfde khatam als op de sleutel, zodat de drie
 * omslagen op één plank familie blijven.
 */
const enctekening = (lang) => `<svg viewBox="0 0 300 230" aria-hidden="true">
    <rect width="300" height="230" fill="#1b2340"/>
    <g transform="translate(150 96) scale(.74)">
      <circle r="66" fill="none" stroke="#e8b93f" stroke-width="2" opacity=".55"/>
      <g stroke="#e8b93f" stroke-width="3" stroke-linecap="round">
        ${Array.from({ length: 24 }, (unused, i) => {
          const hoek = (i * 15 * Math.PI) / 180
          const lang = i % 6 === 0
          const binnen = lang ? 70 : 76
          const buiten = 86
          const x = Math.sin(hoek)
          const y = -Math.cos(hoek)
          return `<line x1="${(x * binnen).toFixed(1)}" y1="${(y * binnen).toFixed(1)}"`
            + ` x2="${(x * buiten).toFixed(1)}" y2="${(y * buiten).toFixed(1)}"${lang ? '' : ' opacity=".6"'}/>`
        }).join('\n        ')}
      </g>
      ${khatam(26, '#e8b93f')}
      ${khatam(11, '#1b2340')}
    </g>
    <text x="150" y="203" text-anchor="middle" fill="#e8b93f"
      font-family="'Baloo 2', system-ui, sans-serif" font-size="25" font-weight="800"
      >${esc(SITE[lang].boek360Titel)}</text>
  </svg>`

/**
 * Het kookboek, zolang er geen omslag is.
 *
 * Dezelfde khatam als op de andere drie planken, want hij bindt ze aan
 * elkaar, maar in de kleuren van het boek zelf: het diepe groen en het
 * saffraan uit `styles/tokens.css` van het kookboek. Daaronder de kegel van
 * een tajine, want dat is de vorm die iedereen herkent zonder bijschrift.
 *
 * Geen foto. Het boek heeft er geen, en een gefotografeerde tajine op de
 * plank zou beloven wat er binnenin niet staat.
 */
const KEUKENTEKENING = `<svg viewBox="0 0 300 230" aria-hidden="true">
    <rect width="300" height="230" fill="#0F4D3A"/>
    <g transform="translate(150 100)">
      <circle r="74" fill="none" stroke="#D99A2B" stroke-width="2" opacity=".5"/>
      <path d="M-62 46 h124 a62 62 0 0 0 -124 0 z" fill="none" stroke="#D99A2B"
        stroke-width="3" stroke-linejoin="round" opacity=".85"/>
      <path d="M-74 50 h148" stroke="#D99A2B" stroke-width="4" stroke-linecap="round"/>
      <g transform="translate(0 -14)">${khatam(23, '#D99A2B')}${khatam(9, '#0F4D3A')}</g>
    </g>
    <text x="150" y="207" text-anchor="middle" fill="#F7F1E3"
      font-family="'Baloo 2', system-ui, sans-serif" font-size="22" font-weight="800"
      >The Moroccan Kitchen</text>
  </svg>`

/**
 * De omslag van een reeks, de tekening erbij die erop lijkt.
 *
 * `sba.webp` en `sleutel.webp` bestaan als schilderij; de encyclopedie heeft
 * er geen en krijgt er ook geen zolang er geen deel van geschreven is. Een
 * omslag bij een leeg boek is een belofte, en deze reeks is juist de reeks die
 * geen beloftes doet.
 */
const reeksomslag = (lang, id) => {
  const c = SITE[lang]
  if (id === 'sba') {
    return kunstwerk(lang, 'sba.webp',
      `<svg viewBox="0 0 300 230" aria-hidden="true">${sba(150, 80, 1.5, { tas: false })}</svg>`,
      c.boekKleinTitel)
  }
  if (id === 'sleutels') return kunstwerk(lang, 'sleutel.webp', SLEUTELTEKENING, c.boekGrootTitel)
  if (id === 'keuken') return kunstwerk(lang, 'keuken.webp', KEUKENTEKENING, c.boekKeukenTitel)
  return enctekening(lang)
}

/**
 * Wat er op de rug van een reeks staat: de drie reeksen in één tabel.
 *
 * Alle drie de bladzijden lezen hieruit — de kast, de reekspagina en de
 * taalkiezer — zodat een titel niet op de ene plek anders kan heten dan op de
 * andere. De delen komen uit de boeken zelf en staan hier niet overgeschreven;
 * `delen.ts` legt uit waarom dat ooit vijfenvijftig verkeerde titels opleverde.
 */
const reeksinfo = (lang, plek) => {
  const c = SITE[lang]
  const d = DELEN[lang]
  if (plek.id === 'sba') {
    return {
      badge: c.boekKlein,
      titel: c.boekKleinTitel,
      onder: '',
      body: c.boekKleinBody,
      punten: c.boekKleinPunten,
      delen: d.sba.length,
      meta: c.biebDelen(d.sba.length),
    }
  }
  if (plek.id === 'sleutels') {
    return {
      badge: c.boekGroot,
      titel: c.boekGrootTitel,
      onder: '',
      body: c.boekGrootBody,
      punten: c.boekGrootPunten,
      delen: d.sleutels.length,
      meta: c.biebDelen(d.sleutels.length),
    }
  }
  /**
   * Het kookboek telt geen delen maar hoofdstukken, en op de plank staat dus
   * niet "15 delen" maar wat er werkelijk in zit. Dezelfde vorm, ander boek:
   * daarom draagt elke plank sinds deze vierde zijn eigen `meta`-regel in
   * plaats van dat de kast er zelf een maakt.
   */
  if (plek.id === 'keuken') {
    return {
      badge: c.boekKeuken,
      titel: c.boekKeukenTitel,
      onder: c.boekKeukenOnder,
      body: c.boekKeukenBody,
      punten: c.boekKeukenPunten,
      delen: KOOKHOOFDSTUKKEN.length,
      meta: c.boekKeukenMeta(KOOKCIJFERS.recepten, KOOKCIJFERS.hoofdstukken),
    }
  }
  const encDelenAantal = ENC_DELEN.filter((x) => x.reeks === 'marokko').length
  return {
    badge: c.boek360,
    titel: c.boek360Titel,
    onder: c.boek360Onder,
    body: c.boek360Body,
    punten: c.boek360Punten,
    delen: encDelenAantal,
    meta: c.biebDelen(encDelenAantal),
  }
}

/**
 * Het begin van De olijvenbrand, met stem, zonder account.
 *
 * De etalage laat horen wat er te koop is. Een pdf laat dat niet horen: die
 * download je, opent in een ander programma, en zwijgt. Dit is drie
 * hoofdstukken uit hetzelfde boek, met dezelfde knop erboven als na het
 * afrekenen — wie dit hoort, weet wat hij koopt.
 *
 * Staat op twee bladzijden: in de kast, want dat is waar de meeste bezoekers
 * binnenkomen, en op de bladzijde van De sleutels van Marokko, want daar
 * hoort het boek. Eén functie, zodat de tweede niet achter kan gaan lopen.
 */
const proefblok = (lang) => {
  const c = SITE[lang]
  const d = DELEN[lang]
  return `<p class="proef">
    <button type="button" class="mailbtn" id="proefknop">${esc(c.boekProef)}</button>
    <i>${esc(c.boekProefNoot(d.sleutels[0]))}</i>
    ${PROEF.has(`sleutels-deel-1-${lang}.pdf`)
      ? `<a class="zacht" href="/proefdeel/sleutels-deel-1-${lang}.pdf" download>${esc(c.boekProefPdf)}</a>`
      : ''}
  </p>
  <div id="proef" class="lezer" hidden></div>

<script src="/lezer.js"></script>
<script>
(() => {
  const knop = document.getElementById('proefknop')
  const vak = document.getElementById('proef')
  if (!knop || !vak) return
  const T = ${JSON.stringify({
    speel: c.leesSpeel, pauze: c.leesPauze, stem: c.leesStem, terug: c.boekProefSluit,
    stemTip: c.leesStemTip,
  })}
  let open = false
  let boek = null

  knop.onclick = async () => {
    if (open) {
      vak.hidden = true
      vak.innerHTML = ''
      open = false
      knop.textContent = ${JSON.stringify(c.boekProef)}
      return
    }
    knop.disabled = true
    try {
      if (!boek) boek = await (await fetch('/proefdeel/${lang}.json')).json()
    } catch { knop.disabled = false; return }
    knop.disabled = false
    open = true
    knop.textContent = T.terug
    vak.hidden = false
    window.Lezer.toon(vak, boek, ${JSON.stringify(lang)}, T, 'proef-${lang}',
      ${JSON.stringify(DEELPLATEN.sleutels[lang]?.has('deel-01.webp') ? `/reeks/sleutels/${lang}/deel-01.webp` : null)})
    vak.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }
})()
</script>`
}

/**
 * De kast: drie planken, en achter elke plank een bladzijde.
 *
 * Hier stond eerst de hele winkel op één bladzijde: twee reeksen met hun
 * opsomming, hun prijs, en daaronder een dichtgeklapte lijst met de titels van
 * de delen. Wie wilde weten waar deel vier over ging klikte die lijst open en
 * kreeg één regel; de flaptekst, de verteller en de twee bladzijden achterin
 * stonden er niet, hoewel ze in zes talen bestaan.
 *
 * Dus: deze bladzijde is de kast en verder niets. Een omslag, een leeftijd,
 * hoeveel delen en wat het kost — genoeg om te kiezen, en één klik naar alles.
 */
const biebPage = (lang) => {
  const c = SITE[lang]
  const p = PATHS[lang]

  const luisteren = `<section class="luisteren">
    <h2>${esc(c.boekLuisterKop)}</h2>
    <p>${esc(c.boekLuisterLead)}</p>
    <ol>${c.boekStappen.map(([kop, uitleg]) => `<li>
      <b>${esc(kop)}</b>
      <span>${esc(uitleg)}</span>
    </li>`).join('')}</ol>
    <p class="stemnoot">${esc(c.boekLuisterStem)}</p>
  </section>`

  /**
   * Eén plank. De hele kaart is de link en niet alleen de titel.
   *
   * Een omslag van twaalf centimeter breed waarvan alleen de vier woorden
   * eronder aan te wijzen zijn, is op een telefoon een kaart die niet werkt.
   */
  const plank = (plek) => {
    const i = reeksinfo(lang, plek)
    const koopbaar = plek.koop && SHOP[plek.koop]?.link
    const prijs = koopbaar
      ? prijsregel(lang, plek.koop)
      : `<span class="nogniet">${esc(c.boekStatus)}</span>`
    return `<li class="plank">
      <a href="${reeksPad(lang, plek.slug)}">
        <span class="omslag">${reeksomslag(lang, plek.id)}</span>
        <span class="rug">
          <span class="insignes">
            <span class="leeftijd">${esc(i.badge)}</span>
            ${plek.koop && SHOP[plek.koop]?.na ? `<span class="actiebadge">${esc(c.boekActie)}</span>` : ''}
          </span>
          <b class="titel">${esc(i.titel)}</b>
          ${i.onder ? `<i class="onder">${esc(i.onder)}</i>` : ''}
          <span class="meta">${esc(i.meta)} · ${prijs}</span>
          <span class="meer">${esc(c.biebBekijk)}</span>
        </span>
      </a>
    </li>`
  }

  const body = `<div class="wrap doc boeken bieb">
  <h1>${esc(c.boekTitel)}</h1>
  <p class="intro">${esc(c.boekLead)}</p>

  ${luisteren}

  <section class="kast" aria-labelledby="kastkop">
    <h2 id="kastkop">${esc(c.biebKop)}</h2>
    <p class="kastlead">${esc(c.biebLead)}</p>
    <ul class="planken">
      ${REEKSEN.map(plank).join('\n      ')}
    </ul>
  </section>

  ${proefblok(lang)}

  ${WINKEL_OPEN ? '' : `<p class="soon">${esc(c.boekSlot)}</p>`}
  ${houForm(lang, c.houNootBoeken)}
  <p class="slotknoppen"><a class="mailbtn zacht" href="${p.checkout}">${esc(c.afrekenLink)}</a></p>
</div>`

  return layout({
    lang, page: 'books', body,
    title: `${c.boekTitel} — Darijaforkids`,
    description: c.boekLead,
  })
}

/**
 * Eén reeks, deel voor deel.
 *
 * Alles wat van een deel bekend is staat hier: waar het speelt, wie het
 * vertelt, wat er op de achterkant staat, en bij De sleutels van Marokko ook
 * de twee lijsten achterin — wat er echt gebeurd is en wat verzonnen is. Die
 * lijsten zijn volgens `docs/GESCHIEDENISREEKS.md` het beste deel van het
 * boek, en ze stonden tot nu toe nergens op de site.
 *
 * Ze staan dichtgeklapt, want bij vijftien delen onder elkaar is dat anders
 * een bladzijde van tienduizend woorden. Dichtgeklapt is hier wel het goede
 * gereedschap: wie één deel wil nalezen klapt één deel open, en een
 * zoekmachine leest een `details` gewoon mee.
 */
const reeksPage = (lang, plek) => {
  const c = SITE[lang]
  const p = PATHS[lang]
  const d = DELEN[lang]
  const i = reeksinfo(lang, plek)
  const platen = plek.platen ? (DEELPLATEN[plek.platen]?.[lang] ?? new Set()) : new Set()

  const plaat = (nummer) => {
    const naam = `deel-${String(nummer).padStart(2, '0')}.webp`
    return platen.has(naam)
      ? `<img src="/reeks/${plek.platen}/${lang}/${naam}" alt="" width="1200" height="675" loading="lazy" decoding="async">`
      : ''
  }

  const deelkaart = (nummer, titel, regels, binnen = '') => `<li class="deel${plaat(nummer) ? ' metplaat' : ''}">
    ${plaat(nummer)}
    <div class="over">
      <span class="nr">${esc(c.boekDeelWoord)} ${nummer}</span>
      <h3>${esc(titel)}</h3>
      ${regels}
      ${binnen}
    </div>
  </li>`

  /** De twaalf prentenboeken: waar het speelt, voor wie, en hoeveel woorden. */
  const sbaDelen = () => PRENTENBOEKEN.map((basis) => {
    const deel = prentenflapIn(lang, basis.nummer)
    return deelkaart(deel.nummer, deel.titel, `
      ${deel.ondertitel ? `<p class="onder">${esc(deel.ondertitel)}</p>` : ''}
      <p class="plek">${esc(deel.waar)} · ${esc(deel.leeftijd)} · ${esc(d.woorden(12))}</p>
      ${deel.hierna ? `<p class="hierna"><b>${esc(c.reeksHierna)}</b> ${esc(deel.hierna)}</p>` : ''}`)
  }).join('\n    ')

  /** De vijftien leesboeken, met de bladzijden achterin erbij. */
  const sleutelDelen = () => SLEUTELREEKS.map((basis) => {
    const deel = sleutelflapIn(lang, basis)
    const jaar = deel.jaar === 'Nu' ? d.nu : deel.jaar
    const achterin = `<details class="echt">
        <summary>${esc(c.reeksEchtKop)}</summary>
        <ul>${deel.echt.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
        <p class="kop2">${esc(c.reeksVerzonnenKop)}</p>
        <ul>${deel.verzonnen.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
        <p class="sleutelregel"><b>${esc(c.reeksSleutelKop)}</b> ${esc(deel.sleutel)}</p>
      </details>`
    return deelkaart(deel.nummer, deel.titel, `
      <p class="plek">${esc(jaar)} · ${esc(deel.waar)}</p>
      <p class="flap">${esc(deel.flap)}</p>
      <p class="verteller"><b>${esc(c.reeksVerteller)}</b> ${esc(deel.verteller)}</p>`, achterin)
  }).join('\n    ')

  /**
   * De encyclopedie: zeventien delen, en geen woord over wat erin staat.
   *
   * Want er staat nog niets in. Wat er wel is, is de afbakening: wat een deel
   * bestrijkt en waarom de grens daar ligt. Dat is eerlijk op te schrijven
   * zonder één bron te hebben gelezen, en het is ook het enige.
   */
  const encDelen = (reeks) => ENC_DELEN.filter((x) => x.reeks === reeks).map((basis) => encdeelIn(lang, basis)).map((deel) => `<li class="deel">
      <div class="over">
        <span class="nr">${esc(c.boekDeelWoord)} ${deel.nummer}</span>
        <h3>${esc(deel.titel)}</h3>
        ${deel.periode ? `<p class="plek">${esc(deel.periode)}</p>` : ''}
        <p class="flap">${esc(deel.omvat)}</p>
      </div>
    </li>`).join('\n    ')

  /**
   * De vijftien hoofdstukken van het kookboek.
   *
   * Geen flaptekst eronder, want een hoofdstuk heeft er geen: wat er staat is
   * hoeveel recepten erin zitten, en dat is precies wat iemand wil weten die
   * overweegt het te kopen. De titels staan in het Nederlands, ook hier — zie
   * `boekKeukenTaal`, en `src/content/kookboek.ts` legt uit waarom.
   *
   * De lijst komt uit het boek zelf en is niet overgeschreven. Dat is dezelfde
   * les als in `delen.ts`, en hij geldt hier dubbel: de hoofdstukindeling van
   * het kookboek wordt bij elke bouw van dat boek gecontroleerd.
   */
  const kookDelen = () => KOOKHOOFDSTUKKEN.map((hoofdstuk) => `<li class="deel">
      <div class="over">
        <span class="nr">${esc(c.boekDeelWoord)} ${hoofdstuk.nummer}</span>
        <h3>${esc(hoofdstuk.titel)}</h3>
        <p class="plek">${esc(c.boekKeukenRecepten(hoofdstuk.recepten))}</p>
      </div>
    </li>`).join('\n    ')

  const delen = plek.id === 'sba' ? sbaDelen()
    : plek.id === 'sleutels' ? sleutelDelen()
    : plek.id === 'keuken' ? kookDelen()
    : encDelen('marokko')

  const koopbaar = plek.koop && SHOP[plek.koop]?.link
  const koopregel = plek.koop
    ? (koopbaar
      ? `<a class="mailbtn" href="${SHOP[plek.koop].link}" rel="noopener">${esc(c.boekKoop)} — ${prijsregel(lang, plek.koop)}</a>`
      : `<span class="status">${esc(c.boekStatus)} · ${prijsregel(lang, plek.koop)}</span>`)
    : `<span class="status">${esc(c.boekStatus)}</span>`

  const samen = plek.koop
    ? `<p class="alles">${esc(c.boekAllesSamen(i.delen, SHOP[plek.koop].prijs))}</p>`
    : ''

  const body = `<div class="wrap doc reekspagina">
  <p class="kruimel"><a href="${p.books}">${esc(c.biebTerug)}</a></p>

  <article class="reeks reekskop">
    <div class="kunst">${reeksomslag(lang, plek.id)}</div>
    <div class="inhoud">
      <span class="leeftijd">${esc(i.badge)}</span>
      ${plek.koop && SHOP[plek.koop]?.na ? `<span class="actiebadge">${esc(c.boekActie)}</span>` : ''}
      <h1>${esc(i.titel)}</h1>
      ${i.onder ? `<p class="onder">${esc(i.onder)}</p>` : ''}
      <p>${esc(i.body)}</p>
      <ul>${i.punten.map((punt) => `<li>${esc(punt)}</li>`).join('')}</ul>
      ${koopregel}
      ${actienoot(lang, plek.koop)}
      ${samen}
    </div>
  </article>

  ${plek.id === 'marokko360' ? `<p class="eerlijk">${esc(c.boek360Noot)}</p>` : ''}
  ${plek.id === 'keuken' && !KOOKBOEK_KLAAR ? `<p class="eerlijk">${esc(c.boekKeukenNoot)}</p>` : ''}

  <h2>${esc(plek.id === 'keuken' ? c.boekKeukenKop : c.reeksDelenKop)}</h2>
  ${plek.id === 'keuken' ? `<p class="kastlead">${esc(c.boekKeukenTaal)}</p>` : ''}
  <ol class="delen">
    ${delen}
  </ol>

  ${plek.id === 'marokko360' ? `<h2>${esc(c.boek360Andalus)}</h2>
  <ol class="delen">
    ${encDelen('andalus')}
  </ol>` : ''}

  ${plek.id === 'sleutels' ? proefblok(lang) : ''}

  ${houForm(lang, c.houNootBoeken)}
  <p class="slotknoppen">
    <a class="mailbtn zacht" href="${p.books}">${esc(c.biebTerug)}</a>
    <a class="mailbtn zacht" href="${p.checkout}">${esc(c.afrekenLink)}</a>
  </p>
</div>`

  return layout({
    lang, page: 'reeks', body,
    pad: (code) => reeksPad(code, plek.slug),
    title: `${i.titel} — Darijaforkids`,
    description: i.body,
  })
}

/**
 * Het portaal: waar je je boeken terugvindt.
 *
 * Dit is de enige bladzijde van deze site met javascript erin, en dat is met
 * opzet één bladzijde en geen raamwerk. Er gebeurt hier precies drie dingen:
 * een adres opsturen, vragen wie er binnen is, en een schakelaar omzetten.
 *
 * **Waarom er geen wachtwoord is.** Je vult je adres in, krijgt een link, en
 * bent binnen; dat ding onthoudt je negentig dagen. Een wachtwoord is het
 * enige onderdeel van dit systeem dat iemand écht kan schaden als het
 * uitlekt, "ik ben het kwijt" is de meest voorkomende supportvraag van elk
 * betaald product, en een bevestigd e-mailadres zegt precies evenveel over
 * wie er binnenkomt.
 *
 * De drie vinkjes komen uit `src/content/toestemming.ts`, met de redenen
 * erbij waarom ze staan zoals ze staan: niets vooraf aangevinkt, de
 * nieuwsbrief los van de rest, en de voorwaarden wél aangevinkt maar de
 * privacyverklaring niet.
 */
const portaalPage = (lang) => {
  const c = SITE[lang]
  const p = PATHS[lang]
  const t = c.portaal
  const v = toestemmingVan(lang)

  const vinkje = (naam, tekst, verplicht) => `<label class="vink">
    <input type="checkbox" name="${naam}"${verplicht ? ' data-verplicht="1"' : ''}>
    <span>${esc(tekst)}</span>
  </label>`

  const body = `<div class="wrap doc portaal">
  <h1>${esc(t.titel)}</h1>
  <p class="intro" id="uitleg">${esc(t.lead)}</p>

  <p class="melding" id="melding" hidden></p>

  <form id="aanmelden" novalidate>
    <label class="veld">
      <span>${esc(t.email)}</span>
      <input type="email" name="email" autocomplete="email" inputmode="email" required>
    </label>
    ${vinkje('voorwaarden', v.voorwaarden.tekst, true)}
    ${vinkje('leeftijd', v.leeftijd.tekst, true)}
    ${vinkje('nieuws', v.nieuwsbrief.tekst, false)}
    <p class="klein">${esc(v.privacyNoot)} <a href="${p.privacy}">${esc(c.privacyLink)}</a> ·
       <a href="${p.terms}">${esc(c.voorwaardenLink)}</a></p>
    <p class="klein">${esc(v.waaromEmail)}</p>
    <button class="mailbtn" type="submit">${esc(t.knop)}</button>
  </form>

  <section id="gestuurd" hidden>
    <h2>${esc(t.gestuurdKop)}</h2>
    <p>${esc(t.gestuurdBody)}</p>
  </section>

  <section id="binnen" hidden>
    <p class="klein" id="wie"></p>
    <h2>${esc(t.mijnBoeken)}</h2>
    <ul class="boekenlijst" id="boekenlijst"></ul>
    <p class="leeg" id="leeg" hidden>${esc(t.leeg)} <a href="${p.books}">${esc(t.naarWinkel)}</a></p>
    <label class="vink"><input type="checkbox" id="nieuwsknop"><span>${esc(t.nieuws)}</span></label>
    <p class="klein">${esc(t.blijft)}</p>
    <p><button class="mailbtn zacht" id="uit">${esc(t.uitloggen)}</button></p>

    <!--
      Mijn gegevens wissen.

      Dit stond er niet, terwijl de inlogmail onderaan letterlijk "Mijn
      gegevens wissen" zegt met een link naar deze bladzijde. De kolom
      gewist_op stond ook al in het schema en werd overal gelezen, maar
      nergens gezet: wel een deur, geen kruk.

      Achter een vraag, want het is niet terug te draaien. En met erbij wat er
      niet weggaat: wie boeken heeft gekocht, houdt die.
    -->
    <details class="wisblok">
      <summary>${esc(t.wisTitel)}</summary>
      <p class="klein">${esc(t.wisUitleg)}</p>
      <p><button class="mailbtn gevaar" id="wis">${esc(t.wisKnop)}</button></p>
    </details>
  </section>
</div>

<script>
(() => {
  const POST = ${JSON.stringify(POST_URL)}
  const T = ${JSON.stringify({
    foutAdres: t.foutAdres, foutVinkjes: t.foutVinkjes, foutLink: t.foutLink,
    foutAlgemeen: t.foutAlgemeen, ingelogdAls: t.ingelogdAls, lezen: t.lezen,
    wisZeker: t.wisZeker, wisKlaar: t.wisKlaar,
  })}
  const NAMEN = ${JSON.stringify({ sba: c.boekKleinTitel, sleutels: c.boekGrootTitel })}
  const LEES = ${JSON.stringify(p.read)}
  const TAAL = ${JSON.stringify(lang)}

  const el = (id) => document.getElementById(id)
  const toon = (id, ja) => { el(id).hidden = !ja }
  const zeg = (tekst) => {
    const m = el('melding')
    m.textContent = tekst
    m.hidden = !tekst
  }

  /* Een mislukte link zet ?fout=link in het adres; dat hoort de bezoeker te
     lezen voordat hij zich afvraagt waarom er niets gebeurde. */
  if (new URLSearchParams(location.search).get('fout') === 'link') zeg(T.foutLink)

  const haal = (pad, opties = {}) =>
    fetch(POST + pad, { credentials: 'include', ...opties }).then((r) => r.json())

  const tonenAlsBinnen = (mij) => {
    toon('aanmelden', !mij.binnen)
    toon('binnen', mij.binnen)
    // De aanhef legt uit hoe je binnenkomt. Als je binnen bent, is dat gedaan.
    toon('uitleg', !mij.binnen)
    if (!mij.binnen) return
    toon('gestuurd', false)
    el('wie').textContent = T.ingelogdAls + ' ' + mij.email
    el('nieuwsknop').checked = Boolean(mij.nieuws)
    const lijst = el('boekenlijst')
    lijst.innerHTML = ''
    for (const reeks of mij.reeksen ?? []) {
      const li = document.createElement('li')
      const naam = document.createElement('b')
      naam.textContent = NAMEN[reeks] ?? reeks
      const knop = document.createElement('a')
      knop.className = 'mailbtn'
      knop.href = LEES + '#' + reeks
      knop.textContent = T.lezen
      li.append(naam, knop)
      lijst.append(li)
    }
    toon('leeg', !(mij.reeksen ?? []).length)
  }

  el('aanmelden').addEventListener('submit', async (e) => {
    e.preventDefault()
    zeg('')
    const form = e.target
    const email = form.email.value.trim()
    if (!email.includes('@') || email.length < 5) return zeg(T.foutAdres)
    if (!form.voorwaarden.checked || !form.leeftijd.checked) return zeg(T.foutVinkjes)
    const knop = form.querySelector('button')
    knop.disabled = true
    try {
      const uit = await haal('/portaal/aanmelden', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email, taal: TAAL, nieuws: form.nieuws.checked,
          voorwaarden: true, leeftijd: true,
        }),
      })
      if (!uit.goed) return zeg(uit.fout === 'adres' ? T.foutAdres : uit.fout === 'vinkjes' ? T.foutVinkjes : T.foutAlgemeen)
      toon('aanmelden', false)
      /* En de uitleg erboven weg. Die zegt "meld je aan met je e-mailadres",
         en dat heb je net gedaan — hij bleef staan boven "kijk in je mail",
         met het gat ertussen waar het formulier stond. */
      toon('uitleg', false)
      toon('gestuurd', true)
    } catch { zeg(T.foutAlgemeen) } finally { knop.disabled = false }
  })

  el('nieuwsknop').addEventListener('change', (e) => {
    haal('/portaal/nieuws', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ aan: e.target.checked }),
    }).catch(() => zeg(T.foutAlgemeen))
  })

  el('uit').addEventListener('click', async () => {
    await haal('/portaal/uit', { method: 'POST' }).catch(() => {})
    location.reload()
  })

  el('wis').addEventListener('click', async () => {
    // Eén vraag, want hierna is het weg. Een confirm is hier genoeg: dit is een
    // bladzijde voor volwassenen, en een eigen dialoogvenster bouwen zou een
    // zeldzame handeling ingewikkelder maken dan hij is.
    if (!confirm(T.wisZeker)) return
    const antwoord = await haal('/portaal/wissen', { method: 'POST' }).catch(() => null)
    // Op \`goed\` kijken en niet alleen of er iets terugkwam. Hier stond
    // \`if (!antwoord)\`, en dat is waar zodra de worker geldige JSON stuurt —
    // ook een 401 \`niet-binnen\` of een andere fout. Dan las je "je gegevens
    // zijn gewist" terwijl er niets gebeurd was. Bij deze knop is dat het
    // ergst denkbare antwoord. De aanmeldknop dertig regels hoger deed het
    // altijd al goed met \`if (!uit.goed)\`.
    if (!antwoord || !antwoord.goed) { zeg(T.foutAlgemeen); return }
    alert(T.wisKlaar)
    location.reload()
  })

  haal('/portaal/mij').then(tonenAlsBinnen).catch(() => {})
})()
</script>`

  /**
   * Niet in Google.
   *
   * Het portaal staat al niet in de sitemap — dat is een keuze, want dit is
   * een persoonlijke hoek achter een inlog en geen bladzijde om op te landen.
   * Maar buiten de sitemap blijven is geen verbod: Google vindt hem via de
   * voettekst en zet hem er gewoon in. Dan staat er een leeg inlogformulier in
   * de zoekresultaten, mogelijk bóven de startpagina, bij iemand die zoekt op
   * onze naam.
   *
   * De lezer had dit wel (`geenIndex` bij `page: 'read'`); het portaal was
   * vergeten.
   */
  return layout({
    lang, page: 'portal', body, geenIndex: true,
    title: `${c.portaal.titel} — Darijaforkids`,
    description: c.portaal.lead,
  })
}

/**
 * De afrekenpagina.
 *
 * Deze pagina bestaat voordat de winkel open is, en dat is met opzet. Wie
 * twijfelt of hij een bestand van een onbekende site durft te kopen, zoekt
 * precies dit: wat krijg ik, hoe betaal ik, wie staat er op mijn afschrift,
 * en wat als het niet bevalt. Dat antwoord hoort er te staan vóór de knop, en
 * niet in de algemene voorwaarden waar niemand komt.
 */
const checkoutPage = (lang) => {
  const c = SITE[lang]
  const p = PATHS[lang]

  const body = `<div class="wrap doc afrekenen">
  <h1>${esc(c.afrekenTitel)}</h1>
  <p class="intro">${esc(c.afrekenLead)}</p>

  <ol class="stappen">
    ${c.afrekenStappen.map(([kop, uitleg], i) => `<li>
      <span class="stapnr">${i + 1}</span>
      <div><b>${esc(kop)}</b><p>${esc(uitleg)}</p></div>
    </li>`).join('')}
  </ol>

  <h2>${esc(c.afrekenWatTitel)}</h2>
  <ul>${c.afrekenWat.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>

  <h2>${esc(c.afrekenBetalenTitel)}</h2>
  ${c.afrekenBetalen.map((r) => `<p>${esc(r)}</p>`).join('')}

  <h2>${esc(c.afrekenRechtTitel)}</h2>
  <p>${esc(c.afrekenRecht)}</p>

  ${WINKEL_OPEN ? '' : `<p class="soon">${esc(c.afrekenDicht)}</p>`}

  <h2>${esc(c.afrekenVraagTitel)}</h2>
  <p><a class="mailbtn" href="${mailto}?subject=${encodeURIComponent(c.afrekenTitel)}">${esc(c.menu.contact)}</a>
     <a class="mailbtn zacht" href="${p.books}">${esc(c.boekTitel)}</a></p>

  <!-- Wie er achter deze winkel zit, op de bladzijde waar iemand besluit te
       kopen. Hij staat ook op de voorwaarden en de privacyverklaring, maar
       niemand klikt daarheen vóór hij betaalt — en dit is precies het moment
       waarop je wilt kunnen zien met wie je zaken doet. -->
  <div class="two" style="margin-top:2.5rem">${traderTable(lang)}</div>
</div>`

  return layout({
    lang, page: 'checkout', body,
    title: `${c.afrekenTitel} — Darijaforkids`,
    description: c.afrekenLead,
  })
}


/**
 * De lezer.
 *
 * De enige pagina van deze site met JavaScript, en dat kan niet anders: de
 * sleutel staat achter het hekje in het adres, en wat achter een hekje staat
 * komt nooit bij een server. Alleen de browser ziet hem, en die moet hem dus
 * zelf doorgeven.
 *
 * Dat is precies de bedoeling. Zet je de sleutel in het pad, dan staat hij
 * binnen een dag in drie logbestanden: dat van ons, dat van Cloudflare, en de
 * verwijzende koptekst van elke link waar iemand op klikt.
 *
 * Er wordt niets in de browser opgeslagen behalve de sleutel zelf, en die
 * stond al in het adres. Geen cookie, geen account, niets om te lekken.
 */
const readPage = (lang) => {
  const c = SITE[lang]
  const p = PATHS[lang]

  const body = `<div class="wrap doc lezer">
  <h1>${esc(c.leesTitel)}</h1>
  <p class="intro">${esc(c.leesLead)}</p>
  <div id="lezer" class="laden">${esc(c.leesLaden)}</div>
  <noscript><p class="soon">${esc(c.leesGeenSleutel)}</p></noscript>
</div>

<script src="/lezer.js"></script>
<script>
(() => {
  const post = ${JSON.stringify(POST_URL)}
  const taal = ${JSON.stringify(lang)}
  const T = ${JSON.stringify({
    geenSleutel: c.leesGeenSleutel, onbekend: c.leesOnbekend, voor: c.leesVoor,
    kies: c.leesKies, vorige: c.leesVorige, volgende: c.leesVolgende,
    terug: c.leesTerug, bewaar: c.leesBewaar, sba: c.boekKleinTitel, sleutels: c.boekGrootTitel,
    naarPortaal: c.leesNaarPortaal,
    portaal: c.portaal.titel, speel: c.leesSpeel, pauze: c.leesPauze, stem: c.leesStem,
    stemTip: c.leesStemTip,
    nogNiet: c.leesNogNiet,
  })}
  const PORTAAL = ${JSON.stringify(p.portal)}
  /**
   * De titels van alle delen, per taal.
   *
   * De boekenlijst was een rij genummerde knopjes: vijftien vakjes met een
   * cijfer erin. Dat is geen overzicht van wat je gekocht hebt maar een
   * cijferslot — deel zeven zegt je niets tot je hem opent, en een koper die
   * terugkomt weet niet meer waar hij gebleven was.
   *
   * Alle zes de talen gaan mee, niet alleen die van deze bladzijde: de taal
   * van de bestelling telt, en iemand kan de Nederlandse leeskamer openen met
   * een Franse bestelling. Dat is een paar kilobyte, en het scheelt een
   * lijst met titels die niet horen bij de boeken die je krijgt.
   */
  const TITELS = ${JSON.stringify(Object.fromEntries(
    LANGS.map((l) => [l.code, { sba: DELEN[l.code].sba, sleutels: DELEN[l.code].sleutels }]),
  ))}
  /**
   * Welke delen een geschilderd tafereel hebben, per taal.
   *
   * Dat weten we bij het zetten van deze bladzijde, en de lezer niet: die zou
   * anders voor elk boek een plaat moeten opvragen om te ontdekken dat hij er
   * niet is. Een lijstje van vijf getallen is goedkoper dan vijftien verzoeken
   * die op een 404 uitlopen.
   */
  const PLATEN = ${JSON.stringify(Object.fromEntries(
    LANGS.map((l) => [l.code, [...(DEELPLATEN.sleutels[l.code] ?? [])]
      .map((n) => Number(n.slice(5, 7))).filter(Boolean).sort((a, b) => a - b)]),
  ))}
  const doel = document.getElementById('lezer')
  let sleutel = ''

  const zeg = (tekst, klasse) => { doel.className = klasse || ''; doel.textContent = tekst }

  /**
   * Hetzelfde bericht, met een uitweg eronder.
   *
   * "Je bent niet ingelogd" zonder knop is een doodlopende straat: iemand die
   * hier per ongeluk belandt, weet niet waar het portaal staat.
   */
  const zegMetPortaal = (tekst) => {
    zeg(tekst, 'soon')
    const knop = document.createElement('a')
    knop.className = 'mailbtn'
    knop.href = PORTAAL
    knop.textContent = T.portaal
    doel.append(document.createElement('br'), knop)
  }

  /**
   * Het koekje gaat mee.
   *
   * Wie is ingelogd op het portaal, hoeft geen sleutel uit een oude mail op te
   * diepen: de worker herkent hem aan zijn koekje. Zonder credentials stuurt
   * de browser dat koekje niet mee naar een ander domein, ook niet naar het
   * eigen postadres.
   */
  const vraag = (pad, body) =>
    fetch(post + pad, { method: 'POST', credentials: 'include',
                        headers: { 'content-type': 'application/json' },
                        body: JSON.stringify({ sleutel, ...body }) })

  /**
   * Opnieuw beginnen als het hekje verandert.
   *
   * Wie al op deze bladzijde staat en dan de link uit de mail opent, laadt de
   * bladzijde niet opnieuw — alleen het stuk achter het hekje verandert, en
   * dat is voor een browser geen nieuwe bladzijde. Zonder deze regel blijft
   * hij dan zeggen dat er geen sleutel is terwijl hij er wel staat.
   */
  const begin = () => {
    const hekje = location.hash.replace(/^#/, '').trim()
    sleutel = /^[0-9a-f]{32}$/.test(hekje) ? hekje : ''
    zeg('…', 'laden')
    vraag('/lezen', {}).then((r) => r.ok ? r.json() : Promise.reject(r.status))
      .then((mijn) => bouw(mijn))
      .catch((status) => {
        // Zonder sleutel én zonder koekje: niet "deze sleutel werkt niet",
        // want er wás er geen. Dan hoort er een weg naar het portaal te staan.
        if (sleutel && status === 404) return zeg(T.onbekend, 'soon')
        zegMetPortaal(sleutel ? T.onbekend : T.geenSleutel)
      })
  }
  addEventListener('hashchange', begin)
  begin()

  function bouw(mijn) {
    doel.className = ''
    doel.innerHTML = ''
    const merk = document.createElement('p')
    merk.className = 'vanwie'
    merk.textContent = T.voor + ' ' + mijn.merk
    doel.append(merk)

    const kop = document.createElement('h2')
    kop.textContent = T.kies
    doel.append(kop)

    for (const reeks of mijn.reeksen) {
      const titels = (TITELS[mijn.taal] || TITELS[taal] || {})[reeks] || []
      const aantal = titels.length || (reeks === 'sba' ? 12 : 15)
      const rij = document.createElement('div')
      rij.className = 'boekjes'
      const naam = document.createElement('h3')
      naam.id = reeks
      naam.textContent = (reeks === 'sba' ? T.sba : T.sleutels) + ' · ' + aantal
      doel.append(naam, rij)
      for (let n = 1; n <= aantal; n++) {
        const knop = document.createElement('button')
        knop.type = 'button'
        const nr = document.createElement('span')
        nr.className = 'nr'
        nr.textContent = n
        const titel = document.createElement('span')
        titel.className = 'titel'
        titel.textContent = titels[n - 1] || ''
        knop.append(nr, titel)
        knop.onclick = () => open(reeks, n, mijn.taal || taal)
        rij.append(knop)
      }
    }

    const tip = document.createElement('p')
    tip.className = 'tip'
    tip.textContent = T.bewaar
    doel.append(tip)

    /**
     * En een weg naar het portaal, ook als alles goed gaat.
     *
     * Boven deze lijst staat "log in op het portaal, of open de link uit je
     * bestelmail" — en dan stond er nergens hoe je daar komt. De link zat
     * alleen in de voettekst, onder "Jouw boeken", en niemand die een
     * inlogpagina zoekt kijkt daar.
     *
     * Bij een fout verscheen die knop al; juist op het scherm waar het goed
     * gaat ontbrak hij. Dat is precies het scherm waar iemand hem nodig heeft
     * die deze bladzijde later terug wil vinden zonder de mail.
     */
    const naarPortaal = document.createElement('a')
    naarPortaal.className = 'mailbtn'
    naarPortaal.href = PORTAAL
    naarPortaal.textContent = T.naarPortaal
    const omheen = document.createElement('p')
    omheen.className = 'tip'
    omheen.append(naarPortaal)
    doel.append(omheen)

    // Het portaal wijst per reeks hierheen, met de naam achter het hekje. Wie
    // twee reeksen heeft, komt dan bij de goede uit in plaats van bovenaan.
    const gevraagd = location.hash.replace(/^#/, '').trim()
    if (gevraagd && document.getElementById(gevraagd)) {
      document.getElementById(gevraagd).scrollIntoView({ block: 'start' })
    }
  }

  async function open(reeks, deel, taalVan) {
    doel.className = 'laden'
    doel.textContent = '…'
    if (reeks === 'sba') return await prentenboek(deel, taalVan)
    return await leesboek(deel, taalVan)
  }

  /**
   * Een prentenboek: bladzijde voor bladzijde, elk apart opgehaald.
   *
   * De tekst komt in één keer mee (bladzijde nul) en de plaatjes stuk voor stuk.
   * Zonder die tekst zwijgt een prentenboek, en dan is het geen luisterboek
   * maar een stapel plaatjes — terwijl juist hier iemand voorleest aan een
   * kind dat nog niet zelf leest.
   */
  async function prentenboek(deel, taalVan) {
    let nr = 1
    let stem = null
    const tekstVan = await vraag('/blad', { reeks: 'sba', deel, nr: 0, taal: taalVan })
      .then((r) => r.ok ? r.json() : null).catch(() => null)

    const doos = document.createElement('div')
    /* De klasse prent maakt het papier breder en laat de plaat tot de rand
       lopen. Een prentenboek is vooral plaat, en die stond in een kolom die
       voor een roman is gemaakt: op een telefoon bleef er een postzegel
       over. */
    doos.className = 'boek prent'
    const beeld = document.createElement('img')
    beeld.alt = ''
    const woorden = document.createElement('div')
    woorden.className = 'bladtekst'
    const balk = document.createElement('div')
    balk.className = 'balk'
    const terug = knopje(T.vorige, () => ga(-1))
    const verder = knopje(T.volgende, () => ga(1))
    const teller = document.createElement('span')
    balk.append(terug, teller, verder)
    doos.append(beeld, woorden, balk, knopje(T.terug, begin, 'terug'))
    doel.className = ''
    doel.innerHTML = ''
    doel.append(doos)

    async function toon() {
      const r = await vraag('/blad', { reeks: 'sba', deel, nr, taal: taalVan })
      /* Valt de eerste bladzijde om, dan staat dit boek er nog niet — zeg dat,
         in plaats van een leeg vak met een uitgeschakelde knop eronder. */
      if (!r.ok && nr === 1) return zeg(T.nogNiet, 'soon')
      if (!r.ok) { verder.disabled = true; return }
      const blob = await r.blob()
      if (beeld.src.startsWith('blob:')) URL.revokeObjectURL(beeld.src)
      beeld.src = URL.createObjectURL(blob)
      teller.textContent = nr
      terug.disabled = nr === 1
      verder.disabled = false
      zetTekst()
    }

    /**
     * De voorleestekst van deze bladzijde, met de stem eronder.
     *
     * Welke tekst bij welke bladzijde hoort, staat in het boek zelf: een
     * prentenboek begint met vier bladzijden voorwerk en eindigt met drie
     * bladzijden nawerk, en daar hoort niets voorgelezen te worden.
     */
    function zetTekst() {
      if (stem) { stem.los(); stem = null }
      woorden.innerHTML = ''
      const plek = tekstVan && tekstVan.bladzijden ? tekstVan.bladzijden[nr - 1] : null
      const blad = plek === null || plek === undefined ? null : (tekstVan.bladen || [])[plek]
      if (!blad || !window.Lezer) return
      for (const regel of blad.tekst || []) woorden.append(window.Lezer.alineaVan(regel))
      stem = window.Lezer.voorlees(woorden, taalVan || taal, T)
    }

    function ga(stap) { nr = Math.max(1, nr + stap); toon() }
    await toon()
  }

  /**
   * Een leesboek: tekst, want een roman als plaatje schaalt niet.
   *
   * Het zetten en het voorlezen zitten in /lezer.js. Dat scheelt hier een
   * hoop, en het staat daar als gewoon JavaScript in plaats van in een
   * sjabloonstring — waar één accolade te veel de hele site niet laat bouwen.
   */
  async function leesboek(deel, taalVan) {
    const r = await vraag('/blad', { reeks: 'sleutels', deel, nr: 0, taal: taalVan })
    if (!r.ok) return zeg(T.onbekend, 'soon')
    const boek = await r.json()
    const tv = taalVan || taal
    const plaat = (PLATEN[tv] ?? []).includes(deel)
      ? '/reeks/sleutels/' + tv + '/deel-' + String(deel).padStart(2, '0') + '.webp'
      : null
    if (window.Lezer) window.Lezer.toon(doel, boek, tv, T, null, plaat)
    else { doel.className = ''; doel.textContent = boek.titel }
    doel.append(knopje(T.terug, begin, 'terug'))
  }

  function knopje(tekst, bij, klasse) {
    const k = document.createElement('button')
    k.type = 'button'
    k.textContent = tekst
    k.onclick = bij
    if (klasse) k.className = klasse
    return k
  }
})()
</script>`

  return layout({
    lang, page: 'read', body, geenIndex: true,
    title: `${c.leesTitel} — Darijaforkids`,
    description: c.leesLead,
  })
}

const parentsPage = (lang) => {
  const c = SITE[lang]
  const t = STRINGS[lang]
  const p = t.parents

  const body = `<div class="wrap doc">
  <h1>${esc(p.titel)}</h1>
  <p class="intro">${esc(p.uitleg)}</p>

  <h2>${esc(p.hoeGeleerd)}</h2>
  <div class="cards">
    ${p.methode.map((m) => `<div class="card">
      <span class="emoji" aria-hidden="true">${esc(m.emoji)}</span>
      <h3>${esc(m.titel)}</h3>
      <p>${esc(m.body)}</p>
    </div>`).join('\n')}
  </div>

  <h2>${esc(p.privacyTitel)}</h2>
  <ul>${p.privacy(winkelnamen(lang)).map((line) => `<li>${esc(line)}</li>`).join('')}</ul>
  <p>${esc(p.privacyInstellingen)}</p>

  <h2>${esc(p.thuisTitel)}</h2>
  <ul>${p.thuis.map(([kop, body]) => `<li><b>${esc(kop)}</b> ${esc(body)}</li>`).join('')}</ul>

  <h2>${esc(p.klasTitel)}</h2>
  <p>${esc(p.klas(304, UNITS.length))}</p>

  <h2>${esc(p.eerlijkTitel)}</h2>
  <p>${esc(p.eerlijk)}</p>

  <h2>${esc(c.downloadTitel)}</h2>
  <p>${esc(c.downloadBody)}</p>
  ${downloadBlock(lang)}

  <div class="two" style="margin-top:2.5rem">${traderTable(lang)}</div>
  <p style="margin-top:2rem"><a class="mailbtn" href="${PATHS[lang].home}">${esc(c.terugNaarHome)}</a></p>
</div>`

  return layout({
    lang, page: 'parents', body,
    title: `${p.titel} — Darijaforkids`,
    description: p.uitleg,
  })
}

/**
 * De 404.
 *
 * `page: 'home'` staat er voor de taalkiezer: wie op een verdwenen bladzijde
 * van taal wisselt, hoort op de startpagina in die taal uit te komen. Maar het
 * menu van de startpagina hoort hier niet — dat zit vol verwijzingen naar
 * `#waarom` en `#pad`, en die staan op deze bladzijde nergens. Vandaar
 * `kaalNav`, en `geenIndex` omdat een foutbladzijde niet in Google hoort.
 */
const notFoundPage = () => layout({
  lang: 'nl', page: 'home', kaalNav: true, geenIndex: true,
  title: '404 — Darijaforkids',
  description: SITE.nl.metaDescription,
  body: `<div class="wrap doc">
  <h1>404</h1>
  <p class="intro">Deze pagina bestaat niet (meer).</p>
  <p><a class="mailbtn" href="/">${esc(SITE.nl.terugNaarHome)}</a></p>
</div>`,
})

/* -------------------------------------------------------------- schrijven */

/**
 * Wat er ontbreekt, verzameld in plaats van meteen geroepen.
 *
 * Een etalage zonder schermen en zonder film is geen etalage, maar hij bouwt
 * wel: dat is precies hoe zo'n site een keer de lucht in ging met lege vakken
 * waar de telefoons hadden moeten staan. Vandaar dat dit script er aan het
 * eind op stukloopt in plaats van een waarschuwing te laten langsscrollen.
 */
const missing = []

await rm(OUT, { recursive: true, force: true })
await mkdir(OUT, { recursive: true })

/** Everything in public/ that the website needs; the app's own files stay put. */
for (const entry of ['icons', 'fonts', 'og.png']) {
  await cp(path.join(ROOT, 'public', entry), path.join(OUT, entry), { recursive: true })
}
await cp(path.join(ROOT, 'src', 'site', 'site.css'), path.join(OUT, 'site.css'))
await cp(path.join(ROOT, 'src', 'site', 'lezer.js'), path.join(OUT, 'lezer.js'))

const assets = path.join(ROOT, 'site-assets')
for (const entry of ['shots', 'film']) {
  await cp(path.join(assets, entry), path.join(OUT, entry), { recursive: true }).catch(() => {
    missing.push(`site-assets/${entry}`)
  })
}

/**
 * De geschilderde platen bij de twee reeksen.
 *
 * Ze mogen ontbreken: dan valt de pagina terug op de tekening. Daarom staat
 * deze map niet in `missing` — een site zonder deze twee bestanden is niet
 * kapot, alleen minder mooi.
 */
await cp(path.join(assets, 'boeken'), path.join(OUT, 'boeken'), { recursive: true }).catch(() => {})
/**
 * Welke omslag er per taal ligt.
 *
 * De omslag van deel 1 staat op de boekenpagina naast de reeks, en hij is in
 * elke taal anders: het boek dat een Franse bezoeker koopt heet "L'incendie
 * des olives" en niet "De olijvenbrand". Er lag er lang maar één — de
 * Nederlandse — naast alle zes de taalversies.
 *
 * `boeken/<taal>/` gaat nu voor, `boeken/` is de terugval. Zo blijft een taal
 * waarvoor nog niets gemaakt is een omslag houden in plaats van een gat, en
 * hoeft het Nederlands niet te verhuizen.
 */
const KUNST = new Set(await readdir(path.join(assets, 'boeken')).catch(() => []))
const KUNSTTAAL = {}
for (const taal of LANGS.map((l) => l.code)) {
  KUNSTTAAL[taal] = new Set(await readdir(path.join(assets, 'boeken', taal)).catch(() => []))
}

/**
 * Het gratis eerste deel, in zes talen.
 *
 * Dit is bouwresultaat dat wél in de repo staat, en dat is met opzet: de
 * bouwmachine kan geen pdf zetten — daar is een browser voor nodig — en dit
 * zijn de enige bestanden die de website zelf uitdeelt. Staan ze er niet, dan
 * verdwijnt alleen de knop; de pagina blijft heel.
 */
await cp(path.join(assets, 'proefdeel'), path.join(OUT, 'proefdeel'), { recursive: true }).catch(() => {})
const PROEF = new Set(await readdir(path.join(assets, 'proefdeel')).catch(() => []))

/**
 * De platen bij de delen: één geschilderd tafereel per deel, per taal.
 *
 * `site-assets/<reeks>/<taal>/deel-NN.webp`. Ze mogen ontbreken — dan blijft
 * er in de lijst een regel tekst staan, zoals eerst. De sleutels van Marokko
 * heeft er vijf en alleen in het Nederlands; Sba heeft er twaalf in zes talen,
 * gezet met `npm run deelplaten`.
 */
await cp(path.join(assets, 'sba'), path.join(OUT, 'reeks', 'sba'), { recursive: true }).catch(() => {})
await cp(path.join(assets, 'sleutels'), path.join(OUT, 'reeks', 'sleutels'), { recursive: true }).catch(() => {})

const DEELPLATEN = {}
for (const reeks of ['sba', 'sleutels']) {
  DEELPLATEN[reeks] = {}
  for (const taal of LANGS.map((l) => l.code)) {
    const namen = await readdir(path.join(assets, reeks, taal)).catch(() => [])
    DEELPLATEN[reeks][taal] = new Set(namen.filter((n) => n.endsWith('.webp')))
  }
}

/**
 * Het begin van De olijvenbrand, om te lezen én te horen.
 *
 * Drie hoofdstukken, in zes talen, zonder account en zonder e-mailadres. Het
 * houdt op vlak vóór er iets misgaat — dat is de hele bedoeling.
 *
 * Dit staat open op de website en dat mag: het is dezelfde teaser die ook als
 * pdf klaarstaat. De veertien andere delen staan achter de bak waar alleen de
 * worker bij kan.
 */
const PROEFDEEL = 3
for (const l of LANGS) {
  const basis = { ...SLEUTELREEKS[0], hoofdstukken: DEEL1_HOOFDSTUKKEN }
  const deel = sleuteldeelIn(l.code, basis)
  const S = schilVanSleutel(l.code)
  await writeFile(path.join(OUT, 'proefdeel', `${l.code}.json`), JSON.stringify({
    titel: deel.titel,
    jaar: deel.jaar,
    waar: deel.waar,
    hoofdstukken: deel.hoofdstukken.slice(0, PROEFDEEL).map((h) => ({
      nummer: h.nummer, kop: S.hoofdstuk(h.nummer), titel: h.titel, tekst: h.tekst,
    })),
  }))
}

const write = async (urlPath, html) => {
  const file = urlPath === '/'
    ? path.join(OUT, 'index.html')
    : path.join(OUT, urlPath.replace(/^\//, ''), 'index.html')
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, html)
}

let pages = 0
for (const { code: lang } of LANGS) {
  const shots = (await readdir(path.join(assets, 'shots', lang)).catch(() => [])).sort()
  const film = (await readdir(path.join(assets, 'film', lang)).catch(() => [])).includes('intro.mp4')

  await write(PATHS[lang].home, homePage(lang, { shots, film }))
  await write(PATHS[lang].privacy, docPage(lang, 'privacy', privacyVan(lang)))
  await write(PATHS[lang].terms, docPage(lang, 'terms', termsVan(lang)))
  await write(PATHS[lang].parents, parentsPage(lang))
  await write(PATHS[lang].name, naamPage(lang))
  await write(PATHS[lang].history, historyPage(lang))
  await write(PATHS[lang].books, biebPage(lang))
  for (const plek of REEKSEN) await write(reeksPad(lang, plek.slug), reeksPage(lang, plek))
  await write(PATHS[lang].checkout, checkoutPage(lang))
  await write(PATHS[lang].read, readPage(lang))
  await write(PATHS[lang].portal, portaalPage(lang))
  pages += 10 + REEKSEN.length
  if (!shots.length) missing.push(`de schermen voor ${lang}`)
  if (!film) missing.push(`de film voor ${lang}`)
}

await writeFile(path.join(OUT, '404.html'), notFoundPage())

/**
 * The old service worker, replaced by one that takes itself out.
 *
 * A browser that visited this domain when the app lived here checks /sw.js
 * again on its next visit. It gets this, which empties the caches and
 * unregisters — and only then does that visitor see the website.
 */
await writeFile(path.join(OUT, 'sw.js'), `// Deze site heeft geen service worker meer.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key)
    await self.registration.unregister()
    for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url)
  })())
})
`)

const urls = LANGS.flatMap(({ code }) => [
  ...['home', 'privacy', 'terms', 'parents', 'name', 'history', 'books', 'checkout']
    .map((page) => SITE_URL + PATHS[code][page]),
  ...REEKSEN.map((plek) => SITE_URL + reeksPad(code, plek.slug)),
])

await writeFile(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`)

await writeFile(path.join(OUT, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`)

/**
 * Hoe lang de bezoeker dingen mag houden.
 *
 * Er stond geen enkele regel over, en dan valt Netlify terug op
 * `max-age=0, must-revalidate` voor alles. Dat betekent: elke bladzijde die
 * iemand opnieuw opent, vraagt voor élke plaat opnieuw aan de server of hij
 * nog klopt. Het antwoord is meestal 304 en de plaat komt niet nog eens over
 * de lijn, maar de heenreis is er wel — en op een telefoon buiten met een
 * slecht netwerk is juist die heenreis het dure deel. De platen van de
 * sleutelreeks zijn 300 tot 400 kB per stuk.
 *
 * De termijnen hieronder zijn met opzet niet allemaal een jaar:
 *
 * - De letters veranderen nooit meer. Die mogen een jaar en `immutable`.
 *   Wordt er ooit een andere letter gebruikt, dan hoort die een andere
 *   bestandsnaam te krijgen — anders blijft een jaar lang de oude staan.
 * - De platen van de boeken veranderen wél: `npm run winkel` maakt ze opnieuw
 *   zodra er redactioneel iets wijzigt. Vandaar een dag. Dat is nog steeds
 *   honderden keren beter dan elke keer opnieuw vragen, en een correctie is
 *   binnen een dag overal binnen.
 * - De films staan een week. Groot, en ze wijzigen bijna nooit.
 * - De stylesheet heet `/site.css` zonder vingerafdruk in de naam, dus die
 *   mag niet lang blijven hangen: een wijziging moet dezelfde dag aankomen.
 *   Een uur, en daarna opnieuw vragen.
 * - De bladzijden zelf staan er niet bij en houden dus het standaardgedrag:
 *   elke keer navragen. Dat hoort ook, want daar staan de prijzen in.
 */
/**
 * Adressen die mensen intikken, naar de bladzijde die er werkelijk is.
 *
 * Aanleiding: Search Console meldde op 7 oktober dat er bladzijden niet
 * geïndexeerd worden wegens "Not found (404)". De sitemap is nagemeten en
 * klopt — alle zesenzestig adressen bestaan — dus die 404's komen van buiten:
 * adressen die iemand of iets heeft geprobeerd en die wij nooit hebben gehad.
 *
 * Twee daarvan zijn geen gok maar een redelijke verwachting:
 *
 * `/nl/…` — de site draagt `/fr/`, `/de/`, `/es/`, `/it/` en `/en/` in het
 * pad, en dan is `/nl/` het patroon afmaken. Dat het Nederlands op de kale
 * domeinnaam staat weet alleen wie het al weet.
 *
 * `/boeken` — het gewone Nederlandse woord. De bladzijde heet `/leesboeken`
 * om hem te onderscheiden van de prentenboeken, en dat verschil bestaat in
 * het hoofd van de maker en niet in dat van de bezoeker. Let op: alleen het
 * kale pad, want `/boeken/<taal>/…` is de map met de omslagen.
 *
 * De rest zijn namen die iemand hoort en intikt: de reeksen heten Sba en De
 * sleutels, niet `/leesboeken/sba`.
 *
 * 301 en geen 302: dit zijn geen tijdelijke omleidingen maar een vaste
 * vertaling van wat mensen typen naar wat er staat. Met 301 stopt Google er
 * ook mee het oude adres te blijven proberen.
 *
 * Wat hier niet in staat is het weglaten van de schuine streep aan het eind
 * en `www.` ervoor: dat doet Cloudflare zelf al, en een eigen regel ernaast
 * zou daar alleen mee kunnen gaan botsen.
 */
const omleidingen = [
  ['/nl/*', '/:splat'],
  /*
   * Deze twee horen in deze volgorde, en de eerste is er om een gok uit te
   * sluiten.
   *
   * `/boeken/<taal>/sba.webp` zijn de omslagen op de verkooppagina. De regel
   * eronder moet alleen het kále pad `/boeken` vangen. Dat is vrijwel zeker
   * ook wat er gebeurt — een regel zonder sterretje matcht exact — maar
   * "vrijwel zeker" is te weinig als de prijs het verdwijnen van de omslagen
   * op de bladzijde is waar de boeken verkocht worden.
   *
   * Cloudflare past de eerste passende regel toe, en status 200 betekent
   * "dien dit gewoon op". Met deze regel ervoor kan het kwaad niet gebeuren,
   * en matcht `/boeken` toch exact, dan doet hij niets.
   */
  ['/boeken/*', '/boeken/:splat 200'],
  ['/boeken', PATHS.nl.books],
  ...REEKSEN.map((plek) => [`/${plek.slug}`, reeksPad('nl', plek.slug)]),
  ['/app', '/'],
  ['/download', '/'],
]

await writeFile(
  path.join(OUT, '_redirects'),
  `${omleidingen.map(([van, naar]) => (naar.endsWith(' 200') ? `${van} ${naar}` : `${van} ${naar} 301`)).join('\n')}\n`,
)

await writeFile(path.join(OUT, '_headers'), `/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/reeks/*
  Cache-Control: public, max-age=86400

/boeken/*
  Cache-Control: public, max-age=86400

/proefdeel/*
  Cache-Control: public, max-age=86400

/icons/*
  Cache-Control: public, max-age=86400

/shots/*
  Cache-Control: public, max-age=86400

/film/*
  Cache-Control: public, max-age=604800

/site.css
  Cache-Control: public, max-age=3600, must-revalidate
`)

if (missing.length) {
  console.error(`\nDit ontbreekt:\n  ${[...new Set(missing)].join('\n  ')}\n`)
  console.error('site-assets/ hoort in de repo te staan. Draai `npm run siteassets` en commit wat eruit komt.')
  process.exit(1)
}

console.log(`${pages} pagina's in ${LANGS.length} talen → ${path.relative(ROOT, OUT)}/`)
