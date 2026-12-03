/**
 * Contrastberekening volgens WCAG 2.x. Staat hier zodat een test kan
 * controleren of de kleuren uit index.css de eisen halen, in plaats van dat
 * iemand dat op het oog beoordeelt.
 */

export function naarRgb(hex: string): [number, number, number] {
  const schoon = hex.replace('#', '')
  const volledig =
    schoon.length === 3
      ? schoon
          .split('')
          .map((teken) => teken + teken)
          .join('')
      : schoon
  const getal = Number.parseInt(volledig, 16)
  return [(getal >> 16) & 255, (getal >> 8) & 255, getal & 255]
}

function kanaal(waarde: number): number {
  const v = waarde / 255
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

export function helderheid(hex: string): number {
  const [r, g, b] = naarRgb(hex)
  return 0.2126 * kanaal(r) + 0.7152 * kanaal(g) + 0.0722 * kanaal(b)
}

export function contrast(voorgrond: string, achtergrond: string): number {
  const a = helderheid(voorgrond)
  const b = helderheid(achtergrond)
  const licht = Math.max(a, b)
  const donker = Math.min(a, b)
  return (licht + 0.05) / (donker + 0.05)
}

/** De kleuren zoals ze in src/index.css staan. */
export const KLEUREN = {
  grond: '#fbf8f3',
  grond2: '#f3ece1',
  diep: '#11314a',
  inkt: '#16242d',
  zacht: '#5a6b76',
  vonk: '#e8871e',
  focus: '#c66a08',
  vonkDiep: '#8a4a06',
  rust: '#14505f',
  rand: '#e2d9ca',
  wit: '#ffffff',
  letOpVlak: '#fdf1df',
  goedVlak: '#e4f0ea',
  goedTekst: '#14543c',
  blokVlak: '#fbe6e4',
  blokTekst: '#7d2420',
} as const
