import { useCallback, useEffect, useState } from 'react'
import type { Leeftijdsgroep, Ouderinstelling } from '../domein/types.ts'

/**
 * Ouderinstellingen staan in de browser, niet op de server.
 *
 * Dat is de privacykeuze uit fase 1 in zijn eenvoudigste vorm: geen account,
 * geen persoonsgegevens, niets om te lekken. De prijs is dat de instelling
 * niet meeverhuist naar een andere telefoon, en dat is in deze fase de
 * goedkoopste prijs die er te betalen valt.
 */

const SLEUTEL = 'vonk.ouderinstelling.v1'

export const STANDAARD: Ouderinstelling = {
  leeftijdsgroep: '9-12',
  uitgezetteCategorieen: [],
  pauzeherinneringMinuten: null,
}

function lees(): Ouderinstelling {
  try {
    const rauw = localStorage.getItem(SLEUTEL)
    if (!rauw) return STANDAARD
    const waarde = JSON.parse(rauw) as Partial<Ouderinstelling>
    return {
      leeftijdsgroep: (waarde.leeftijdsgroep ?? STANDAARD.leeftijdsgroep) as Leeftijdsgroep,
      uitgezetteCategorieen: Array.isArray(waarde.uitgezetteCategorieen)
        ? waarde.uitgezetteCategorieen
        : [],
      pauzeherinneringMinuten:
        typeof waarde.pauzeherinneringMinuten === 'number' ? waarde.pauzeherinneringMinuten : null,
    }
  } catch {
    // Privémodus of geblokkeerde opslag: dan werkt de site met de standaard.
    return STANDAARD
  }
}

export function useOuderinstelling() {
  const [instelling, setInstelling] = useState<Ouderinstelling>(STANDAARD)
  const [geladen, setGeladen] = useState(false)

  useEffect(() => {
    setInstelling(lees())
    setGeladen(true)
  }, [])

  const bewaar = useCallback((nieuw: Ouderinstelling) => {
    setInstelling(nieuw)
    try {
      localStorage.setItem(SLEUTEL, JSON.stringify(nieuw))
    } catch {
      // Niet kunnen opslaan mag de site niet stukmaken.
    }
  }, [])

  return { instelling, bewaar, geladen }
}
