import { useSyncExternalStore } from 'react'
import { getState, setState, toegang } from './store'
import { isBeoordelaarsCode } from './beoordelaar'
import { platform } from './platform'
import { tel } from './tellen'

/**
 * The subscription, through the App Store and Google Play.
 *
 * The first units are free forever; everything past them needs a running
 * subscription. Apple and Google take the payment, charge the VAT, handle the
 * free trial and the monthly renewal, and pay out to the publisher — nothing
 * about a card ever reaches this app, which is why this file is short.
 *
 * The plugin (cordova-plugin-purchase) only exists inside the native shells.
 * On the web there is nothing to buy, so everything degrades to "not
 * available" rather than breaking.
 */

/**
 * The two ways to pay, as two products.
 *
 * A year up front is the offer: it works out at a third less per month, and it
 * is the plan that suits this app, because a language is not learned in six
 * weeks. The monthly plan stays for anyone who wants to try a season first.
 *
 * Create both ids exactly as written here, in App Store Connect and in the
 * Play Console — in the same subscription group, so a buyer can move between
 * them without paying twice.
 */
export type PlanId = 'jaar' | 'maand'

export interface Plan {
  id: PlanId
  /** The product id in both stores. */
  product: string
  /** The fallback price for the website, where no store can be asked. */
  list: string
  /** What it comes down to per month, for the line under the price. */
  perMonth: string
  /** Set on the plan the screen should lead with. */
  best?: boolean
}

export const PLANS: Plan[] = [
  { id: 'jaar', product: 'app.darijaforkids.yearly', list: '€ 59,99', perMonth: '€ 5,00', best: true },
  { id: 'maand', product: 'app.darijaforkids.monthly', list: '€ 6,99', perMonth: '€ 6,99' },
]

export const planOf = (id: PlanId): Plan => PLANS.find((p) => p.id === id) ?? PLANS[0]!

/** Every subscription the app knows how to sell. */
export const PRODUCTS = PLANS.map((p) => p.product)

/**
 * The e-book: the whole course on paper, bought once and kept.
 *
 * It comes with the year up front — a buyer who pays for a year does not pay
 * for it twice — and is sold on its own to anyone paying by the month. A
 * one-off, not a subscription, so it is a non-consumable in both stores.
 *
 * Create this id too, as a one-time purchase rather than a subscription.
 */
export const EBOOK = {
  product: 'app.darijaforkids.ebook',
  /** The fallback price for the website, where no store can be asked. */
  list: '€ 14,99',
}

/** Where the book itself lives, per language of the app. */
export const ebookFile = (lang: string): string => `ebook/darijaforkids-${lang}.pdf`

/**
 * Hetzelfde boek om te lézen, in plaats van om te printen.
 *
 * De pdf in een `<iframe>` toont op een iPhone alleen bladzijde één: WKWebView
 * heeft daar geen pdf-lezer in zitten. Op een laptop en op Android valt dat
 * niet op, dus het is gevonden door het op een echte telefoon te doen — de
 * omslag stond er, en daaronder niets.
 *
 * `make-ebook.mjs` zet daarom naast de pdf een html-versie neer, met de letters
 * uit `public/fonts/` zodat hij ook zonder verbinding klopt. De pdf blijft wat
 * hij was: om te printen, en om in de zip van de winkel mee te gaan.
 */
export const ebookPagina = (lang: string): string => `ebook/darijaforkids-${lang}.html`

/**
 * The free trial, in days. Three is both the chosen length and the shortest
 * either store offers, so there is no reason to go lower.
 *
 * This number is only wording: the real trial lives in the store product, and
 * the two have to say the same thing.
 */
export const TRIAL_DAYS = 3

/**
 * What the app quotes when it cannot ask a store — the website, mostly. Inside
 * the app the price always comes from the store itself, in the buyer's own
 * currency and including their VAT.
 */
export const LIST_PRICE = planOf('maand').list

/** Het getal uit een opgemaakte prijs: "€ 59,99" wordt 59.99. */
const cijfer = (prijs: string): number => Number(prijs.replace(/[^\d,.]/g, '').replace(',', '.'))

/**
 * Wat hetzelfde langs de maandelijkse weg zou kosten.
 *
 * Twaalf maanden plus het e-boek, want dat zit bij het jaar inbegrepen. Wie
 * dat weglaat rekent zichzelf arm: dan lijkt het jaar 28% schelen terwijl het
 * er 39% zijn. De koper legt die vergelijking toch, en dan liever met het
 * volledige bedrag ernaast dan met een half bedrag.
 */
export const YEAR_FULL = Math.round((cijfer(planOf('maand').list) * 12 + cijfer(EBOOK.list)) * 100) / 100

/** Datzelfde bedrag zoals het op het scherm hoort: "€ 98,87". */
export const YEAR_FULL_PRICE = `€ ${YEAR_FULL.toFixed(2).replace('.', ',')}`

/** Hoeveel een jaar vooruit scheelt, in hele procenten. */
export const YEAR_SAVING = Math.round((1 - cijfer(planOf('jaar').list) / YEAR_FULL) * 100)

/* ------------------------------------------ the sliver of the plugin we use */

/**
 * Eén prijsfase van een aanbod.
 *
 * Een abonnement met een gratis proefperiode heeft er meer dan één: de eerste
 * is de proef en kost niets, de laatste is wat er elke maand of elk jaar
 * werkelijk afgaat.
 */
interface Fase { price?: string; priceMicros?: number; currency?: string }
/**
 * Wat een bestelling teruggeeft als zij niet doorging.
 *
 * Let op het woord *teruggeeft*. `order()` wijst niet af als de koper afbreekt
 * of als de betaling mislukt — de belofte lost gewoon op, met dit voorwerp
 * erin in plaats van niets. Zo staat het ook in de plugin zelf:
 * `order(additionalData?: AdditionalData): Promise<IError | undefined>`.
 *
 * Dat is precies andersom dan het eruitziet, en het is lang misgegaan: een
 * `try/catch` om `await offer.order()` heen vangt hier niets. Elke afgebroken
 * betaling gold daardoor als gelukt, en `busy` bleef aan staan — de knop
 * waarmee je het opnieuw probeert bleef "Bezig…" tot de app opnieuw startte.
 */
