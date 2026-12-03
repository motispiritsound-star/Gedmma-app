/**
 * Datums zijn ISO-strings (JJJJ-MM-DD) en worden als tekst vergeleken. Dat
 * werkt voor dit formaat en vermijdt de tijdzonefouten die je krijgt als je
 * met Date-objecten gaat rekenen: een video die in Nederland nog mag en in
 * UTC niet meer, is precies het soort fout dat niemand terugvindt.
 */
export type IsoDatum = string

const PATROON = /^\d{4}-\d{2}-\d{2}$/

export function isIsoDatum(waarde: unknown): waarde is IsoDatum {
  return typeof waarde === 'string' && PATROON.test(waarde)
}

export function vandaagIso(nu: Date = new Date()): IsoDatum {
  const jaar = nu.getFullYear()
  const maand = String(nu.getMonth() + 1).padStart(2, '0')
  const dag = String(nu.getDate()).padStart(2, '0')
  return `${jaar}-${maand}-${dag}`
}

/** true als a vóór b ligt. */
export function voor(a: IsoDatum, b: IsoDatum): boolean {
  return a < b
}

/** true als datum in [van, tot] valt. tot === null betekent onbepaalde tijd. */
export function valtBinnen(datum: IsoDatum, van: IsoDatum, tot: IsoDatum | null): boolean {
  if (datum < van) return false
  if (tot === null) return true
  return datum <= tot
}

export function datumNederlands(datum: IsoDatum): string {
  const [jaar, maand, dag] = datum.split('-')
  if (!jaar || !maand || !dag) return datum
  const maanden = [
    'januari', 'februari', 'maart', 'april', 'mei', 'juni',
    'juli', 'augustus', 'september', 'oktober', 'november', 'december',
  ]
  return `${Number(dag)} ${maanden[Number(maand) - 1] ?? maand} ${jaar}`
}

export function plusDagen(datum: IsoDatum, dagen: number): IsoDatum {
  const d = new Date(`${datum}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + dagen)
  return d.toISOString().slice(0, 10)
}
