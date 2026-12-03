import type { IncomingMessage, ServerResponse } from 'node:http'
import { randomUUID } from 'node:crypto'
import { CATEGORIEEN, categorieOpSlug } from '../src/domein/categorieen.ts'
import { vandaagIso } from '../src/domein/datum.ts'
import {
  effectieveStatus,
  magGepubliceerdWorden,
  publicatieblokkades,
  zichtbareVideos,
} from '../src/domein/poort.ts'
import { magOvergaan, volgendeStatussen } from '../src/domein/status.ts'
import type { Leeftijdsgroep, Melding, Meldingsoort, Status, Video } from '../src/domein/types.ts'
import { LEEFTIJDSGROEPEN } from '../src/domein/leeftijden.ts'
import { lees, wijzig, herstelDemodata } from './opslag.ts'

/**
 * De API draait als Vite-plugin, in hetzelfde proces als de ontwikkelserver.
 *
 * Daardoor is er één opdracht, één poort en geen proxy, en gebruikt de API
 * letterlijk dezelfde domeinmodules als de front-end. Dat laatste is het
 * belangrijkste: de publicatiepoort bestaat één keer, niet twee keer.
 */

const WACHTWOORD = process.env.VONK_REDACTIE_WACHTWOORD ?? 'demo-redactie'

/**
 * Sessies in het geheugen. Na een herstart moet je opnieuw aanmelden.
 * Voor productie horen hier echte accounts met rollen te staan.
 */
const sessies = new Set<string>()

type Antwoord = { status: number; body: unknown; cookie?: string }

function json(res: ServerResponse, status: number, body: unknown, cookie?: string): void {
  const tekst = JSON.stringify(body)
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  if (cookie) res.setHeader('Set-Cookie', cookie)
  res.end(tekst)
}

async function leesBody(req: IncomingMessage): Promise<unknown> {
  const delen: Buffer[] = []
  let omvang = 0
  for await (const deel of req) {
    const buffer = deel as Buffer
    omvang += buffer.length
    if (omvang > 256 * 1024) throw new Error('Bericht te groot')
    delen.push(buffer)
  }
  if (delen.length === 0) return {}
  return JSON.parse(Buffer.concat(delen).toString('utf8'))
}

function koekjes(req: IncomingMessage): Record<string, string> {
  const rauw = req.headers.cookie
  if (!rauw) return {}
  const uit: Record<string, string> = {}
  for (const deel of rauw.split(';')) {
    const index = deel.indexOf('=')
    if (index < 0) continue
    uit[deel.slice(0, index).trim()] = decodeURIComponent(deel.slice(index + 1).trim())
  }
  return uit
}

function isAangemeld(req: IncomingMessage): boolean {
  const token = koekjes(req)['vonk_redactie']
  return typeof token === 'string' && sessies.has(token)
}

function tekst(waarde: unknown, maximum = 2000): string {
  if (typeof waarde !== 'string') return ''
  return waarde.slice(0, maximum).trim()
}

/** Een video zoals de redactie hem ziet: met de reden waarom hij niet online kan. */
function voorRedactie(video: Video, vandaag: string) {
  return {
    ...video,
    blokkades: publicatieblokkades(video, vandaag),
    effectieveStatus: effectieveStatus(video, vandaag),
    volgendeStatussen: volgendeStatussen(video.status),
  }
}

export async function behandel(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  const url = new URL(req.url ?? '/', 'http://localhost')
  const pad = url.pathname
  if (!pad.startsWith('/api/')) return false

  const methode = req.method ?? 'GET'
  const vandaag = vandaagIso()

  try {
    const antwoord = await route(req, methode, pad, url, vandaag)
    if (!antwoord) {
      json(res, 404, { fout: 'Niet gevonden' })
      return true
    }
    json(res, antwoord.status, antwoord.body, antwoord.cookie)
  } catch (fout) {
    const bericht = fout instanceof Error ? fout.message : 'Onbekende fout'
    json(res, 400, { fout: bericht })
  }
  return true
}