export interface WinkelFout { isError?: boolean; code?: number; message?: string }
interface Offer { pricingPhases?: Fase[]; order: () => Promise<WinkelFout | undefined> }
interface Product {
  owned?: boolean
  /**
   * `price` is al opgemaakt voor het land van de koper — "€ 59,99", "$64.99".
   * `priceMicros` is datzelfde bedrag als getal, een miljoenste per eenheid,
   * en daar valt mee te rekenen. Dat is nodig om van een jaarprijs een
   * maandprijs te maken die klopt: het tekstje uit elkaar peuteren gaat mis
   * zodra een land een punt gebruikt waar wij een komma zetten.
   */
  pricing?: { price: string; priceMicros?: number; currency?: string } | null
  /** De aanbiedingen van dit product, elk met hun eigen prijsfasen. */
  offers?: Offer[]
  getOffer: () => Offer | undefined
}
interface Transaction { finish: () => void }
interface Purchase { productId: string }
interface CdvStore {
  register: (products: { id: string; type: string; platform?: string }[]) => void
  initialize: (platforms?: string[]) => Promise<unknown>
  when: () => {
    approved: (cb: (t: Transaction & { products: Purchase[] }) => void) => unknown
    productUpdated?: (cb: () => void) => unknown
    receiptsReady?: (cb: () => void) => unknown
  }
  get: (id: string) => Product | undefined
  /** Opnieuw bij de winkel langs voor de productgegevens. */
  update?: () => Promise<unknown>
  restorePurchases: () => Promise<unknown>
  manageSubscriptions: () => Promise<unknown> | void
  /**
   * De laag onder de winkel, per platform. Alleen die van Apple kan een code
   * inwisselen; zie `wisselCodeIn`.
   */
  getAdapter?: (platform: string) => { presentCodeRedemptionSheet?: () => Promise<unknown> } | undefined
  error: (cb: (e: { message?: string }) => void) => void
}
interface CdvPurchase {
  store: CdvStore
  ProductType: { PAID_SUBSCRIPTION: string; NON_CONSUMABLE: string }
  Platform: { GOOGLE_PLAY: string; APPLE_APPSTORE: string }
}

/*
 * `typeof window` en niet `window` zelf: in een toets draait deze module
 * zonder venster, en dan werpt een kale verwijzing een ReferenceError in
 * plaats van "geen winkel". Dat kwam aan het licht bij de toetsen op de
 * beoordelaarscode, die juist het geval zonder winkel nalopen.
 */
const plugin = (): CdvPurchase | null =>
  typeof window === 'undefined'
    ? null
    : ((window as unknown as { CdvPurchase?: CdvPurchase }).CdvPurchase ?? null)

export const billingAvailable = (): boolean => plugin() !== null

/* --------------------------------------------------------- the entitlement */

export const isSubscribed = (): boolean => toegang(getState())

function grant(): void {
  if (getState().unlocked) return
  setState({ unlocked: true, unlockedAt: Date.now(), proefGestart: proefBijKoop ? Date.now() : 0 })
}

/**
 * Of het e-boek vrijgegeven is. Vanaf dat moment is het van de koper en wordt
 * het nooit meer afgenomen — ook niet als het abonnement later afloopt.
 */
export const hasEbook = (): boolean => getState().ebook

/** Hetzelfde, met de staat erbij zodat een scherm erop kan luisteren. */
export const ebookKlaar = (s = getState()): boolean => s.ebook

/** Wanneer het boek opengaat, of null als het al open is of de dag al voorbij is. */
export const ebookWachtTot = (s = getState(), nu = Date.now()): number | null =>
  !s.ebook && s.ebookVanaf !== null && nu < s.ebookVanaf ? s.ebookVanaf : null

/**
 * Het boek toezeggen, en pas vrijgeven als er ook betaald is.
 *
 * Een datum alleen is niet genoeg, en dat was de fout in de eerste versie.
 * Wie het jaar afsloot, op dag twee opzegde en op dag vier terugkwam, had een
 * datum die voorbij was en kreeg het boek alsnog — nul betaald.
 *
 * `ebookVanaf` is daarom een afspraak en geen sleutel: de dag waarop het
 * boek *mag* opengaan. Vrijgeven doet `keurEbook()`, en alleen als de winkel
 * op dat moment nog zegt dat het abonnement loopt. Loopt het niet meer, dan
 * is de proefperiode opgezegd en is er niets betaald.
 *
 * Los gekocht gaat er geen proefperiode overheen, dus dat geeft meteen vrij.
 */
export function grantEbook(wachten: boolean): void {
  const s = getState()
  if (s.ebook) return
  if (!wachten) { setState({ ebook: true, ebookVanaf: Date.now() }); return }
  /*
   * Wie al langer dan de proefperiode betaalt en nú op het jaar overstapt,
   * wacht nergens op: zijn proef is allang geweest, en de winkel geeft er
   * geen tweede. Zonder deze regel zou een trouwe maandklant drie dagen op
   * zijn boek wachten terwijl hij meteen betaalt.
   */
  const alBetaald = s.unlocked && s.unlockedAt !== null && Date.now() - s.unlockedAt >= TRIAL_DAYS * 864e5
  if (alBetaald) { setState({ ebook: true, ebookVanaf: Date.now() }); return }
  /*
   * En wie zojuist bestelde zonder dat er een proefperiode bij zat, wacht
   * nergens op: bij hem is meteen afgeschreven.
   *
   * Het wachten bestaat omdat er tijdens een proef nog niets betaald is, en
   * een boek van EUR 14,99 weggeven aan iemand die op dag twee opzegt is het
   * weggeven. Valt die proef weg -- en dat gebeurt zodra de aanbieding uit de
   * winkel gaat, of zodra er een korting voor in de plaats komt -- dan valt
   * de reden weg en blijft alleen de wachttijd over. Dan laat je een klant die
   * zojuist EUR 59,99 betaalde drie dagen wachten op iets wat hij heeft
   * gekocht.
   *
   * Allebei de vlaggen, en niet alleen `proefBijKoop`: die staat ook op
   * `false` bij het herstellen van een oude aankoop, en daar weten we niets.
   * Dan blijft het oude gedrag staan.
   */
  if (bestellingGedaan && !proefBijKoop) { setState({ ebook: true, ebookVanaf: Date.now() }); return }
  // Een toezegging die er al staat blijft staan; anders schuift de dag mee
  // met elke keer dat de app opstart en komt hij nooit.
  if (s.ebookVanaf === null) setState({ ebookVanaf: Date.now() + TRIAL_DAYS * 864e5 })
  keurEbook()
}

