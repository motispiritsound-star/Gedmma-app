import { describe, expect, it } from 'vitest'
import {
  effectieveStatus,
  isZichtbaar,
  magGepubliceerdWorden,
  publicatieblokkades,
  zichtbareVideos,
} from './poort.ts'
import { PROEFDAG, proefvideo } from './proefvideo.ts'

/** Hulpje: de codes van de blokkades, zodat tests kort blijven. */
function codes(video: Parameters<typeof publicatieblokkades>[0], dag = PROEFDAG) {
  return publicatieblokkades(video, dag).map((b) => b.code)
}

describe('de poort laat een volledig in orde zijnde video door', () => {
  it('geeft geen enkele blokkade', () => {
    expect(publicatieblokkades(proefvideo(), PROEFDAG)).toEqual([])
    expect(magGepubliceerdWorden(proefvideo(), PROEFDAG)).toBe(true)
    expect(isZichtbaar(proefvideo(), PROEFDAG)).toBe(true)
  })
})

describe('menselijke beoordeling is verplicht', () => {
  it('blokkeert een video zonder beoordeling', () => {
    const video = proefvideo((v) => {
      v.beoordeling = null
    })
    expect(codes(video)).toContain('geen_beoordeling')
    expect(isZichtbaar(video, PROEFDAG)).toBe(false)
  })

  it('blokkeert als de naam van de beoordelaar ontbreekt', () => {
    const video = proefvideo((v) => {
      v.beoordeling!.beoordelaar = '   '
    })
    expect(codes(video)).toContain('geen_beoordelaar')
  })

  it('blokkeert als de beoordelingsdatum ontbreekt', () => {
    const video = proefvideo((v) => {
      v.beoordeling!.datum = ''
    })
    expect(codes(video)).toContain('geen_beoordelaar')
  })

  it('blokkeert als de beoordeling zegt dat de leeftijd niet past', () => {
    const video = proefvideo((v) => {
      v.beoordeling!.leeftijdPassend = false
    })
    expect(codes(video)).toContain('leeftijd_niet_passend')
  })

  it('blokkeert als de herbeoordelingsdatum voorbij is', () => {
    const video = proefvideo((v) => {
      v.beoordeling!.herbeoordelenOp = '2026-05-31'
    })
    expect(codes(video)).toContain('herbeoordeling_verlopen')
  })

  it('laat door op de herbeoordelingsdatum zelf', () => {
    const video = proefvideo((v) => {
      v.beoordeling!.herbeoordelenOp = PROEFDAG
    })
    expect(codes(video)).not.toContain('herbeoordeling_verlopen')
  })
})

describe('rechten moeten vandaag geldig zijn', () => {
  it('blokkeert voor de ingangsdatum', () => {
    const video = proefvideo((v) => {
      v.rechten.ingangsdatum = '2026-07-01'
    })
    expect(codes(video)).toContain('rechten_nog_niet_ingegaan')
  })

  it('laat door op de ingangsdatum zelf', () => {
    const video = proefvideo((v) => {
      v.rechten.ingangsdatum = PROEFDAG
    })
    expect(codes(video)).toEqual([])
  })

  it('laat door op de einddatum zelf', () => {
    const video = proefvideo((v) => {
      v.rechten.einddatum = PROEFDAG
    })
    expect(codes(video)).toEqual([])
  })

  it('blokkeert de dag na de einddatum, zonder dat er een taak hoeft te draaien', () => {
    const video = proefvideo((v) => {
      v.rechten.einddatum = '2026-05-31'
    })
    expect(codes(video)).toContain('rechten_verlopen')
    expect(isZichtbaar(video, PROEFDAG)).toBe(false)
  })

  it('noemt verlopen rechten ook in de effectieve status', () => {
    const video = proefvideo((v) => {
      v.rechten.einddatum = '2026-05-31'
    })
    expect(effectieveStatus(video, PROEFDAG)).toBe('rechten_verlopen')
  })
})

