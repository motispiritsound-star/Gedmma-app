/**
 * De merknaam staat hier, en alleen hier.
 *
 * Reden: de naam is nog niet juridisch gecontroleerd. Er is geen
 * merkenonderzoek (BOIP/EUIPO), geen handelsnamenonderzoek en geen domeincheck
 * gedaan. Zie docs/FASE-1-STRATEGIE.md §8. Zolang dat zo is, moet hernoemen
 * een regel werk zijn en geen verbouwing.
 */
export const MERK = {
  naam: 'Vonk',
  slogan: 'Elke vonk begint met een vraag',
  /** Eén regel voor ouders, bovenaan de homepage. */
  belofte:
    'Langere video’s die door mensen zijn uitgezocht. Geen eindeloze lijst, ' +
    'geen volgende video die zomaar begint.',
  werknaam: true,
} as const