/**
 * De toezegging omzetten in het boek, als de dag er is en er betaald is.
 *
 * Draait bij elke keer dat de winkel iets zegt. Eenmaal vrijgegeven blijft
 * het vrij: dit kan alleen van nee naar ja.
 */
export function keurEbook(nu = Date.now()): void {
  const s = getState()
  if (s.ebook || s.ebookVanaf === null || nu < s.ebookVanaf) return
  // Geen verbinding is geen antwoord: `unlocked` blijft staan zolang de
  // winkel niets gezegd heeft, dus hier staat alleen "op dit moment loopt het
  // abonnement nog". Wie opzegde tijdens de proef, staat hier op onwaar.
  if (s.unlocked) setState({ ebook: true })
}

/**
 * A subscription can end, so access has to be able to end with it — but never
 * on a guess. Access is only withdrawn once the store has actually told us the
 * receipt says otherwise; a flight with no signal must not lock out a family
 * that pays.
 *
 * Dat stond hier al als bedoeling, en de code hield zich er niet aan. De
 * bewaking was `owned !== undefined` — "heeft de winkel iets gezegd?" — maar
 * `owned` is in de plug-in een getter die `false` teruggeeft zolang er nog
 * geen bon is nagekeken, nooit `undefined`. Die vraag werd dus altijd met ja
 * beantwoord.
 *
 * Gevolg: bij elke koude start draaide `refresh()` meteen na `initialize()`,
 * vóór de bonnen binnen waren, zag `false`, en zette de toegang van een
 * betalend gezin dicht. Online ging hij een tel later weer open. Offline,
 * of als `receiptsReady` niet komt, niet.
 *
 * Daarom `bonnenBinnen`: een ja van de winkel opent altijd — daar valt niets
 * verkeerd aan — maar dichtzetten mag alleen als de bonnen er ook echt zijn
 * geweest.
 */
export const toegangNa = (o: { owned: boolean; bonnenBinnen: boolean }): 'open' | 'dicht' | 'laat-staan' =>
  o.owned ? 'open' : o.bonnenBinnen ? 'dicht' : 'laat-staan'

function syncFromStore(owned: boolean, bonnenBinnen: boolean): void {
  const wat = toegangNa({ owned, bonnenBinnen })
  if (wat === 'open') grant()
  else if (wat === 'dicht' && getState().unlocked) setState({ unlocked: false, unlockedAt: null })
  // Pas hierna, want het kijkt naar `unlocked` zoals de winkel hem zojuist
  // heeft gezet. Andersom keurt hij op het antwoord van gisteren.
  keurEbook()
}

/**
 * Een jaarprijs omgerekend naar wat hij per maand kost, in de munt van de
 * koper zelf.
 *
 * `Intl.NumberFormat` doet het afronden en het plaatsen van het muntteken,
 * zodat een Zweed "49,99 kr" ziet staan en geen euro's. Geeft de winkel geen
 * bedrag om mee te rekenen, dan komt er niets uit en valt het scherm terug op
 * het vaste getal uit PLANS.
 */
/**
 * Het bedrag uit een prijs van de winkel, of niets.
 *
 * Nul is hier geen bedrag maar een ontbrekend bedrag. Een winkel die een
 * product nog niet kent — of nog niet heeft goedgekeurd — geeft een
 * opgemaakte prijs terug van "$0.00", en die is als tekst nietszeggend en als
 * belofte gevaarlijk: dan staat er op het scherm dat een jaar niets kost.
 */
export const bedragVan = (pricing?: { price?: string; priceMicros?: number } | null): number | null => {
  if (!pricing) return null
  if (pricing.priceMicros !== undefined) return pricing.priceMicros > 0 ? pricing.priceMicros / 1e6 : null
  const uit = pricing.price ? cijfer(pricing.price) : 0
  return uit > 0 ? uit : null
}

/** De prijs zoals de winkel hem opmaakt, maar alleen als er een bedrag in zit. */
export const prijsVan = (pricing?: { price?: string; priceMicros?: number } | null): string | null =>
  bedragVan(pricing) !== null && pricing?.price ? pricing.price : null

/**
 * Winkels waar de prijs op het scherm de belasting al bevat.
 *
 * In de Europese Unie is dat verplicht: een consument ziet wat hij betaalt,
 * btw en al. In de Verenigde Staten is het omgekeerd — daar staat de prijs
 * zonder belasting en komt die er bij het afrekenen bij.
 *
 * Dat verschil is geen detail voor dit scherm. Wij zetten er in het
 * Nederlands "De prijs is inclusief btw" onder, en dat is een belofte. Naast
 * een prijs uit de Amerikaanse winkel is die belofte niet waar, en dan staat
 * er een onjuiste mededeling op het scherm waar iemand besluit te betalen.
 *
 * Dus: alleen claimen wat we kunnen waarmaken. Weten we het niet zeker, dan
 * zegt het scherm dat de winkel de belasting van jouw land rekent — en dat
 * klopt overal.
 */
const BTW_MUNTEN = new Set(['EUR', 'GBP', 'CHF', 'DKK', 'SEK', 'NOK', 'PLN', 'CZK', 'HUF', 'RON', 'BGN', 'ISK'])

/** Of de prijs die we tonen de belasting al bevat. Geen winkel: onze eigen europrijs, dus ja. */
export const btwInbegrepen = (valuta: string | null): boolean => valuta === null || BTW_MUNTEN.has(valuta)

const munt = (waarde: number, valuta: string): string | null => {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: valuta }).format(waarde)
  } catch {
    return null
  }
}

