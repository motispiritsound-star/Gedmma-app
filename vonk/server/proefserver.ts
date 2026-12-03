import { Readable } from 'node:stream'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { behandel } from './api.ts'

/**
 * Een nagemaakte aanvraag, zodat de API getest kan worden zonder dat er een
 * server hoeft te draaien. Daardoor draait `npm test` overal, ook in een
 * omgeving zonder vrije poort.
 */
export type Uitslag = {
  status: number
  body: Record<string, unknown>
  cookie: string | null
}

export async function vraag(
  methode: string,
  pad: string,
  opties: { body?: unknown; cookie?: string } = {},
): Promise<Uitslag> {
  const inhoud = opties.body === undefined ? null : JSON.stringify(opties.body)
  const req = Readable.from(inhoud === null ? [] : [Buffer.from(inhoud)]) as unknown as IncomingMessage
  req.url = pad
  req.method = methode
  req.headers = {
    'content-type': 'application/json',
    ...(opties.cookie ? { cookie: opties.cookie } : {}),
  }

  const koppen = new Map<string, string>()
  let status = 200
  let tekst = ''
  let klaar: () => void
  const wacht = new Promise<void>((los) => {
    klaar = los
  })

  const res = {
    get statusCode() {
      return status
    },
    set statusCode(waarde: number) {
      status = waarde
    },
    setHeader(naam: string, waarde: string) {
      koppen.set(naam.toLowerCase(), waarde)
    },
    end(body?: string) {
      tekst = body ?? ''
      klaar()
    },
  } as unknown as ServerResponse

  const behandeld = await behandel(req, res)
  if (!behandeld) return { status: 404, body: { fout: 'Geen API-route' }, cookie: null }
  await wacht

  return {
    status,
    body: tekst ? (JSON.parse(tekst) as Record<string, unknown>) : {},
    cookie: koppen.get('set-cookie') ?? null,
  }
}

/** De sessiecookie uit een aanmelding halen, zodat tests verder kunnen. */
export async function meldAan(wachtwoord = 'demo-redactie'): Promise<string> {
  const uitslag = await vraag('POST', '/api/redactie/aanmelden', { body: { wachtwoord } })
  if (!uitslag.cookie) throw new Error(`Aanmelden mislukte: ${JSON.stringify(uitslag.body)}`)
  return uitslag.cookie.split(';')[0] ?? ''
}
