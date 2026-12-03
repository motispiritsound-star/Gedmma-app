import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Elk testbestand krijgt zijn eigen opslag, zodat de echte catalogus niet
// wordt aangeraakt. Geen /tmp met de hand: tmpdir() werkt ook op Windows.
const map = mkdtempSync(join(tmpdir(), 'vonk-test-'))
process.env.VONK_DATA = join(map, 'catalogus.json')

const { vraag, meldAan } = await import('./proefserver.ts')
const { herstelDemodata } = await import('./opslag.ts')

afterAll(() => rmSync(map, { recursive: true, force: true }))
beforeEach(() => {
  herstelDemodata()
})

describe('de publieke API laat alleen zichtbare video’s zien', () => {
  it('geeft acht van de twaalf demovideo’s terug', async () => {
    const uitslag = await vraag('GET', '/api/videos')
    expect(uitslag.status).toBe(200)
    expect((uitslag.body['videos'] as unknown[]).length).toBe(8)
  })

  it('geeft een goedgekeurde maar niet-gepubliceerde video niet terug', async () => {
    const uitslag = await vraag('GET', '/api/videos/de-machine-die-geluid-zichtbaar-maakt')
    expect(uitslag.status).toBe(404)
  })

  it('geeft een video met verlopen rechten niet terug, ook al staat die op gepubliceerd', async () => {
    const uitslag = await vraag('GET', '/api/videos/de-scheepswerf-van-1650')
    expect(uitslag.status).toBe(404)
  })

  it('geeft een tijdelijk verborgen video niet terug', async () => {
    const uitslag = await vraag('GET', '/api/videos/waarom-iets-viraal-gaat')
    expect(uitslag.status).toBe(404)
  })

  it('geeft een video in rechtencontrole niet terug', async () => {
    const uitslag = await vraag('GET', '/api/videos/reclame-die-niet-op-reclame-lijkt')
    expect(uitslag.status).toBe(404)
  })

  it('laat interne velden niet in het publieke antwoord staan', async () => {
    const uitslag = await vraag('GET', '/api/videos/een-jaar-op-het-wad')
    const video = uitslag.body['video'] as Record<string, unknown>
    expect(video['titel']).toBe('Een jaar op het wad')
    // Logboek, beoordeling en de volledige rechten zijn voor de redactie.
    expect(video['logboek']).toBeUndefined()
    expect(video['beoordeling']).toBeUndefined()
    expect(video['rechten']).toBeUndefined()
    expect(video['status']).toBeUndefined()
    // De herkomst die een bezoeker hoort te zien, staat er wel.
    expect((video['herkomst'] as Record<string, unknown>)['licentie']).toBe('CC-BY-4.0')
  })

  it('filtert op categorie', async () => {
    const uitslag = await vraag('GET', '/api/videos?categorie=mediawijsheid-online')
    const videos = uitslag.body['videos'] as { titel: string }[]
    expect(videos.length).toBe(1)
    expect(videos[0]?.titel).toBe('Hoe een app beslist wat jij ziet')
  })

  it('geeft 404 bij een categorie die niet bestaat', async () => {
    const uitslag = await vraag('GET', '/api/videos?categorie=bestaat-niet')
    expect(uitslag.status).toBe(404)
  })
})

describe('de redactieomgeving zit achter een aanmelding', () => {
  const routes = [
    ['GET', '/api/redactie/videos'],
    ['GET', '/api/redactie/meldingen'],
    ['POST', '/api/redactie/videos'],
    ['POST', '/api/redactie/videos/v-wad/status'],
    ['PATCH', '/api/redactie/videos/v-wad/rechten'],
  ] as const

  for (const [methode, pad] of routes) {
    it(`weigert ${methode} ${pad} zonder sessie`, async () => {
      const uitslag = await vraag(methode, pad, { body: {} })
      expect(uitslag.status).toBe(401)
    })
  }

  it('weigert een verkeerd wachtwoord', async () => {
    const uitslag = await vraag('POST', '/api/redactie/aanmelden', {
      body: { wachtwoord: 'niet-goed' },
    })
    expect(uitslag.status).toBe(401)
    expect(uitslag.cookie).toBeNull()
  })

  it('geeft een httpOnly-cookie bij het juiste wachtwoord', async () => {
    const uitslag = await vraag('POST', '/api/redactie/aanmelden', {
      body: { wachtwoord: 'demo-redactie' },
    })
    expect(uitslag.status).toBe(200)
    expect(uitslag.cookie).toContain('HttpOnly')
    expect(uitslag.cookie).toContain('SameSite=Strict')
  })

  it('laat alle twaalf video’s zien, met blokkades erbij', async () => {
    const cookie = await meldAan()
    const uitslag = await vraag('GET', '/api/redactie/videos', { cookie })
    const videos = uitslag.body['videos'] as { blokkades: unknown[]; titel: string }[]
    expect(videos.length).toBe(12)
    const reclame = videos.find((v) => v.titel === 'Reclame die niet op reclame lijkt')
    expect(reclame?.blokkades.length).toBeGreaterThan(0)
  })
})