/**
 * Een bedrag dat wij zelf uitrekenen, opgemaakt zoals de winkel zijn eigen
 * prijzen opmaakt.
 *
 * `Intl.NumberFormat` kijkt naar de taal van de telefoon en niet naar de
 * winkel. Staat de telefoon op Nederlands terwijl de winkel in dollars
 * rekent, dan komt er "US$ 4,17" uit: het muntteken uit de ene wereld en de
 * komma uit de andere. Dat stond op hetzelfde kaartje naast Apple's eigen
 * "$49.99", en dan lijkt het scherm kapot terwijl het bedrag klopt.
 *
 * Dus nemen we de opmaak over van een prijs die de winkel wél heeft gegeven:
 * wat ervoor staat, wat erachter staat, welk teken de decimalen scheidt, en
 * of er duizendtallen worden gegroepeerd. Een yenprijs zonder decimalen
 * houdt er zo ook geen twee.
 */
export const alsPrijs = (voorbeeld: string, waarde: number): string | null => {
  const m = /\d[\d.,\u00a0\u202f\u2009 ']*\d|\d/.exec(voorbeeld)
  if (!m) return null
  const getal = m[0]
  const staart = /[.,](\d{1,2})$/.exec(getal)
  const decimaalTeken = staart ? staart[0][0]! : '.'
  const heel = staart ? getal.slice(0, -staart[0].length) : getal
  const groepTeken = /[.,\u00a0\u202f\u2009 ']/.exec(heel)?.[0] ?? ''
  const [heelDeel, deel] = waarde.toFixed(staart ? staart[1]!.length : 0).split('.')
  const gegroepeerd = groepTeken
    ? heelDeel!.replace(/\B(?=(\d{3})+(?!\d))/g, groepTeken)
    : heelDeel!
  const uit = deel ? gegroepeerd + decimaalTeken + deel : gegroepeerd
  return voorbeeld.slice(0, m.index) + uit + voorbeeld.slice(m.index + getal.length)
}

/** Zoals de winkel het zou schrijven, en anders zoals de telefoon het zou doen. */
const bedragAls = (voorbeeld: string | undefined, valuta: string | undefined, waarde: number): string | null =>
  (voorbeeld ? alsPrijs(voorbeeld, waarde) : null) ?? (valuta ? munt(waarde, valuta) : null)

const perMaandVan = (pricing?: { price?: string; priceMicros?: number; currency?: string } | null): string | null => {
  const bedrag = bedragVan(pricing)
  if (bedrag === null) return null
  return bedragAls(pricing?.price, pricing?.currency, bedrag / 12)
}

/* ---------------------------------------------------------- a tiny live state */

export interface BillingState {
  /** True inside the App Store and Play Store builds. */
  available: boolean
  /** The monthly price as the store formats it, or null until known. */
  price: string | null
  /**
   * De munt waarin de winkel rekent, zodra hij iets heeft gezegd.
   *
   * Niet om te tonen — de prijs komt al opgemaakt binnen — maar om te weten
   * of de btw erin zit. Zie `btwInbegrepen`.
   */
  currency: string | null
  /** Each product's price in the buyer's own currency, once the store has said. */
  prices: Partial<Record<PlanId | 'ebook', string>>
  /**
   * Per plan: biedt de winkel déze koper nog een proefperiode aan?
   *
   * Leeg tot de winkel geantwoord heeft, en dan telt onbekend als nee -- zie
   * `heeftProef`. Het scherm hangt zijn hele voorwaardentekst hieraan op.
   */
  proef: Partial<Record<PlanId, boolean>>
  /**
   * Wat het jaarplan per maand kost, uitgerekend uit de echte jaarprijs.
   *
   * Niet hetzelfde als `planOf('jaar').perMonth`: dat is een vast getal dat
   * hoort bij onze eigen prijs. Apple en Google hebben niet dezelfde
   * prijspunten — € 59,99 tegenover € 59,88 — en in Zweden staat er iets heel
   * anders. Dit is wat de koper werkelijk gaat betalen, gedeeld door twaalf.
   */
  yearPerMonth: string | null
  /**
   * Waar het jaarplan mee vergeleken wordt, in de munt van de koper.
   *
   * `YEAR_FULL_PRICE` en `YEAR_SAVING` zijn uitgerekend uit ónze europrijzen.
   * Zet je die naast een bedrag dat de winkel teruggaf, dan staat er "$12,99"
   * naast "in plaats van € 98,87" op hetzelfde scherm. Dit is diezelfde som,
   * maar gemaakt van de bedragen die de koper werkelijk te zien krijgt — en
   * niet ingevuld zolang die er niet allemaal zijn.
   */
  vergelijking: { totaal: string; korting: number; actie: boolean } | null
  /**
   * Wat het plan ná een lopende actie kost — alleen gevuld als er één loopt.
   *
   * `prices` draagt wat er nú wordt afgeschreven, want dat is het bedrag dat
   * op de kaart hoort te staan (richtlijn 3.1.2(c): het getal dat de koper
   * betaalt, niet een omrekening of een oude prijs). Loopt er een tijdelijke
   * korting, dan is dat niet hetzelfde als de verlengprijs, en dan moet het
   * scherm allebei kunnen noemen — anders staat er in de voorwaarden een
   * bedrag dat volgend jaar niet klopt.
   *
   * Leeg betekent: geen actie. Dat is vandaag de stand.
   */
  naActie: Partial<Record<PlanId, string>>
  busy: boolean
  /** Set when a purchase failed, in the store's own words. */
  error: string | null
}

let state: BillingState = { available: false, price: null, currency: null, prices: {}, proef: {}, yearPerMonth: null, vergelijking: null, naActie: {}, busy: false, error: null }
const listeners = new Set<() => void>()

const publish = (patch: Partial<BillingState>) => {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

export function useBilling(): BillingState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => void listeners.delete(l)
    },
    () => state,
    () => state,
  )
}

/* ------------------------------------------------------------------- the flow */

