/**
 * Het Marokkaanse kookboek, zoals het op de boekenplank staat.
 *
 * GEGENEREERD BESTAND. Niet met de hand bijwerken: de volgende bouw van
 * het boek overschrijft het. Wat hier staat komt uit het boek zelf —
 * de hoofdstukken uit `content/recipe-index.yaml`, het aantal bladzijden
 * uit de paginatie van de laatste drukgang, de beeldstand uit de
 * beeldlijst. Opnieuw schrijven:
 *
 *   python3 scripts/export/site_shelf.py   (in moroccan-cookbook)
 *
 * De hoofdstuktitels staan in het Nederlands en blijven dat in elke taal
 * van de site. Het boek is Nederlandstalig; er is geen Franse of Duitse
 * uitgave, en vertaalde hoofdstuktitels zouden er een beloven.
 *
 * Geschreven op 2026-12-11.
 */

export interface Kookhoofdstuk {
  /** De sleutel in het boek zelf, stabiel over drukken heen. */
  sleutel: string
  nummer: number
  /** Nederlands, ook op de Franse en Duitse bladzijde. */
  titel: string
  recepten: number
}

export const KOOKBOEK = {
  titel: "The Moroccan Kitchen",
  ondertitel: "200 authentieke recepten uit het hart van Marokko",
  leus: "Van generatie op generatie",
  taal: "nl",
} as const

/** De vijftien hoofdstukken, in de volgorde van het boek. */
export const KOOKHOOFDSTUKKEN: Kookhoofdstuk[] = [
  { sleutel: "ontbijt", nummer: 1, titel: "Marokkaans ontbijt", recepten: 12 },
  { sleutel: "brood", nummer: 2, titel: "Traditioneel brood en deeg", recepten: 15 },
  { sleutel: "soepen", nummer: 3, titel: "Soepen", recepten: 10 },
  { sleutel: "salades", nummer: 4, titel: "Salades en voorgerechten", recepten: 15 },
  { sleutel: "tajine-kip", nummer: 5, titel: "Kiptajines en kipklassiekers", recepten: 18 },
  { sleutel: "tajine-vlees", nummer: 6, titel: "Tajines met rund- en lamsvlees", recepten: 22 },
  { sleutel: "vis", nummer: 7, titel: "Vis en zeevruchten", recepten: 15 },
  { sleutel: "couscous", nummer: 8, titel: "Couscousgerechten", recepten: 12 },
  { sleutel: "vegetarisch", nummer: 9, titel: "Vegetarische gerechten", recepten: 15 },
  { sleutel: "streetfood", nummer: 10, titel: "Marokkaanse streetfood", recepten: 12 },
  { sleutel: "feest", nummer: 11, titel: "Koninklijke en feestelijke gerechten", recepten: 10 },
  { sleutel: "ramadan", nummer: 12, titel: "Ramadanspecialiteiten", recepten: 12 },
  { sleutel: "gebak", nummer: 13, titel: "Marokkaans gebak en koekjes", recepten: 18 },
  { sleutel: "desserts", nummer: 14, titel: "Desserts en dranken", recepten: 8 },
  { sleutel: "basis", nummer: 15, titel: "Specerijen, sauzen en basisbereidingen", recepten: 6 },
]

/**
 * De cijfers die op de bladzijde staan, en wat er nog niet is.
 *
 * `fotosTeMaken` en `keukentests` staan er met opzet bij. Het boek is af
 * als tekst en niet als boek, en de bladzijde die het aanbiedt hoort dat
 * te zeggen zolang het zo is. Zodra de fotografie binnen is, zet een
 * nieuwe bouw `fotosTeMaken` vanzelf op nul.
 *
 * Geen `as const` hier, met opzet: dan zou TypeScript 354 als het type
 * lezen en `fotosTeMaken === 0` als een fout afkeuren in plaats van als
 * de vraag die het is.
 */
export interface Kookcijfers {
  recepten: number
  hoofdstukken: number
  bladzijden: number
  streken: number
  registers: number
  fotosTeMaken: number
  keukentests: number
  controles: number
}

export const KOOKCIJFERS: Kookcijfers = {
  recepten: 200,
  hoofdstukken: 15,
  bladzijden: 730,
  streken: 16,
  registers: 8,
  fotosTeMaken: 354,
  keukentests: 0,
  controles: 31,
}

/**
 * Af genoeg om aan te bieden? Nu niet.
 *
 * De bladzijde leest dit en niet een vinkje dat iemand omzet: zodra de
 * fotografie binnen is en er een keukentest in het logboek staat, schrijft
 * de volgende bouw hier andere cijfers en verdwijnt de voorbehoudsregel
 * vanzelf. Andersom ook — dat is het punt.
 */
export const KOOKBOEK_KLAAR: boolean =
  KOOKCIJFERS.fotosTeMaken === 0 && KOOKCIJFERS.keukentests > 0
