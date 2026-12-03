import { Link } from 'react-router-dom'
import type { PubliekeVideo } from '../domein/publiek.ts'
import { categorieOpId } from '../domein/categorieen.ts'
import { duurInWoorden, duurKort } from '../domein/leeftijden.ts'
import { LEEFTIJD_LABELS } from '../domein/leeftijden.ts'

/**
 * Eén video in een overzicht. Wat er op staat is bewust beperkt: titel, duur,
 * leeftijd, categorie en één regel over wat je leert. Geen aantal keer
 * bekeken, geen duimpjes, geen 'populair' — dat zijn allemaal signalen die
 * voor je kiezen.
 */
export function Videokaart({ video }: { video: PubliekeVideo }) {
  const categorie = categorieOpId(video.categorieId)
  return (
    <li className="rand-zichtbaar h-full rounded-[var(--radius-zacht)] border border-rand bg-white">
      <Link
        to={`/video/${video.slug}`}
        className="flex h-full flex-col gap-3 rounded-[var(--radius-zacht)] p-5 hover:bg-grond-2"
      >
        <div className="flex flex-wrap items-center gap-2 text-sm text-zacht">
          <span className="font-semibold text-rust">{categorie?.naam ?? video.categorieId}</span>
          <span aria-hidden="true">·</span>
          <span>
            <span aria-hidden="true">{duurKort(video.duurSeconden)}</span>
            <span className="sr-only">{duurInWoorden(video.duurSeconden)}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{LEEFTIJD_LABELS[video.leeftijdsgroep]}</span>
        </div>

        <h3 className="text-xl font-bold leading-snug text-diep">{video.titel}</h3>

        {video.watJeLeert[0] ? (
          <p className="text-base leading-relaxed text-inkt">{video.watJeLeert[0]}</p>
        ) : null}

        <p className="mt-auto pt-2 text-sm text-zacht">{video.maker.naam}</p>
      </Link>
    </li>
  )
}