/**
 * De prijs die de koper straks werkelijk betaalt.
 *
 * Dit was de fout achter "$0.00 per jaar". Een abonnement met een gratis
 * proefperiode heeft meer dan één prijs: fase één is de proef en kost niets,
 * de laatste fase is wat er elke maand of elk jaar afgaat. `product.pricing`
 * van de plugin geeft de éérste fase terug — en dat is dus precies die nul.
 *
 * Het venster van Apple zelf toonde ondertussen keurig € 6,99, want dat leest
 * de betaalfase. Dat verschil is hoe je erachter komt: als de winkel het goed
 * weet en jouw scherm niet, ligt het nooit aan de winkel.
 *
 * Dus: de laatste fase met een echt bedrag erin. Voor een boek — dat geen
 * fasen heeft — blijft `pricing` gewoon de prijs.
 */
export const betaalFase = (
  product?: { pricing?: Fase | null; offers?: { pricingPhases?: Fase[] }[] } | null,
): Fase | null => {
  const fasen = (product?.offers ?? []).flatMap((aanbod) => aanbod.pricingPhases ?? [])
  const betaald = fasen.filter((fase) => bedragVan(fase) !== null)
  if (betaald.length) return betaald[betaald.length - 1]!
  return bedragVan(product?.pricing) !== null ? product?.pricing ?? null : null
}

/**
 * Wat er NU van de kaart gaat, als dat iets anders is dan de verlengprijs.
 *
 * De spiegeling van `betaalFase` hierboven: die pakt de láátste betaalde fase
 * — wat het elke periode kost — en deze de eerste. Zonder aanbieding is er
 * maar één betaalde fase en geven ze dus hetzelfde terug; dan verandert er
 * nergens iets.
 *
 * Met een tijdelijke korting zijn het er twee: `[€ 29,99, € 59,99]`. Dan is
 * dit € 29,99 en `betaalFase` € 59,99, en lopen de twee uit elkaar. Dat
 * verschil ís de aanbieding — er is geen vlaggetje van de winkel dat zegt
 * "er loopt een actie", er zijn alleen fasen.
 *
 * De gratis proefperiode wordt overgeslagen, want die heeft geen bedrag. Dit
 * is dus niet "de eerste fase" maar "de eerste fase waar geld in zit", en dat
 * onderscheid is het hele punt: anders stond er € 0,00 op de kaart, en dat was
 * precies de fout die `betaalFase` ooit repareerde.
 */
export const nuFase = (
  product?: { pricing?: Fase | null; offers?: { pricingPhases?: Fase[] }[] } | null,
): Fase | null => {
  const fasen = (product?.offers ?? []).flatMap((aanbod) => aanbod.pricingPhases ?? [])
  const betaald = fasen.filter((fase) => bedragVan(fase) !== null)
  if (betaald.length) return betaald[0]!
  return bedragVan(product?.pricing) !== null ? product?.pricing ?? null : null
}

/**
 * Krijgt déze koper de proefperiode nog?
 *
 * `TRIAL_DAYS` is bewoording en geen belofte -- dat staat al bij die constante.
 * Maar het scherm gebruikte hem wél als belofte: er stond altijd "na 3 gratis
 * dagen", ook tegen iemand die zijn proef allang had gehad. Dat is precies wat
 * richtlijn 3.1.2 van Apple verbiedt en wat een boze recensie oplevert: je
 * rekent meteen af bij iemand aan wie je net drie gratis dagen beloofde.
 *
 * De winkel weet het antwoord en stuurt het mee. Een abonnement zonder
 * aanbieding heeft één prijsfase; een abonnement mét proefperiode heeft er
 * meer, en de eerste kost niets. Apple en Google laten die eerste fase weg
 * zodra het account de aanbieding al eens gebruikt heeft -- dus "één fase"
 * betekent hier: voor deze koper is er geen proef meer.
 *
 * Onbekend telt als géén proef. Beloof niets wat je niet weet.
 */
export const heeftProef = (
  product?: { pricing?: Fase | null; offers?: { pricingPhases?: Fase[] }[] } | null,
): boolean => {
  const fasen = (product?.offers ?? []).flatMap((aanbod) => aanbod.pricingPhases ?? [])
  if (fasen.length < 2) return false
  return bedragVan(fasen[0]) === null
}

/** Eén regel van wat de winkel over een product zei. */
export interface WinkelRegel {
  product: string
  prijs: string | null
  valuta: string | null
  /**
   * Elke prijsfase die de winkel meestuurde, in volgorde.
   *
   * Eén fase betekent: geen aanbieding, je betaalt meteen. Twee of meer
   * betekent dat de eerste de proefperiode is — die staat er dan als een
   * bedrag van nul of als een leeg bedrag.
   *
   * Dit stond er niet, en daardoor was de enige manier om te zien of de
   * proefperiode aankwam: afrekenen en het venster van Apple lezen. Dat
   * venster laat een aanbieding weg zodra het account hem al eens heeft
   * gebruikt, en dan lijkt een werkende proefperiode kapot.
   */
  fasen: string[]
}

/**
 * Wat de winkel werkelijk heeft teruggegeven, product voor product.
 *
 * Staat er op het keuzescherm een bedrag in de verkeerde munt, dan is er maar
 * één vraag die telt: heeft de winkel dat zo gezegd, of hebben wij het zelf
 * bedacht? Zolang je dat niet kunt zien, blijft het gissen — en dan wordt er
 * gesleuteld aan een scherm terwijl het antwoord bij Apple vandaan komt.
 *
 * Deze lijst is dat antwoord, onbewerkt: de prijs zoals de winkel hem
 * opmaakte, de munt die hij erbij noemde, en het bedrag als getal. Staat hier
 * USD terwijl de telefoon in Nederland staat, dan ligt het bij de winkel.
 * Staat hier EUR en op het scherm een dollar, dan ligt het bij ons.
 */
export const winkelGegevens = (): WinkelRegel[] => {
  const api = plugin()
  if (!api) return []
  return [...PRODUCTS, EBOOK.product].map((product) => {
    const p = api.store.get(product)
    const fase = betaalFase(p)
    const alle = (p?.offers ?? []).flatMap((aanbod) => aanbod.pricingPhases ?? [])
    return {
      product,
      prijs: fase?.price ?? null,
      valuta: fase?.currency ?? null,
      fasen: alle.map((f) => f.price ?? (f.priceMicros === 0 ? 'gratis' : '—')),
    }
  })
}

