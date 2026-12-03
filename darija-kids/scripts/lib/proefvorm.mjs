/**
 * Wat een abonnementsaanbieding van Google Play te zeggen heeft.
 *
 * Apart van `play-proef.mjs` omdat dat bestand bij het starten meteen inlogt:
 * wie alleen wil nareken hoe een aanbieding gelezen wordt, zou dan een sleutel
 * en een internetverbinding nodig hebben. Het ophalen is niet na te rekenen,
 * het lezen wel — en daar zit het soort fout in dat je niet ziet, want een
 * verkeerd gelezen aanbieding ziet er in de uitvoer prima uit.
 *
 * De vorm komt uit de Android Publisher API v3, `SubscriptionOffer`:
 * een aanbieding heeft `phases`, en elke fase heeft per regio een
 * `RegionalSubscriptionOfferPhaseConfig` met daarin `free`, `price`,
 * `absoluteDiscount` of `relativeDiscount`. Daarnaast staat
 * `otherRegionsConfig` voor alles wat niet apart geregeld is.
 */

/**
 * Is dit een gratis proefperiode?
 *
 * Aan `free` te zien en niet aan de naam. `proef-jaar` en `proef-maand` heten
 * zo omdat iemand ze zo genoemd heeft; een volgende aanbieding kan anders
 * heten en toch gratis zijn, en een aanbieding die `proef` heet kan een
 * korting zijn. Wat de koper merkt is `free`.
 *
 * Let op `!== undefined` en niet op waarheid: `free` is in deze API een leeg
 * object (`{}`), en dat is in JavaScript waar — maar een veld dat er niet is,
 * is `undefined`. Met een gewone waarheidscontrole zou het goed gaan en met
 * `=== true` nooit.
 */
export const isProef = (aanbieding) =>
  (aanbieding?.phases ?? []).some(
    (f) =>
      (f?.regionalConfigs ?? []).some((r) => r?.free !== undefined) ||
      f?.otherRegionsConfig?.free !== undefined,
  )

/**
 * Eén fase als leesbare regel: `P3D GRATIS`, `P1Y EUR 29.99`.
 *
 * De duur komt als ISO 8601-duur uit de API en blijft zo staan: `P3D` is
 * korter dan "3 dagen" en er is geen twijfel over wat er bedoeld wordt.
 * `units` is in deze API een string, want een bedrag past niet altijd in een
 * getal — vandaar `Number()` eromheen.
 */
export const faseRegel = (fase) => {
  const regio = fase?.regionalConfigs?.[0] ?? {}
  const anders = fase?.otherRegionsConfig ?? {}
  const gratis = regio.free !== undefined || anders.free !== undefined
  const bedrag = regio.price ? `${regio.price.currencyCode} ${Number(regio.price.units ?? 0).toFixed(2)}` : null
  const wat = gratis ? 'GRATIS' : (bedrag ?? 'korting')
  const herhaling = fase?.recurrenceCount ? ` ×${fase.recurrenceCount}` : ''
  return `${fase?.duration ?? '?'} ${wat}${herhaling}`
}