async function route(
  req: IncomingMessage,
  methode: string,
  pad: string,
  url: URL,
  vandaag: string,
): Promise<Antwoord | null> {
  // ---------------- publiek ----------------

  if (pad === '/api/categorieen' && methode === 'GET') {
    return { status: 200, body: { categorieen: CATEGORIEEN } }
  }

  if (pad === '/api/videos' && methode === 'GET') {
    const catalogus = lees()
    const categorieSlug = url.searchParams.get('categorie')
    const leeftijd = url.searchParams.get('leeftijd')
    const uitgezet = (url.searchParams.get('uit') ?? '').split(',').filter(Boolean)

    const categorie = categorieSlug ? categorieOpSlug(categorieSlug) : undefined
    if (categorieSlug && !categorie) return { status: 404, body: { fout: 'Categorie bestaat niet' } }

    const leeftijdsgroep =
      leeftijd && (LEEFTIJDSGROEPEN as readonly string[]).includes(leeftijd)
        ? (leeftijd as Leeftijdsgroep)
        : undefined

    // De publieke lijst gaat altijd door de poort.
    const videos = zichtbareVideos(catalogus.videos, vandaag, {
      categorieId: categorie?.id,
      leeftijdsgroep,
      uitgezetteCategorieen: uitgezet,
    })
    return { status: 200, body: { videos: videos.map(publiekeVorm) } }
  }

  const videoSlug = pad.match(/^\/api\/videos\/([a-z0-9-]+)$/)
  if (videoSlug && methode === 'GET') {
    const catalogus = lees()
    // Let op: zoeken binnen de zichtbare video's, niet binnen alle video's.
    // Een niet-gepubliceerde video bestaat voor een bezoeker niet.
    const video = zichtbareVideos(catalogus.videos, vandaag).find((v) => v.slug === videoSlug[1])
    if (!video) return { status: 404, body: { fout: 'Video niet gevonden' } }
    return { status: 200, body: { video: publiekeVorm(video) } }
  }

  if (pad === '/api/meldingen' && methode === 'POST') {
    const body = (await leesBody(req)) as Record<string, unknown>
    const soort = tekst(body['soort'], 20) as Meldingsoort
    if (!['inhoud', 'rechten', 'techniek', 'anders'].includes(soort)) {
      return { status: 400, body: { fout: 'Kies waar de melding over gaat.' } }
    }
    const bericht = tekst(body['bericht'], 4000)
    if (bericht.length < 5) {
      return { status: 400, body: { fout: 'Schrijf kort op wat er aan de hand is.' } }
    }
    const email = tekst(body['email'], 200)
    const videoId = tekst(body['videoId'], 60) || null

    const melding: Melding = {
      id: randomUUID(),
      videoId,
      soort,
      bericht,
      ...(email ? { email } : {}),
      aangemaakt: new Date().toISOString(),
      status: 'nieuw',
    }
    wijzig((catalogus) => {
      catalogus.meldingen.unshift(melding)
    })
    return { status: 201, body: { ontvangen: true, id: melding.id } }
  }

  // ---------------- redactie: aanmelden ----------------

  if (pad === '/api/redactie/sessie' && methode === 'GET') {
    return { status: 200, body: { aangemeld: isAangemeld(req) } }
  }

  if (pad === '/api/redactie/aanmelden' && methode === 'POST') {
    const body = (await leesBody(req)) as Record<string, unknown>
    if (tekst(body['wachtwoord'], 200) !== WACHTWOORD) {
      return { status: 401, body: { fout: 'Wachtwoord klopt niet.' } }
    }
    const token = randomUUID()
    sessies.add(token)
    return {
      status: 200,
      body: { aangemeld: true },
      cookie: `vonk_redactie=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800`,
    }
  }

  if (pad === '/api/redactie/afmelden' && methode === 'POST') {
    const token = koekjes(req)['vonk_redactie']
    if (token) sessies.delete(token)
    return {
      status: 200,
      body: { aangemeld: false },
      cookie: 'vonk_redactie=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0',
    }
  }

  // ---------------- redactie: alles hierna achter de sessie ----------------

  if (pad.startsWith('/api/redactie/')) {
    if (!isAangemeld(req)) return { status: 401, body: { fout: 'Niet aangemeld.' } }
  }

  if (pad === '/api/redactie/videos' && methode === 'GET') {
    const catalogus = lees()
    return {
      status: 200,
      body: { videos: catalogus.videos.map((v) => voorRedactie(v, vandaag)) },
    }
  }

  if (pad === '/api/redactie/videos' && methode === 'POST') {
    const body = (await leesBody(req)) as Record<string, unknown>
    const titel = tekst(body['titel'], 200)
    if (titel.length < 3) return { status: 400, body: { fout: 'Geef de video een titel.' } }
    const categorieId = tekst(body['categorieId'], 40)
    if (!CATEGORIEEN.some((c) => c.id === categorieId)) {
      return { status: 400, body: { fout: 'Onbekende categorie.' } }
    }
    const leeftijdsgroep = tekst(body['leeftijdsgroep'], 10) as Leeftijdsgroep
    if (!(LEEFTIJDSGROEPEN as readonly string[]).includes(leeftijdsgroep)) {
      return { status: 400, body: { fout: 'Onbekende leeftijdsgroep.' } }
    }
    const duurSeconden = Number(body['duurSeconden'])
    if (!Number.isFinite(duurSeconden) || duurSeconden <= 0) {
      return { status: 400, body: { fout: 'Vul de duur in seconden in.' } }
    }

    const nieuw: Video = {
      id: randomUUID(),
      slug: maakSlug(titel),
      titel,
      beschrijving: tekst(body['beschrijving'], 2000),
      watJeLeert: [],
      duurSeconden: Math.round(duurSeconden),
      taal: 'nl',
      categorieId,
      leeftijdsgroep,
      bestand: tekst(body['bestand'], 400) || null,
      poster: null,
      ondertitels: [],
      maker: { naam: tekst(body['maker'], 200) || 'Onbekend' },
      rechten: {
        model: 'B-open',
        licentie: 'CC-BY-4.0',
        rechthebbende: tekst(body['maker'], 200) || 'Onbekend',
        herkomstUrl: tekst(body['herkomstUrl'], 500) || undefined,
        gebieden: ['NL'],
        talen: ['nl'],
        ingangsdatum: vandaag,
        einddatum: null,
        // Alles op onbekend: een nieuwe video kan dus nooit per ongeluk online.
        derden: { muziek: 'onbekend', beeld: 'onbekend', portret: 'onbekend', archief: 'onbekend' },
        commercieelToegestaan: false,
        bewerkenToegestaan: false,
        ondertitelenToegestaan: false,
        vrijwaring: false,
      },
      beoordeling: null,
      reflectievragen: [],
      offlineSuggestie: '',
      status: 'concept',
      logboek: [
        {
          wanneer: new Date().toISOString(),
          wie: 'redactie',
          van: 'concept',
          naar: 'concept',
          reden: 'Voorgesteld.',
        },
      ],
      demo: false,
    }
    wijzig((catalogus) => {
      catalogus.videos.push(nieuw)
    })
    return { status: 201, body: { video: voorRedactie(nieuw, vandaag) } }
  }

  const redactieVideo = pad.match(/^\/api\/redactie\/videos\/([^/]+)$/)
  if (redactieVideo && methode === 'GET') {
    const video = lees().videos.find((v) => v.id === redactieVideo[1])
    if (!video) return { status: 404, body: { fout: 'Video niet gevonden' } }
    return { status: 200, body: { video: voorRedactie(video, vandaag) } }
  }

  const rechtenPad = pad.match(/^\/api\/redactie\/videos\/([^/]+)\/rechten$/)
  if (rechtenPad && methode === 'PATCH') {
    const body = (await leesBody(req)) as Record<string, unknown>
    return wijzig((catalogus) => {
      const video = catalogus.videos.find((v) => v.id === rechtenPad[1])
      if (!video) return { status: 404, body: { fout: 'Video niet gevonden' } } as Antwoord
      video.rechten = { ...video.rechten, ...(body as object) } as Video['rechten']
      return { status: 200, body: { video: voorRedactie(video, vandaag) } } as Antwoord
    })
  }

  const beoordelingPad = pad.match(/^\/api\/redactie\/videos\/([^/]+)\/beoordeling$/)
  if (beoordelingPad && methode === 'PATCH') {
    const body = (await leesBody(req)) as Record<string, unknown>
    return wijzig((catalogus) => {
      const video = catalogus.videos.find((v) => v.id === beoordelingPad[1])
      if (!video) return { status: 404, body: { fout: 'Video niet gevonden' } } as Antwoord
      const basis = video.beoordeling ?? {
        beoordelaar: '',
        datum: vandaag,
        herbeoordelenOp: '',
        educatieveWaarde: 3,
        betrouwbaarheid: 3,
        leeftijdPassend: false,
        taalHelder: false,
        duurPassend: false,
        gevoeligheden: [],
        commercieleBeinvloeding: 'geen',
        inclusiviteitOpmerking: '',
        toegankelijkheidOpmerking: '',
        opmerkingen: '',
      }
      video.beoordeling = { ...basis, ...(body as object) } as Video['beoordeling']
      return { status: 200, body: { video: voorRedactie(video, vandaag) } } as Antwoord
    })
  }

  const statusPad = pad.match(/^\/api\/redactie\/videos\/([^/]+)\/status$/)
  if (statusPad && methode === 'POST') {
    const body = (await leesBody(req)) as Record<string, unknown>
    const naar = tekst(body['naar'], 40) as Status
    const reden = tekst(body['reden'], 500)
    const wie = tekst(body['wie'], 100) || 'redactie'

    return wijzig((catalogus) => {
      const video = catalogus.videos.find((v) => v.id === statusPad[1])
      if (!video) return { status: 404, body: { fout: 'Video niet gevonden' } } as Antwoord

      if (!magOvergaan(video.status, naar)) {
        return {
          status: 409,
          body: {
            fout: `Van "${video.status}" kan niet naar "${naar}".`,
            toegestaan: volgendeStatussen(video.status),
          },
        } as Antwoord
      }

      // Dit is de serverkant van de poort. De interface verbergt de knop al,
      // maar de server moet er niet op vertrouwen dat de interface dat doet.
      if (naar === 'gepubliceerd' && !magGepubliceerdWorden(video, vandaag)) {
        return {
          status: 409,
          body: {
            fout: 'Deze video mag nog niet gepubliceerd worden.',
            blokkades: publicatieblokkades(video, vandaag),
          },
        } as Antwoord
      }

      video.logboek.push({
        wanneer: new Date().toISOString(),
        wie,
        van: video.status,
        naar,
        reden: reden || '(geen reden opgegeven)',
      })
      video.status = naar
      return { status: 200, body: { video: voorRedactie(video, vandaag) } } as Antwoord
    })
  }

  if (pad === '/api/redactie/meldingen' && methode === 'GET') {
    return { status: 200, body: { meldingen: lees().meldingen } }
  }

  const meldingPad = pad.match(/^\/api\/redactie\/meldingen\/([^/]+)$/)
  if (meldingPad && methode === 'PATCH') {
    const body = (await leesBody(req)) as Record<string, unknown>
    const status = tekst(body['status'], 30)
    if (!['nieuw', 'in_behandeling', 'afgehandeld'].includes(status)) {
      return { status: 400, body: { fout: 'Onbekende status.' } }
    }
    return wijzig((catalogus) => {
      const melding = catalogus.meldingen.find((m) => m.id === meldingPad[1])
      if (!melding) return { status: 404, body: { fout: 'Melding niet gevonden' } } as Antwoord
      melding.status = status as Melding['status']
      const behandeling = tekst(body['behandeling'], 2000)
      if (behandeling) melding.behandeling = behandeling
      return { status: 200, body: { melding } } as Antwoord
    })
  }

  if (pad === '/api/redactie/demodata' && methode === 'POST') {
    herstelDemodata()
    return { status: 200, body: { hersteld: true } }
  }

  return null
}