/**
 * Waarmee het jaarplan wordt vergeleken, en dat hangt ervan af.
 *
 * **Loopt er een tijdelijke korting, dan is dat de vergelijking.** Het
 * eerlijke doorgehaalde bedrag is dan de prijs ná de actie, niet "twaalf
 * maanden plus het boek": wie € 29,99 betaalt waar straks € 59,99 staat, wil
 * dát weten. Twee doorgehaalde bedragen naast elkaar op één kaart is geen
 * aanbieding meer maar ruis, dus het is het een of het ander.
 *
 * Het verschil tussen `nuFase` en `betaalFase` ís de actie — zie `nuFase`.
 * `actie: true` zegt het scherm welk bijschrift erbij hoort: "prijs na de
 * actie" in plaats van "in plaats van".
 *
 * **Anders het oude gedrag:** twaalf maanden plus het boek, uit de winkel,
 * alles of niets. Ontbreekt één van de drie bedragen, dan komt er niets uit.
 * Half rekenen met een eigen europrijs ernaast levert een vergelijking op die
 * nergens op slaat, en dat is erger dan geen vergelijking.
 */
const vergelijkingVan = (store: CdvStore): { totaal: string; korting: number; actie: boolean } | null => {
  const jaarProduct = store.get(planOf('jaar').product)
  const jaar = betaalFase(jaarProduct)
  const jaarBedrag = bedragVan(jaar)

  const nu = bedragVan(nuFase(jaarProduct))
  if (nu !== null && jaarBedrag !== null && jaarBedrag > nu) {
    const totaal = bedragAls(jaar?.price, jaar?.currency, jaarBedrag)
    return totaal ? { totaal, korting: Math.round((1 - nu / jaarBedrag) * 100), actie: true } : null
  }

  const maand = bedragVan(betaalFase(store.get(planOf('maand').product)))
  const boek = bedragVan(betaalFase(store.get(EBOOK.product)))
  if (!jaarBedrag || !maand || !boek) return null
  const vol = maand * 12 + boek
  const totaal = bedragAls(jaar?.price, jaar?.currency, vol)
  return totaal ? { totaal, korting: Math.round((1 - jaarBedrag / vol) * 100), actie: false } : null
}

let started = false

/** Connects to the store. Safe to call anywhere; does nothing on the web. */
export async function initBilling(): Promise<void> {
  const api = plugin()
  if (started || !api) return
  started = true
  publish({ available: true })

  const { store, ProductType, Platform } = api

  store.register([
    ...PRODUCTS.flatMap((id) => [
      { id, type: ProductType.PAID_SUBSCRIPTION, platform: Platform.GOOGLE_PLAY },
      { id, type: ProductType.PAID_SUBSCRIPTION, platform: Platform.APPLE_APPSTORE },
    ]),
    { id: EBOOK.product, type: ProductType.NON_CONSUMABLE, platform: Platform.GOOGLE_PLAY },
    { id: EBOOK.product, type: ProductType.NON_CONSUMABLE, platform: Platform.APPLE_APPSTORE },
  ])

  // A purchase the store approves is the purchase: there is no server behind
  // this app to check a receipt against, and a family that paid should not
  // wait on one.
  store.when().approved((transaction) => {
    const bought = transaction.products.map((p) => p.productId)
    if (bought.some((id) => PRODUCTS.includes(id))) grant()
    // The year has the book in it; by the month it is bought separately.
    if (bought.includes(EBOOK.product)) grantEbook(false)
    else if (bought.includes(planOf('jaar').product)) grantEbook(true)
    transaction.finish()
    publish({ busy: false, error: null })
  })

  /**
   * Of de winkel de bonnen al een keer heeft nagekeken.
   *
   * Vóór dat moment zegt `owned` van alles `false`, en dat is geen antwoord
   * maar een beginstand.
   */
  let bonnenBinnen = false

  const refresh = () => {
    const prices: Partial<Record<PlanId | 'ebook', string>> = {}
    const proef: Partial<Record<PlanId, boolean>> = {}
    const naActie: Partial<Record<PlanId, string>> = {}
    let owned: boolean | undefined
    let yearPerMonth: string | null = null
    let valuta: string | null = null
    for (const plan of PLANS) {
      const product = store.get(plan.product)
      /*
       * `nuFase` en niet `betaalFase`: op de kaart hoort het bedrag te staan
       * dat werkelijk van de kaart gaat. Zonder actie zijn die twee gelijk en
       * verandert er niets; mét actie is dit € 29,99 waar het eerst € 59,99
       * toonde terwijl de winkel € 29,99 afschreef.
       */
      const fase = nuFase(product)
      const verleng = betaalFase(product)
      const prijs = prijsVan(fase)
      if (prijs) prices[plan.id] = prijs
      /* Alleen als het verschilt. Leeg betekent: geen actie. */
      const later = prijsVan(verleng)
      if (later && later !== prijs) naActie[plan.id] = later
      proef[plan.id] = heeftProef(product)
      if (!valuta && fase?.currency) valuta = fase.currency
      if (plan.id === 'jaar') yearPerMonth = perMaandVan(fase)
      // Either plan being owned opens the whole course.
      if (product?.owned !== undefined) owned = (owned ?? false) || product.owned
    }
    const book = store.get(EBOOK.product)
    const boekPrijs = prijsVan(betaalFase(book))
    if (boekPrijs) prices.ebook = boekPrijs
    if (book?.owned) grantEbook(false)
    else if (store.get(planOf('jaar').product)?.owned) grantEbook(true)
    publish({ prices, proef, naActie, yearPerMonth, vergelijking: vergelijkingVan(store), price: prices.maand ?? null, currency: valuta })
    if (owned !== undefined) syncFromStore(owned, bonnenBinnen)
  }

  store.when().productUpdated?.(refresh)
  store.when().receiptsReady?.(() => { bonnenBinnen = true; refresh() })
  store.error((e) => publish({ busy: false, error: e.message ?? null }))

  /*
   * Valt de winkel om, dan hoort dat op het scherm te komen.
   *
   * `App.tsx` roept dit aan met `void initBilling()`, dus een afwijzing hier
   * was een onafgevangen fout: niets op het scherm, en `started` bleef op true
   * staan zodat een tweede poging nooit kwam. Wat een ouder dan ziet is een
   * abonnementsscherm zonder prijzen en zonder uitleg — en dat is precies het
   * scherm waarop hij zou betalen.
   *
   * `started` gaat daarom terug naar false: de volgende keer dat de app op de
   * voorgrond komt mag het opnieuw. En de fout gaat via dezelfde weg als de
   * fouten die de winkel zelf meldt, zodat er één plek is die hem toont.
   */
  try {
    await store.initialize([Platform.GOOGLE_PLAY, Platform.APPLE_APPSTORE])
  } catch (fout) {
    started = false
    const melding = fout instanceof Error ? fout.message : String(fout)
    console.error('de winkel startte niet', melding)
    publish({ busy: false, available: true, error: melding })
    return
  }
  refresh()

  /**
   * Opnieuw vragen zodra de app weer voor staat.
   *
   * De plugin vraagt de winkel één keer bij het starten en bewaart dat
   * antwoord. Staat er dan nog geen winkelland vast, of wisselt iemand er
   * later van, dan blijft een bedrag in de verkeerde munt op het scherm staan
   * tot de app helemaal opnieuw wordt gestart.
   *
   * In TestFlight komt dat er nog eens bovenop: de productgegevens komen daar
   * uit het gewone winkelaccount van het toestel en het betaalvenster uit het
   * proefaccount. Dat kunnen twee verschillende landen zijn, en dan staat er
   * op ons scherm een prijs die het venster van Apple daarna tegenspreekt.
   *
   * Hier is niets aan te repareren aan onze kant — de winkel zegt het zo —
   * behalve het opnieuw vragen. Eén keer per keer dat het scherm terugkomt is
   * genoeg, en het kost niets als er niets veranderd is.
   */
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return
    void Promise.resolve(store.update?.()).then(refresh, refresh)
  })
}

