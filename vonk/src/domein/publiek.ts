import type { Leeftijdsgroep, Licentie, Ondertitel, Video } from './types.ts'
import type { Blokkade } from './poort.ts'

/**
 * Wat een bezoeker van een video te zien krijgt. Het logboek, de interne
 * opmerkingen en de administratieve verwijzingen zitten hier niet in: die
 * zijn voor de redactie.
 */
export type PubliekeVideo = {
  id: string
  slug: string
  titel: string
  beschrijving: string
  watJeLeert: string[]
  duurSeconden: number
  taal: string
  categorieId: string
  leeftijdsgroep: Leeftijdsgroep
  bestand: string | null
  poster: string | null
  ondertitels: Ondertitel[]
  maker: { naam: string; url?: string }
  reflectievragen: string[]
  offlineSuggestie: string
  demo: boolean
  herkomst: {
    licentie: Licentie
    licentieUrl?: string
    naamsvermelding?: string
    herkomstUrl?: string
    rechthebbende: string
  }
  gevoeligheden: string[]
}

/** Een video zoals de redactie hem ziet, met de reden waarom hij niet online kan. */
export type RedactieVideo = Video & {
  blokkades: Blokkade[]
  effectieveStatus: Video['status']
  volgendeStatussen: Video['status'][]
}