describe('materiaal van derden: bij twijfel gaat er niets online', () => {
  const soorten = ['muziek', 'beeld', 'portret', 'archief'] as const

  for (const soort of soorten) {
    it(`blokkeert als ${soort} op onbekend staat`, () => {
      const video = proefvideo((v) => {
        v.rechten.derden[soort] = 'onbekend'
      })
      expect(codes(video)).toContain('derden_onbekend')
    })

    it(`blokkeert als ${soort} niet is vrijgegeven`, () => {
      const video = proefvideo((v) => {
        v.rechten.derden[soort] = 'niet_vrijgegeven'
      })
      expect(codes(video)).toContain('derden_niet_vrijgegeven')
    })
  }

  it('laat door als alles vrijgegeven of niet aanwezig is', () => {
    const video = proefvideo((v) => {
      v.rechten.derden = {
        muziek: 'vrijgegeven',
        beeld: 'vrijgegeven',
        portret: 'niet_aanwezig',
        archief: 'vrijgegeven',
      }
    })
    expect(codes(video)).toEqual([])
  })
})

describe('licentie en commercieel gebruik', () => {
  it('blokkeert een NC-licentie die via losse invoer binnenkomt', () => {
    const video = proefvideo((v) => {
      // Zoals het uit een import of handmatige invoer kan komen.
      v.rechten.licentie = 'CC-BY-NC-4.0' as never
    })
    expect(codes(video)).toContain('licentie_niet_toegestaan')
  })

  it('blokkeert als commercieel gebruik niet is toegestaan', () => {
    const video = proefvideo((v) => {
      v.rechten.commercieelToegestaan = false
    })
    expect(codes(video)).toContain('commercieel_niet_toegestaan')
  })

  it('eist naamsvermelding bij CC BY', () => {
    const video = proefvideo((v) => {
      v.rechten.naamsvermelding = ''
    })
    expect(codes(video)).toContain('naamsvermelding_ontbreekt')
  })

  it('eist naamsvermelding bij CC BY-SA', () => {
    const video = proefvideo((v) => {
      v.rechten.licentie = 'CC-BY-SA-4.0'
      v.rechten.naamsvermelding = undefined
    })
    expect(codes(video)).toContain('naamsvermelding_ontbreekt')
  })

  it('eist geen naamsvermelding bij CC0', () => {
    const video = proefvideo((v) => {
      v.rechten.licentie = 'CC0-1.0'
      v.rechten.naamsvermelding = undefined
    })
    expect(codes(video)).toEqual([])
  })
})

describe('eigen ondertiteling', () => {
  it('blokkeert eigen ondertiteling als ondertitelen niet mag', () => {
    const video = proefvideo((v) => {
      v.rechten.ondertitelenToegestaan = false
      v.ondertitels = [{ taal: 'nl', soort: 'eigen', licentie: 'CC-BY-4.0' }]
    })
    expect(codes(video)).toContain('ondertitelen_niet_toegestaan')
  })

  it('eist GelijkDelen op eigen ondertiteling bij een GelijkDelen-video', () => {
    const video = proefvideo((v) => {
      v.rechten.licentie = 'CC-BY-SA-4.0'
      v.ondertitels = [{ taal: 'nl', soort: 'eigen', licentie: 'CC-BY-4.0' }]
    })
    expect(codes(video)).toContain('ondertitel_zonder_gelijkdelen')
  })

  it('laat eigen ondertiteling mét GelijkDelen door', () => {
    const video = proefvideo((v) => {
      v.rechten.licentie = 'CC-BY-SA-4.0'
      v.ondertitels = [{ taal: 'nl', soort: 'eigen', licentie: 'CC-BY-SA-4.0' }]
    })
    expect(codes(video)).toEqual([])
  })

  it('stelt geen eisen aan ondertiteling die met het materiaal meekwam', () => {
    const video = proefvideo((v) => {
      v.rechten.licentie = 'CC-BY-SA-4.0'
      v.ondertitels = [{ taal: 'nl', soort: 'origineel' }]
    })
    expect(codes(video)).toEqual([])
  })
})