/**
 * `ErrorCode.PAYMENT_CANCELLED` van de plugin: 6777000 + 6.
 *
 * Dit is geen storing maar een besluit. Wie de betaalkaart van de winkel
 * wegveegt heeft niets fout gedaan, en hoort dus geen rode regel te zien die
 * zegt dat er iets misging. De knop gaat alleen weer aan.
 */
const AFGEBROKEN = 6777006

/**
 * Verwerkt wat een bestelling teruggaf, en zet `busy` hoe dan ook uit.
 *
 * Altijd uit, ook als het lukte. Bij een gelukte aankoop verspringt het scherm
 * meteen daarna toch naar de versie voor wie betaald heeft, dus dat kost niets
 * — en het redt het geval dat anders doodloopt: *Vraag om te kopen*, waarbij
 * een ouder op een ander toestel nog moet goedkeuren. Dan geeft `order()` een
 * gelukte bestelling terug terwijl er uren later pas betaald wordt. Bleef
 * `busy` aan, dan stond de knop al die tijd op "Bezig…". Juist in een app voor
 * kinderen is dat niet denkbeeldig.
 */
function naBestelling(uit: WinkelFout | undefined): void {
  publish({ busy: false, error: foutVan(uit) })
}

/**
 * De regel erachter, los van het scherm: wat moet de koper hiervan zien?
 *
 * Niets bij een gelukte bestelling, niets bij een afgebroken bestelling, en
 * bij al het andere wat de winkel zelf zei.
 */
export const foutVan = (uit: WinkelFout | undefined): string | null =>
  uit?.isError === true && uit.code !== AFGEBROKEN ? (uit.message ?? 'onbekend') : null

/** Opens the store's own payment sheet for one of the two plans, trial and all. */
/**
 * Zat er een proefperiode bij de aankoop die nu wordt afgerond?
 *
 * Vastgelegd op het moment van bestellen en niet later afgeleid, want later is
 * het antwoord weg: zodra de koop rond is laat de winkel de aanbieding weg bij
 * dat product. Het welkomscherm ná het betalen zei daardoor tegen iedereen
 * "de eerste 3 dagen zijn gratis", ook tegen wie meteen is afgeschreven.
 *
 * Een herstel zet hem niet aan, en dat klopt: terugzetten is geen nieuwe
 * proefperiode.
 */
let proefBijKoop = false
/*
 * Of er in deze sessie werkelijk een bestelling is gedaan.
 *
 * `proefBijKoop` alleen is niet genoeg om te weten of er meteen geld is
 * gemoeid: hij staat ook op `false` bij het herstellen van een oude aankoop,
 * waar we niets weten. Samen zeggen deze twee precies één ding: er is zojuist
 * besteld, en de winkel bood daarbij geen proefperiode. Dan is er nú
 * afgeschreven.
 */
let bestellingGedaan = false

export async function subscribe(plan: PlanId = 'jaar'): Promise<void> {
  const api = plugin()
  if (!api) return
  publish({ busy: true, error: null })
  try {
    proefBijKoop = heeftProef(api.store.get(planOf(plan).product))
    bestellingGedaan = true
    const offer = api.store.get(planOf(plan).product)?.getOffer()
    if (!offer) throw new Error('product-onbekend')
    /*
     * Hier en niet bovenaan `subscribe`: pas op deze regel vragen we de winkel
     * werkelijk om een venster. Erboven zou `product-onbekend` meetellen als
     * een gestarte aankoop, terwijl de koper dan nooit iets te zien kreeg.
     *
     * Een afgebroken aankoop telt wél mee, en dat is de bedoeling: de vraag is
     * hoeveel mensen het venster bereikten, niet hoeveel er betaalden -- dat
     * laatste staat in de winkelconsole.
     */
    void tel('koop_start')
    naBestelling(await offer.order())
  } catch (e) {
    publish({ busy: false, error: e instanceof Error ? e.message : String(e) })
  }
}

/** Opens the store's own payment sheet for the e-book on its own. */
export async function buyEbook(): Promise<void> {
  const api = plugin()
  if (!api) return
  publish({ busy: true, error: null })
  try {
    const offer = api.store.get(EBOOK.product)?.getOffer()
    if (!offer) throw new Error('product-onbekend')
    naBestelling(await offer.order())
  } catch (e) {
    publish({ busy: false, error: e instanceof Error ? e.message : String(e) })
  }
}

