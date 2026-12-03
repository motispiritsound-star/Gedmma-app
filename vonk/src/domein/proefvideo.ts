import type { Video } from './types.ts'

/**
 * Een video die alle poortregels haalt. Tests breken er precies één ding aan
 * en controleren dat juist die blokkade verschijnt. Zo toont elke test één
 * regel aan, in plaats van dat een test slaagt om de verkeerde reden.
 */
export function proefvideo(aanpassing: (video: Video) => void = () => {}): Video {
  const video: Video = {
    id: 'proef-1',
    slug: 'proefvideo',
    titel: 'Proefvideo',
    beschrijving: 'Een video om de poort te testen.',
    watJeLeert: ['Dat de poort werkt.'],
    duurSeconden: 10 * 60,
    taal: 'nl',
    categorieId: 'natuur',
    leeftijdsgroep: '9-12',
    bestand: '/demo/proef.mp4',
    poster: null,
    ondertitels: [],
    maker: { naam: 'Testmaker' },
    rechten: {
      model: 'B-open',
      licentie: 'CC-BY-4.0',
      rechthebbende: 'Testmaker',
      naamsvermelding: '"Proefvideo" van Testmaker, onder CC BY 4.0.',
      gebieden: ['wereldwijd'],
      talen: ['nl'],
      ingangsdatum: '2026-01-01',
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
      vrijwaring: true,
    },
    beoordeling: {
      beoordelaar: 'Redacteur A',
      datum: '2026-02-01',
      herbeoordelenOp: '2027-02-01',
      educatieveWaarde: 4,
      betrouwbaarheid: 4,
      leeftijdPassend: true,
      taalHelder: true,
      duurPassend: true,
      gevoeligheden: [],
      commercieleBeinvloeding: 'geen',
      inclusiviteitOpmerking: '',
      toegankelijkheidOpmerking: '',
      opmerkingen: '',
    },
    reflectievragen: ['Wat wist je nog niet?'],
    offlineSuggestie: 'Ga zelf kijken buiten.',
    status: 'gepubliceerd',
    logboek: [],
    demo: true,
  }
  aanpassing(video)
  return video
}

/** De dag waarop de proefvideo hierboven geldig is. */
export const PROEFDAG = '2026-06-01'
