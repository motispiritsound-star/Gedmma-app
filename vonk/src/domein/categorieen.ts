export type Categorie = {
  id: string
  slug: string
  naam: string
  /** Eén regel, voor het kind, niet voor de ouder. */
  omschrijving: string
  /** Of deze categorie in de eerste versie meedoet. */
  inMvp: boolean
}

/**
 * Vier categorieën in de eerste versie, de rest staat erin als routekaart.
 * Reden voor vier: met veertien categorieën en vijftig video's is elke
 * categorie leeg, en een lege categorie is erger dan een categorie die er niet
 * is. Zie docs/FASE-1-STRATEGIE.md §5.
 */
export const CATEGORIEEN: readonly Categorie[] = [
  {
    id: 'natuur',
    slug: 'natuur-dieren-milieu',
    naam: 'Natuur, dieren en milieu',
    omschrijving: 'Van de diepzee tot je eigen tuin.',
    inMvp: true,
  },
  {
    id: 'wetenschap',
    slug: 'wetenschap-techniek',
    naam: 'Wetenschap en techniek',
    omschrijving: 'Hoe werkt het, en hoe weten we dat?',
    inMvp: true,
  },
  {
    id: 'geschiedenis',
    slug: 'geschiedenis-wereld',
    naam: 'Geschiedenis en wereldculturen',
    omschrijving: 'Hoe mensen vroeger leefden, hier en ver weg.',
    inMvp: true,
  },
  {
    id: 'mediawijs',
    slug: 'mediawijsheid-online',
    naam: 'Mediawijsheid en online',
    omschrijving: 'Hoe apps, reclame en aanbevelingen echt werken.',
    inMvp: true,
  },

  // Nog niet in de eerste versie. De volgorde is de voorgenomen volgorde.
  { id: 'lichaam', slug: 'gezondheid-lichaam', naam: 'Gezondheid en het lichaam', omschrijving: 'Wat er in je lijf gebeurt.', inMvp: false },
  { id: 'kunst', slug: 'kunst-muziek-creativiteit', naam: 'Kunst, muziek en creativiteit', omschrijving: 'Maken, kijken en luisteren.', inMvp: false },
  { id: 'aardrijkskunde', slug: 'aardrijkskunde-reizen', naam: 'Aardrijkskunde en reizen', omschrijving: 'Waar is wat, en waarom daar?', inMvp: false },
  { id: 'sociaal', slug: 'sociale-vaardigheden-emoties', naam: 'Sociale vaardigheden en emoties', omschrijving: 'Over jezelf en over anderen.', inMvp: false },
  { id: 'rekenen', slug: 'rekenen-wiskunde', naam: 'Rekenen en wiskunde', omschrijving: 'Getallen die ergens over gaan.', inMvp: false },
  { id: 'koken', slug: 'koken-voeding', naam: 'Koken en voeding', omschrijving: 'Wat eten is en wat het doet.', inMvp: false },
  { id: 'geld', slug: 'ondernemerschap-geld', naam: 'Ondernemerschap en geld', omschrijving: 'Hoe geld werkt en wie het verdient.', inMvp: false },
  { id: 'talen', slug: 'talen-communicatie', naam: 'Talen en communicatie', omschrijving: 'Praten, schrijven, begrijpen.', inMvp: false },
  { id: 'beroepen', slug: 'beroepen-toekomst', naam: 'Beroepen en toekomstmogelijkheden', omschrijving: 'Wat mensen doen voor hun werk.', inMvp: false },
  {
    id: 'ki',
    slug: 'kunstmatige-intelligentie',
    naam: 'Kunstmatige intelligentie',
    // Als laatste, niet omdat het onbelangrijk is maar omdat het het snelst
    // verouderende materiaal is dat bestaat: herbeoordelen in maanden, niet jaren.
    omschrijving: 'Wat computers wel en niet kunnen.',
    inMvp: false,
  },
]

export function categorieOpId(id: string): Categorie | undefined {
  return CATEGORIEEN.find((c) => c.id === id)
}

export function categorieOpSlug(slug: string): Categorie | undefined {
  return CATEGORIEEN.find((c) => c.slug === slug)
}

export function mvpCategorieen(): Categorie[] {
  return CATEGORIEEN.filter((c) => c.inMvp)
}