/**
 * Brings back a subscription bought earlier — a new phone, a reinstall, a
 * second device on the same account. Both stores require this to exist.
 */
export async function restorePurchases(): Promise<void> {
  const api = plugin()
  if (!api) return
  publish({ busy: true, error: null })
  try {
    await api.store.restorePurchases()
    let owned: boolean | undefined
    for (const plan of PLANS) {
      const product = api.store.get(plan.product)
      if (product?.owned !== undefined) owned = (owned ?? false) || product.owned
    }
    // Terugzetten is zelf de vraag aan de winkel, dus het antwoord telt.
    if (owned !== undefined) syncFromStore(owned, true)
    if (api.store.get(EBOOK.product)?.owned) grantEbook(false)
    else if (api.store.get(planOf('jaar').product)?.owned) grantEbook(true)
  } catch (e) {
    publish({ error: e instanceof Error ? e.message : String(e) })
  } finally {
    publish({ busy: false })
  }
}

/**
 * Opens the subscription screen of the store, where cancelling happens. Both
 * stores require a way to reach it from inside the app, and cancelling is
 * theirs to handle — this app cannot do it on anyone's behalf.
 */
export function manageSubscription(): void {
  void plugin()?.store.manageSubscriptions()
}

/* ------------------------------------------------------------- een code */

/**
 * Of er op dit toestel een code in te wisselen valt.
 *
 * Alleen in de twee winkel-apps. Op het web verkoopt deze app niets, dus daar
 * is er ook niets om een code op toe te passen.
 */
/**
 * Mag de kaart "Ik heb een code" op het scherm?
 *
 * Hier stond `billingAvailable()`, en dat was te krap. Die kaart draagt sinds
 * de afwijzing van 8 december ook de beoordelaarscode, en de aankoopmodule is
 * juist in het geval dat ertoe doet weg: op het betaalscherm staat dan "de
 * winkel is nu niet te bereiken", en vóór deze regel verdween daarmee ook het
 * invoerveld. Dan is er geen weg meer naar binnen, en dat is precies waar de
 * vorige inzending op strandde.
 *
 * Op een toestel is er altijd een winkel, ook als de module nog niet gestart
 * is of hapert. Op het web niet, en daar hoort de kaart dus ook niet — de app
 * verkoopt daar niets en er valt daar ook niets te beoordelen.
 */
export const codeMogelijk = (): boolean => billingAvailable() || platform() !== 'web'

/**
 * Een kortingscode inwisselen -- door de winkel, niet door ons.
 *
 * Dit is de knop waar elke schoolactie en elke influencer op staat of valt:
 * zonder een plek om een code in te voeren is er geen manier om te zien welke
 * weekendschool vijftig gezinnen opleverde en welke nul. `docs/LANCERING.md`
 * zet hem daarom bovenaan de lijst van wat er in de app moet.
 *
 * Wat hij **niet** doet is codes bijhouden. Dat zou een server vragen, een
 * eigen administratie en een manier om fraude tegen te houden -- en het is
 * allemaal al gebouwd, twee keer, door Apple en Google. Apple noemt ze *offer
 * codes*, Google *promo codes*; je maakt ze aan in de console, per stuk of
 * per duizend, en de winkel rekent zelf uit of er recht op bestaat.
 *
 * De twee winkels doen het alleen niet op dezelfde manier, en dat verschil
 * kun je niet gladstrijken:
 *
 * - **Apple** heeft er een eigen venster voor in de app zelf
 *   (`presentCodeRedemptionSheet`). Daarin typt de koper zijn code, en de app
 *   ziet daarna gewoon een nieuwe aankoop binnenkomen via `approved`. Wij
 *   hoeven dus geen invoerveld te bouwen en we horen het vanzelf.
 * - **Google** heeft dat venster niet. Daar gaat het via de Play Store-app,
 *   op `play.google.com/redeem`, en de code mag in de link mee. Daarom vraagt
 *   dit scherm op Android wél om de code: dan hoeft de koper hem niet
 *   onthouden en overtypen in een andere app.
 *
 * Het openen gebeurt met `window.open(..., '_blank')`, en dat werkt hier juist
 * wél -- zie de aantekening in `pages/Unlock.tsx` bij het e-boek, waar
 * dezelfde aanroep een probleem wás omdat een bestand uit de app-bundel niet
 * door de telefoon te bereiken is. Een adres op het web is dat wel.
 */
export function wisselCodeIn(code?: string): void {
  /*
   * Eerst kijken of het de beoordelaarscode is, vóór er ook maar iets met de
   * winkel gebeurt. Dit is de omweg die Google op 8 december vroeg toen 1.6
   * werd afgewezen omdat de beoordelaar nergens binnenkwam; de uitleg staat in
   * `src/engine/beoordelaar.ts`.
   *
   * Hij staat bóven de `plugin()`-controle met opzet. Start de aankoopmodule
   * niet op — en dat is precies het geval waarin iemand vastloopt — dan werkt
   * de code nog steeds. Een omweg die een werkende winkel nodig heeft, is geen
   * omweg.
   */
  if (isBeoordelaarsCode(code)) {
    if (!getState().beoordelaar) setState({ beoordelaar: true })
    return
  }

  /*
   * Alleen Apple's eigen venster heeft de module nodig. De weg van Android is
   * een adres op het web, en die werkt ook als de module niet is opgestart --
   * wat hiervoor niet zo was, want toen stopte een ontbrekende module het hele
   * inwisselen. Zie `codeMogelijk` hierboven voor waarom dat ertoe doet.
   */
  const api = plugin()
  const apple = api?.store.getAdapter?.(api.Platform.APPLE_APPSTORE)
  if (apple?.presentCodeRedemptionSheet) {
    void apple.presentCodeRedemptionSheet()
    return
  }

  // Op het web is er geen winkel om heen te sturen.
  if (platform() === 'web') return

  const schoon = (code ?? '').trim()
  const naar = schoon
    ? `https://play.google.com/redeem?code=${encodeURIComponent(schoon)}`
    : 'https://play.google.com/redeem'
  window.open(naar, '_blank')
}