/**
 * Wat een bezoeker van een video te zien krijgt. Het logboek, de interne
 * opmerkingen van de redactie en de administratieve verwijzingen blijven
 * binnen: die zijn voor de redactie, niet voor de pagina.
 */
function publiekeVorm(video: Video) {
  return {
    id: video.id,
    slug: video.slug,
    titel: video.titel,
    beschrijving: video.beschrijving,
    watJeLeert: video.watJeLeert,
    duurSeconden: video.duurSeconden,
    taal: video.taal,
    categorieId: video.categorieId,
    leeftijdsgroep: video.leeftijdsgroep,
    bestand: video.bestand,
    poster: video.poster,
    ondertitels: video.ondertitels,
    maker: video.maker,
    reflectievragen: video.reflectievragen,
    offlineSuggestie: video.offlineSuggestie,
    demo: video.demo,
    // Alleen wat een bezoeker hoort te zien over de herkomst.
    herkomst: {
      licentie: video.rechten.licentie,
      licentieUrl: video.rechten.licentieUrl,
      naamsvermelding: video.rechten.naamsvermelding,
      herkomstUrl: video.rechten.herkomstUrl,
      rechthebbende: video.rechten.rechthebbende,
    },
    gevoeligheden: video.beoordeling?.gevoeligheden ?? [],
  }
}

function maakSlug(titel: string): string {
  return titel
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export const _voorTests = { maakSlug, publiekeVorm }