describe('de redactionele ondergrens voor de duur', () => {
  it('blokkeert een video van 7 minuten voor 9-12', () => {
    const video = proefvideo((v) => {
      v.duurSeconden = 7 * 60
    })
    expect(codes(video)).toContain('duur_te_kort')
  })

  it('laat precies 8 minuten door voor 9-12', () => {
    const video = proefvideo((v) => {
      v.duurSeconden = 8 * 60
    })
    expect(codes(video)).toEqual([])
  })

  it('laat 6 minuten door voor 6-8 maar niet voor 13-15', () => {
    const jong = proefvideo((v) => {
      v.leeftijdsgroep = '6-8'
      v.duurSeconden = 6 * 60
    })
    const ouder = proefvideo((v) => {
      v.leeftijdsgroep = '13-15'
      v.duurSeconden = 6 * 60
    })
    expect(codes(jong)).not.toContain('duur_te_kort')
    expect(codes(ouder)).toContain('duur_te_kort')
  })
})

describe('er moet iets te kijken zijn', () => {
  it('blokkeert zonder videobestand', () => {
    const video = proefvideo((v) => {
      v.bestand = null
    })
    expect(codes(video)).toContain('geen_bestand')
  })
})

describe('zichtbaarheid hangt aan de status én aan de poort', () => {
  const nietZichtbaar = [
    'concept',
    'rechtencontrole',
    'inhoudelijke_beoordeling',
    'goedgekeurd',
    'tijdelijk_verborgen',
    'rechten_verlopen',
    'afgewezen',
  ] as const

  for (const status of nietZichtbaar) {
    it(`toont niets in status ${status}, ook als alles verder in orde is`, () => {
      const video = proefvideo((v) => {
        v.status = status
      })
      expect(isZichtbaar(video, PROEFDAG)).toBe(false)
      // Dit is de kern: wél publiceerbaar, maar niet zichtbaar zolang de
      // status niet op gepubliceerd staat.
      expect(magGepubliceerdWorden(video, PROEFDAG)).toBe(true)
    })
  }

  it('geeft een goedgekeurde video niet mee aan de publieke lijst', () => {
    const videos = [
      proefvideo((v) => {
        v.id = 'a'
      }),
      proefvideo((v) => {
        v.id = 'b'
        v.status = 'goedgekeurd'
      }),
      proefvideo((v) => {
        v.id = 'c'
        v.status = 'tijdelijk_verborgen'
      }),
    ]
    expect(zichtbareVideos(videos, PROEFDAG).map((v) => v.id)).toEqual(['a'])
  })

  it('filtert op categorie, leeftijd en uitgezette categorieën', () => {
    const videos = [
      proefvideo((v) => {
        v.id = 'natuur-9'
      }),
      proefvideo((v) => {
        v.id = 'wetenschap-9'
        v.categorieId = 'wetenschap'
      }),
      proefvideo((v) => {
        v.id = 'natuur-13'
        v.leeftijdsgroep = '13-15'
      }),
    ]
    expect(zichtbareVideos(videos, PROEFDAG, { categorieId: 'natuur' }).map((v) => v.id)).toEqual([
      'natuur-9',
      'natuur-13',
    ])
    expect(zichtbareVideos(videos, PROEFDAG, { leeftijdsgroep: '9-12' }).map((v) => v.id)).toEqual([
      'natuur-9',
      'wetenschap-9',
    ])
    expect(
      zichtbareVideos(videos, PROEFDAG, { uitgezetteCategorieen: ['natuur'] }).map((v) => v.id),
    ).toEqual(['wetenschap-9'])
  })
})

describe('meerdere problemen worden allemaal gemeld', () => {
  it('somt elke blokkade apart op, zodat een redacteur alles in één keer ziet', () => {
    const video = proefvideo((v) => {
      v.beoordeling = null
      v.rechten.derden.muziek = 'onbekend'
      v.duurSeconden = 60
      v.bestand = null
    })
    const gevonden = codes(video)
    expect(gevonden).toContain('geen_beoordeling')
    expect(gevonden).toContain('derden_onbekend')
    expect(gevonden).toContain('duur_te_kort')
    expect(gevonden).toContain('geen_bestand')
    expect(gevonden.length).toBe(4)
  })
})