describe('de statusmachine wordt op de server afgedwongen', () => {
  it('weigert een overgang die niet in het schema staat', async () => {
    const cookie = await meldAan()
    const uitslag = await vraag('POST', '/api/redactie/videos/v-reclame/status', {
      cookie,
      body: { naar: 'gepubliceerd', reden: 'proberen' },
    })
    expect(uitslag.status).toBe(409)
    expect(uitslag.body['toegestaan']).toBeDefined()
  })

  it('weigert publiceren van een goedgekeurde video met blokkades', async () => {
    const cookie = await meldAan()
    // Eerst de herbeoordelingsdatum in het verleden zetten: dan is de video
    // wel goedgekeurd, maar mag hij niet online.
    await vraag('PATCH', '/api/redactie/videos/v-geluid/beoordeling', {
      cookie,
      body: { herbeoordelenOp: '2020-01-01' },
    })
    const uitslag = await vraag('POST', '/api/redactie/videos/v-geluid/status', {
      cookie,
      body: { naar: 'gepubliceerd', reden: 'toch proberen' },
    })
    expect(uitslag.status).toBe(409)
    const blokkades = uitslag.body['blokkades'] as { code: string }[]
    expect(blokkades.map((b) => b.code)).toContain('herbeoordeling_verlopen')
  })

  it('publiceert een goedgekeurde video zonder blokkades, en dan is hij zichtbaar', async () => {
    const cookie = await meldAan()
    const voor = await vraag('GET', '/api/videos')
    expect((voor.body['videos'] as unknown[]).length).toBe(8)

    const uitslag = await vraag('POST', '/api/redactie/videos/v-geluid/status', {
      cookie,
      body: { naar: 'gepubliceerd', reden: 'klaar', wie: 'Test' },
    })
    expect(uitslag.status).toBe(200)

    const na = await vraag('GET', '/api/videos')
    expect((na.body['videos'] as unknown[]).length).toBe(9)
    const pagina = await vraag('GET', '/api/videos/de-machine-die-geluid-zichtbaar-maakt')
    expect(pagina.status).toBe(200)
  })

  it('schrijft elke overgang in het logboek, met wie en waarom', async () => {
    const cookie = await meldAan()
    await vraag('POST', '/api/redactie/videos/v-wad/status', {
      cookie,
      body: { naar: 'tijdelijk_verborgen', reden: 'melding onderzoeken', wie: 'Redacteur B' },
    })
    const uitslag = await vraag('GET', '/api/redactie/videos/v-wad', { cookie })
    const video = uitslag.body['video'] as { logboek: { wie: string; reden: string; naar: string }[] }
    const laatste = video.logboek.at(-1)
    expect(laatste?.wie).toBe('Redacteur B')
    expect(laatste?.reden).toBe('melding onderzoeken')
    expect(laatste?.naar).toBe('tijdelijk_verborgen')
  })

  it('haalt een tijdelijk verborgen video direct van de publieke site', async () => {
    const cookie = await meldAan()
    await vraag('POST', '/api/redactie/videos/v-wad/status', {
      cookie,
      body: { naar: 'tijdelijk_verborgen', reden: 'melding' },
    })
    const uitslag = await vraag('GET', '/api/videos/een-jaar-op-het-wad')
    expect(uitslag.status).toBe(404)
  })
})

