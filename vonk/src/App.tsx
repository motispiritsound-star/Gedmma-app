import { useEffect, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { api } from './ui/api.ts'
import { Koppeling, Laden } from './ui/kit.tsx'
import { Schil } from './ui/Schil.tsx'
import { Categorie } from './paginas/Categorie.tsx'
import { Home } from './paginas/Home.tsx'
import { Mediawijs } from './paginas/Mediawijs.tsx'
import { Melden } from './paginas/Melden.tsx'
import { Missie } from './paginas/Missie.tsx'
import { Ouders } from './paginas/Ouders.tsx'
import { RedactieAanmelden } from './paginas/RedactieAanmelden.tsx'
import { RedactieMeldingen } from './paginas/RedactieMeldingen.tsx'
import { RedactieOverzicht } from './paginas/RedactieOverzicht.tsx'
import { RedactieVideoPagina } from './paginas/RedactieVideo.tsx'
import { Videopagina } from './paginas/Videopagina.tsx'

export default function App() {
  return (
    <Schil>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/categorie/:slug" element={<Categorie />} />
        <Route path="/video/:slug" element={<Videopagina />} />
        <Route path="/missie" element={<Missie />} />
        <Route path="/mediawijs" element={<Mediawijs />} />
        <Route path="/ouders" element={<Ouders />} />
        <Route path="/melden" element={<Melden />} />

        <Route
          path="/redactie"
          element={
            <AchterAanmelding>
              {(opAfgemeld) => <RedactieOverzicht opAfgemeld={opAfgemeld} />}
            </AchterAanmelding>
          }
        />
        <Route
          path="/redactie/video/:id"
          element={<AchterAanmelding>{() => <RedactieVideoPagina />}</AchterAanmelding>}
        />
        <Route
          path="/redactie/meldingen"
          element={<AchterAanmelding>{() => <RedactieMeldingen />}</AchterAanmelding>}
        />

        <Route path="*" element={<NietGevonden />} />
      </Routes>
    </Schil>
  )
}

/**
 * De redactie zit achter een aanmelding. De server controleert dat ook zelf:
 * elke /api/redactie/-route weigert zonder sessie. Dit scherm is er voor de
 * gebruiker, niet als beveiliging.
 */
function AchterAanmelding({
  children,
}: {
  children: (opAfgemeld: () => void) => React.ReactNode
}) {
  const [aangemeld, setAangemeld] = useState<boolean | null>(null)

  useEffect(() => {
    api.redactie
      .sessie()
      .then((antwoord) => setAangemeld(antwoord.aangemeld))
      .catch(() => setAangemeld(false))
  }, [])

  if (aangemeld === null) return <Laden wat="De redactieomgeving" />
  if (!aangemeld) return <RedactieAanmelden opAangemeld={() => setAangemeld(true)} />
  return <>{children(() => setAangemeld(false))}</>
}

function NietGevonden() {
  return (
    <div className="max-w-prose space-y-4">
      <h1 className="text-3xl font-bold text-diep">Deze pagina bestaat niet</h1>
      <p className="leading-relaxed text-inkt">
        Misschien is de link verouderd, of is er een typefout in het adres.
      </p>
      <p>
        <Koppeling naar="/" soort="rand">
          Terug naar de onderwerpen
        </Koppeling>
      </p>
    </div>
  )
}
