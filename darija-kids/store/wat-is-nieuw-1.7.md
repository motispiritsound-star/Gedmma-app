# Wat is er nieuw — versie 1.7

De tekst die per taal in Play Console en App Store Connect bij een release
gevraagd wordt. Play staat 500 tekens toe per taal, Apple 4000.
`winkelnieuws.test.ts` telt ze bij elke testronde na.

Bij Play is dit **versiecode 12**. Bij Apple nog niets: daar staat 1.5, en de
Paid Applications Schedule is nog niet getekend.

> **Waarom 1.7 dezelfde tekst draagt als 1.6.** Versie 1.6 is op 8 december
> door Google afgewezen en heeft dus nooit één gebruiker bereikt. Voor wie de
> app heeft is het nieuws nog steeds hetzelfde nieuws: het gratis deel is eruit
> en afgeronde lessen blijven open. Een releasetekst beschrijft wat een
> gebruiker merkt, niet hoeveel inzendingen het heeft gekost.
>
> Wat er tussen 1.6 en 1.7 is veranderd, merkt alleen een winkelbeoordelaar: er
> is een code waarmee hij langs de betaalmuur komt, want zonder die code kwam
> hij de app niet in en kon hij hem niet beoordelen. Zie
> `src/engine/beoordelaar.ts` en `docs/PLAY.md` onder *App-toegang*. Dat hoort
> niet in dit veld: het is geen nieuws voor een ouder.

Een versiecode die ooit is geüpload kan niet opnieuw. 11 is verbruikt aan de
afgewezen inzending, dus 1.7 is versiecode 12.

## nl-NL

De cursus is nu één abonnement: er zijn geen gratis lessen meer, en na het
betalen gaat alles in één keer open, niet in porties. Lessen die je al had
afgerond, blijven open. Die raak je niet kwijt.

## fr-FR

Le cours est désormais un seul abonnement : il n’y a plus de leçons gratuites,
et une fois payé, tout s’ouvre d’un coup, rien au compte-gouttes. Les leçons
que tu avais déjà terminées restent ouvertes. Tu ne les perds pas.

## de-DE

Der Kurs ist jetzt ein Abo: kostenlose Lektionen gibt es nicht mehr, und nach
dem Bezahlen steht alles auf einmal offen, nichts in Häppchen. Lektionen, die
du schon fertig hattest, bleiben offen. Die verlierst du nicht.

## es-ES

El curso es ahora una sola suscripción: ya no hay lecciones gratis, y después
de pagar todo se abre de una vez, nada a cuentagotas. Las lecciones que ya
habías terminado siguen abiertas. Esas no las pierdes.

## it-IT

Il corso è ora un unico abbonamento: non ci sono più lezioni gratuite e, dopo
il pagamento, si apre tutto in una volta sola, niente col contagocce. Le
lezioni che avevi già finito restano aperte. Quelle non le perdi.

## en-US

The course is now one subscription: there are no free lessons any more, and
once you pay everything opens in one go, nothing drip-fed. Lessons you had
already finished stay open. You do not lose those.