describe('een nieuwe video kan nooit per ongeluk online komen', () => {
  it('begint als concept met alles op onbekend', async () => {
    const cookie = await meldAan()
    const uitslag = await vraag('POST', '/api/redactie/videos', {
      cookie,
      body: {
        titel: 'Proef: hoe werkt een sluis?',
        maker: 'Testmaker',
        categorieId: 'wetenschap',
        leeftijdsgroep: '9-12',
        duurSeconden: 600,
      },
    })
    expect(uitslag.status).toBe(201)
    const video = uitslag.body['video'] as {
      status: string
      rechten: { derden: Record<string, string>; commercieelToegestaan: boolean }
      blokkades: { code: string }[]
      slug: string
    }
    expect(video.status).toBe('concept')
    expect(Object.values(video.rechten.derden)).toEqual([
      'onbekend',
      'onbekend',
      'onbekend',
      'onbekend',
    ])
    expect(video.rechten.commercieelToegestaan).toBe(false)
    const codes = video.blokkades.map((b) => b.code)
    expect(codes).toContain('derden_onbekend')
    expect(codes).toContain('geen_beoordeling')
    expect(codes).toContain('commercieel_niet_toegestaan')
    expect(video.slug).toBe('proef-hoe-werkt-een-sluis')
  })

  it('weigert een video zonder titel of met een onbekende categorie', async () => {
    const cookie = await meldAan()
    const zonderTitel = await vraag('POST', '/api/redactie/videos', {
      cookie,
      body: { titel: 'x', categorieId: 'natuur', leeftijdsgroep: '9-12', duurSeconden: 600 },
    })
    expect(zonderTitel.status).toBe(400)

    const verkeerdeCategorie = await vraag('POST', '/api/redactie/videos', {
      cookie,
      body: {
        titel: 'Een nette titel',
        categorieId: 'bestaat-niet',
        leeftijdsgroep: '9-12',
        duurSeconden: 600,
      },
    })
    expect(verkeerdeCategorie.status).toBe(400)
  })
})

describe('meldingen', () => {
  it('neemt een melding aan zonder e-mailadres', async () => {
    const uitslag = await vraag('POST', '/api/meldingen', {
      body: { soort: 'inhoud', bericht: 'Dit stukje vond mijn kind te eng.' },
    })
    expect(uitslag.status).toBe(201)

    const cookie = await meldAan()
    const lijst = await vraag('GET', '/api/redactie/meldingen', { cookie })
    const meldingen = lijst.body['meldingen'] as { bericht: string; email?: string }[]
    expect(meldingen.length).toBe(1)
    expect(meldingen[0]?.email).toBeUndefined()
  })

  it('weigert een melding zonder bericht of met een onbekende soort', async () => {
    expect((await vraag('POST', '/api/meldingen', { body: { soort: 'inhoud', bericht: 'ja' } })).status).toBe(400)
    expect(
      (await vraag('POST', '/api/meldingen', { body: { soort: 'iets', bericht: 'lang genoeg' } })).status,
    ).toBe(400)
  })

  it('koppelt een melding aan een video en kan die afhandelen', async () => {
    await vraag('POST', '/api/meldingen', {
      body: { soort: 'rechten', bericht: 'Dit is mijn materiaal.', videoId: 'v-wad' },
    })
    const cookie = await meldAan()
    const lijst = await vraag('GET', '/api/redactie/meldingen', { cookie })
    const melding = (lijst.body['meldingen'] as { id: string; videoId: string }[])[0]
    expect(melding?.videoId).toBe('v-wad')

    const uitslag = await vraag(`PATCH`, `/api/redactie/meldingen/${melding?.id}`, {
      cookie,
      body: { status: 'in_behandeling', behandeling: 'Contact opgenomen.' },
    })
    expect(uitslag.status).toBe(200)
    expect((uitslag.body['melding'] as { status: string }).status).toBe('in_behandeling')
  })
})

describe('onbekende routes', () => {
  it('geeft 404 op een API-pad dat niet bestaat', async () => {
    const uitslag = await vraag('GET', '/api/bestaat-niet')
    expect(uitslag.status).toBe(404)
  })
})
