import type { Melding, Meldingsoort } from '../domein/types.ts'
import type { PubliekeVideo, RedactieVideo } from '../domein/publiek.ts'

export class ApiFout extends Error {
  constructor(
    bericht: string,
    readonly status: number,
    readonly extra?: unknown,
  ) {
    super(bericht)
    this.name = 'ApiFout'
  }
}

async function vraag<T>(pad: string, opties: RequestInit = {}): Promise<T> {
  const antwoord = await fetch(pad, {
    ...opties,
    headers: { 'Content-Type': 'application/json', ...(opties.headers ?? {}) },
  })
  const body: unknown = await antwoord.json().catch(() => ({}))
  if (!antwoord.ok) {
    const melding =
      typeof body === 'object' && body !== null && 'fout' in body && typeof body.fout === 'string'
        ? body.fout
        : `Er ging iets mis (${antwoord.status}).`
    throw new ApiFout(melding, antwoord.status, body)
  }
  return body as T
}

export const api = {
  videos(filter: { categorie?: string; leeftijd?: string; uit?: readonly string[] } = {}) {
    const zoek = new URLSearchParams()
    if (filter.categorie) zoek.set('categorie', filter.categorie)
    if (filter.leeftijd) zoek.set('leeftijd', filter.leeftijd)
    if (filter.uit && filter.uit.length > 0) zoek.set('uit', filter.uit.join(','))
    const vraagtekst = zoek.toString()
    return vraag<{ videos: PubliekeVideo[] }>(`/api/videos${vraagtekst ? `?${vraagtekst}` : ''}`)
  },

  video(slug: string) {
    return vraag<{ video: PubliekeVideo }>(`/api/videos/${encodeURIComponent(slug)}`)
  },

  melding(invoer: { soort: Meldingsoort; bericht: string; email?: string; videoId?: string | null }) {
    return vraag<{ ontvangen: boolean; id: string }>('/api/meldingen', {
      method: 'POST',
      body: JSON.stringify(invoer),
    })
  },

  redactie: {
    sessie() {
      return vraag<{ aangemeld: boolean }>('/api/redactie/sessie')
    },
    aanmelden(wachtwoord: string) {
      return vraag<{ aangemeld: boolean }>('/api/redactie/aanmelden', {
        method: 'POST',
        body: JSON.stringify({ wachtwoord }),
      })
    },
    afmelden() {
      return vraag<{ aangemeld: boolean }>('/api/redactie/afmelden', { method: 'POST' })
    },
    videos() {
      return vraag<{ videos: RedactieVideo[] }>('/api/redactie/videos')
    },
    video(id: string) {
      return vraag<{ video: RedactieVideo }>(`/api/redactie/videos/${encodeURIComponent(id)}`)
    },
    nieuweVideo(invoer: {
      titel: string
      categorieId: string
      leeftijdsgroep: string
      duurSeconden: number
      maker: string
      beschrijving?: string
      bestand?: string
      herkomstUrl?: string
    }) {
      return vraag<{ video: RedactieVideo }>('/api/redactie/videos', {
        method: 'POST',
        body: JSON.stringify(invoer),
      })
    },
    rechten(id: string, wijziging: Record<string, unknown>) {
      return vraag<{ video: RedactieVideo }>(`/api/redactie/videos/${encodeURIComponent(id)}/rechten`, {
        method: 'PATCH',
        body: JSON.stringify(wijziging),
      })
    },
    beoordeling(id: string, wijziging: Record<string, unknown>) {
      return vraag<{ video: RedactieVideo }>(
        `/api/redactie/videos/${encodeURIComponent(id)}/beoordeling`,
        { method: 'PATCH', body: JSON.stringify(wijziging) },
      )
    },
    status(id: string, naar: string, reden: string, wie?: string) {
      return vraag<{ video: RedactieVideo }>(`/api/redactie/videos/${encodeURIComponent(id)}/status`, {
        method: 'POST',
        body: JSON.stringify({ naar, reden, wie }),
      })
    },
    meldingen() {
      return vraag<{ meldingen: Melding[] }>('/api/redactie/meldingen')
    },
    melding(id: string, wijziging: { status: string; behandeling?: string }) {
      return vraag<{ melding: Melding }>(`/api/redactie/meldingen/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(wijziging),
      })
    },
    herstelDemodata() {
      return vraag<{ hersteld: boolean }>('/api/redactie/demodata', { method: 'POST' })
    },
  },
}
