import { useState } from 'react'
import { api } from '../ui/api.ts'
import { Foutmelding, Kaart, Knop } from '../ui/kit.tsx'

export function RedactieAanmelden({ opAangemeld }: { opAangemeld: () => void }) {
  const [wachtwoord, setWachtwoord] = useState('')
  const [fout, setFout] = useState<string | null>(null)
  const [bezig, setBezig] = useState(false)

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-3xl font-bold text-diep">Redactie</h1>

      {fout ? <Foutmelding bericht={fout} /> : null}

      <Kaart>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            setBezig(true)
            setFout(null)
            api.redactie
              .aanmelden(wachtwoord)
              .then(opAangemeld)
              .catch((f: unknown) => setFout(f instanceof Error ? f.message : 'Onbekende fout'))
              .finally(() => setBezig(false))
          }}
        >
          <div>
            <label htmlFor="wachtwoord" className="block font-semibold text-inkt">
              Wachtwoord
            </label>
            <input
              id="wachtwoord"
              type="password"
              autoComplete="current-password"
              value={wachtwoord}
              onChange={(e) => setWachtwoord(e.target.value)}
              className="rand-zichtbaar mt-2 w-full rounded-[var(--radius-zacht)] border border-rand bg-white px-3 py-2 text-base"
            />
          </div>
          <Knop type="submit" disabled={bezig} volleBreedte>
            {bezig ? 'Bezig…' : 'Aanmelden'}
          </Knop>
        </form>
      </Kaart>

      <Kaart>
        <h2 className="font-bold text-diep">Dit is geen productie-authenticatie</h2>
        <p className="mt-2 text-sm leading-relaxed text-inkt">
          Eén wachtwoord uit een omgevingsvariabele, en een sessie die in het geheugen van de
          server staat. Na een herstart moet u opnieuw aanmelden. Voor productie horen hier
          accounts per redacteur te staan, met een tweede factor en rollen: voorsteller,
          rechtencontroleur en eindredacteur.
        </p>
        <p className="mt-3 text-sm text-zacht">
          Het wachtwoord staat in <code className="font-mono">VONK_REDACTIE_WACHTWOORD</code>. Is
          die niet gezet, dan is het <code className="font-mono">demo-redactie</code>.
        </p>
      </Kaart>
    </div>
  )
}
