/**
 * De code waarmee een winkelbeoordelaar langs de betaalmuur komt.
 *
 * Op 8 december is versie 1.6 door Google Play afgewezen. Niet op inhoud: ze
 * zijn er niet in gekomen. De tekst van de afwijzing:
 *
 *   "App content is restricted by a paywall. Your app does not allow access to
 *    the full in-app experience without a subscription, payment, or in-app
 *    currency, which must not require billing information or additional
 *    purchases from the reviewer. Provide a test account with an active
 *    subscription (...) or provide a way to bypass all payment gates in the
 *    Sign in details section of the Play Console."
 *
 * Google noemt twee wegen en de eerste bestaat hier niet: deze app heeft geen
 * accounts en geen inlog, dus er valt geen testaccount van te maken. Blijft de
 * tweede over, en dit bestand is die tweede.
 *
 * ## Waarom het niet anders kon
 *
 * Drie andere wegen zijn nagelopen en alle drie lopen dood:
 *
 *   - **Licentietests.** Werken alleen voor Google-accounts die je zelf in de
 *     console opgeeft. Het account van de beoordelaar is onbekend. Dit stond
 *     tot vandaag in `docs/PLAY.md` als het antwoord, en het is precies waarom
 *     die inzending is afgewezen: de instructie was onuitvoerbaar op de dag
 *     dat hij geschreven werd.
 *   - **Een Play-promocode.** Die geeft een gratis proefperiode, geen gratis
 *     abonnement. Google's eigen documentatie: *"After the user redeems the
 *     code, they still need to purchase the subscription with the code
 *     applied. A valid form of payment is required."* Dat is letterlijk de
 *     "billing information" die de afwijzing verbiedt.
 *   - **Een aparte beoordelaarsbouw.** Dan beoordeelt Google een andere app
 *     dan er in de winkel komt, en dat is zelf een overtreding.
 *
 * ## Waarom dit geen achterdeur is
 *
 * Een achterdeur is verborgen. Deze code staat voluit in het veld *Sign-in
 * details* van de Play Console en in `docs/PLAY.md`; Google weet hem, wij
 * weten hem, en hij doet precies wat daar staat. Dat is het verschil tussen
 * een omweg die gevraagd is en een die verzwegen wordt.
 *
 * ## Wat hij waard is, eerlijk gezegd
 *
 * Hij reist mee in de bundel, dus wie een app-bestand uitpakt kan hem vinden.
 * Dat is niet te voorkomen en het project weet dat al: `docs/BESCHERMING.md`
 * zegt dat je kopiëren niet tegenhoudt maar onaantrekkelijk maakt, en
 * `docs/PAYMENTS.md` noemt een slot dat meereist "wrijving tegen de makkelijke
 * weg, geen slot". Dat geldt hier net zo goed. Wat het wél is: niet te raden,
 * nergens gepubliceerd behalve in een console waar alleen Google en de
 * accounthouder bij kunnen, en te vervangen bij elke volgende release.
 *
 * Verandert hij, dan moet `docs/PLAY.md` mee én het veld in de console.
 * `src/site/beoordelaarscode.test.ts` legt die twee naast elkaar, want uit de
 * pas lopen is precies de fout die deze afwijzing heeft veroorzaakt.
 */

/**
 * De code zelf — van de schijf van wie bouwt, niet uit dit bestand.
 *
 * Deze repository is openbaar. Een code die hier letterlijk zou staan is met
 * één zoekopdracht op GitHub te vinden en staat voor altijd in de
 * geschiedenis; dan is het geen wrijving meer maar een gratis cursus voor wie
 * zoekt. Daarom staat hij in `~/Documents/Darijaforkids-sleutel/reviewcode.txt`
 * — naast de ondertekensleutel en `play-api.json` — en leest `vite.config.ts`
 * hem daar bij het bouwen in.
 *
 * In de bundel komt hij alsnog terecht, en dat is onvermijdelijk: de app
 * vergelijkt hem offline, zonder server. Wie een app-bestand uitpakt vindt hem
 * dus. Dat is dezelfde afweging die `docs/BESCHERMING.md` eerder maakte over
 * de e-boeken, en het verschil met een openbare repository is het verschil
 * tussen zoeken en vinden.
 *
 * Leeg betekent: er was geen bestand. Dan werkt er geen enkele code, en dat is
 * met opzet — zie `isBeoordelaarsCode` hieronder.
 */
export const BEOORDELAARSCODE: string = import.meta.env.VITE_REVIEWCODE ?? ''

/**
 * Is dit de code? Mild in wat hij accepteert, behalve in één ding.
 *
 * Hoofdletters en kleine letters doen er niet toe, en streepjes en spaties
 * worden weggelaten voor de vergelijking. Een beoordelaar die hem uit een
 * tekstveld overtypt mag niet stuklopen op een streepje dat hij vergeet, en
 * een vergelijking die daarop struikelt levert dezelfde afwijzing nog een keer
 * op.
 *
 * Maar een lége code opent niets, en die regel is het belangrijkste in dit
 * bestand. Zonder hem zou een bouw zónder `reviewcode.txt` een app opleveren
 * waarin een leeg veld plus de knop de hele cursus openzet — bij iedereen.
 * Een vergeten bestand mag een beoordeling kosten; het mag nooit het product
 * kosten.
 */
const kaal = (s: string): string => s.replace(/[\s-]/g, '').toUpperCase()

export const isBeoordelaarsCode = (ingevoerd: string | null | undefined): boolean => {
  const echt = kaal(BEOORDELAARSCODE)
  if (echt.length < 12) return false
  return typeof ingevoerd === 'string' && kaal(ingevoerd) === echt
}
