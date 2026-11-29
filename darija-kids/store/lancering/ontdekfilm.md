# De film over schrijven, geschiedenis en inspreken

Gemaakt op 29 november met `npm run ontdekfilm`. Drie schermen, 18,8 seconden,
vierkant voor de feed en verhaal voor stories. De muziek komt uit de app zelf:
hijaz op D over een darbuka, dezelfde instrumenten die een kind na een les
hoort.

**Waarom juist deze drie.** Schrijven met je vinger, de geschiedeniskaart die
zichzelf tekent, en jezelf opnemen en terugluisteren zijn alle drie beweging of
geluid. Daarom staan ze op geen enkele winkelafbeelding — die zijn stil. Wie de
app alleen uit de winkel kent, weet niet dat ze bestaan.

**Het getal in de teksten hieronder is `[WEKEN]`, geen cijfer.** Draai
`npm run aftellen` op de dag dat je plakt en vul in wat eruit komt. Op
29 november was dat 30, tot 1 juli 2027.

**Over "200 families".** Het eerdere Franse bericht zei *plus de 200 familles*.
Wat telbaar is, is downloads en niet gezinnen: op 22 november stonden er 216
eerste downloads bij Apple plus de Play-installaties. Hieronder staat daarom
*téléchargements*. Wil je de oude formulering aanhouden voor de herkenning, dan
is dat jouw keuze — maar dit is de versie die je kunt navertellen.

## Nederlands — Facebook

> ☀️ Nog [WEKEN] weken tot de zomervakantie.
>
> Drie dingen die je op een schermafdruk niet ziet:
>
> ✍️ Je kind schrijft de letter zélf, met de vinger, van rechts naar links.
> 📜 Na elke toets een kaart uit de geschiedenis, die zichzelf tekent.
> 🎤 Het spreekt het woord in en hoort zichzelf terug.
>
> Geen filmpjes kijken: schrijven, praten, antwoorden.
>
> 🍎 iPhone: https://apps.apple.com/app/id6813964474
> 🤖 Android: https://play.google.com/store/apps/details?id=app.darijaforkids.learn&referrer=utm_source%3Dfacebook%26utm_medium%3Dgroep%26utm_campaign%3Dfb-nl
> 💬 Ons WhatsApp-kanaal: https://whatsapp.com/channel/0029VbD7rT99Gv7NHDpzhm2S
>
> Samen leren, samen verbinden ❤️

## Frans — Facebook

> ☀️ Encore [WEKEN] semaines avant les grandes vacances.
>
> Trois choses qu'une capture d'écran ne montre pas :
>
> ✍️ Votre enfant écrit la lettre lui-même, au doigt, de droite à gauche.
> 📜 Après chaque test, une carte d'histoire qui se dessine toute seule.
> 🎤 Il enregistre le mot et s'écoute.
>
> Pas de vidéos à regarder : il écrit, il parle, il répond.
>
> Plus de 250 téléchargements depuis le lancement.
>
> 🍎 iPhone : https://apps.apple.com/app/id6813964474
> 🤖 Android : https://play.google.com/store/apps/details?id=app.darijaforkids.learn&referrer=utm_source%3Dfacebook%26utm_medium%3Dgroep%26utm_campaign%3Dfb-fr
> 💬 Notre chaîne WhatsApp en français : https://whatsapp.com/channel/0029VbDpt9XBA1exBp7PSb45
>
> Apprenons ensemble, créons des liens ! ❤️

## Duits — Facebook

Er is geen Duits WhatsApp-kanaal, dus die regel staat hier niet.

> ☀️ Noch [WEKEN] Wochen bis zu den Sommerferien.
>
> Drei Dinge, die ein Screenshot nicht zeigt:
>
> ✍️ Ihr Kind schreibt den Buchstaben selbst, mit dem Finger, von rechts nach links.
> 📜 Nach jedem Test eine Karte aus der Geschichte, die sich selbst zeichnet.
> 🎤 Es spricht das Wort ein und hört sich selbst.
>
> Keine Videos zum Zuschauen: schreiben, sprechen, antworten.
>
> 🍎 iPhone: https://apps.apple.com/app/id6813964474
> 🤖 Android: https://play.google.com/store/apps/details?id=app.darijaforkids.learn&referrer=utm_source%3Dfacebook%26utm_medium%3Dgroep%26utm_campaign%3Dfb-de
>
> Gemeinsam lernen, gemeinsam verbinden ❤️

## Welk bestand waarbij

| | |
|---|---|
| Facebook-feed | `store/video/<taal>/ontdekken-vierkant.mp4` — 1080×1080 |
| Stories en reels | `store/video/<taal>/ontdekken-verhaal.mp4` — 1080×1920 |

Talen: `nl`, `fr`, `de`, `es`, `it`, `en`. Staat er een taal nog niet, dan zet
`npm run ontdekfilm -- --lang es --shape vierkant` hem erbij.

De Apple-links zijn het gewone winkeladres zonder meting; de Play-links dragen
hun kanaal mee. Waarom dat zo is, staat in `npm run kanaallinks`.
