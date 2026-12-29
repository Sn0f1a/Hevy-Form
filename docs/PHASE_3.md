# Mobil och prestanda · 4.3.26

Jämförelse mot 64e949f med tools/mobile-bench.py. En körning per version, Chromium med SwiftShader på Linux, 390 × 844, reducerad rörelse, 180 ms fördröjning per simulerad historikhämtning. Samma öppna dokument. Varje vy öppnas två gånger. Body öppnas efter Pull-up, så dess första öppning har redan laddade gemensamma resurser.

| Mått | 4.3.25 | 4.3.26 |
| --- | ---: | ---: |
| Första Pull-up, resurser klara | 935 ms | 583 ms |
| Första Pull-up, uppmätta WebGL-anrop för shaderprogram | 122 ms | 169 ms |
| Första Pull-up, första renderingsanrop klart | 2 345 ms | 1 815 ms |
| Första Pull-up, två bildrutor efter anropet | 2 998 ms | 2 330 ms |
| Andra Pull-up, två bildrutor efter anropet | 277 ms | 276 ms |
| Andra Pull-up i paus, loopanrop på 600 ms | 37 | 0 |
| Första Body, sammanfattning i DOM | 3 811 ms | 2 250 ms |
| Andra Body, sammanfattning i DOM | 2 382 ms | 10 ms |
| Andra Body, anrop till historik-API | 2 | 0 |
| Andra Body, två bildrutor efter anropet | 1 088 ms | 627 ms |

Två requestAnimationFrame efter första renderingsanropet uppskattar presentationen. Måttet inkluderar väntetid och visar inte när en fysisk skärm uppdaterades. DOM-målet på 200 ms uppnåddes för cachad text i detta prov. Den fullständiga 3D-vyn tog längre tid. Ett enstaka prov kan inte fastställa typisk förbättring, stabila 60 FPS eller lägre energiförbrukning. En kvarvarande lokal HTTP-överföring avbröts när testwebbläsaren stängdes efter sista mätningen. Testet avslutades med kod 0.

## Synkning och begränsningar

Hevy-anropen läser sidindelade övningsmallar och pass. Vid återgång med aktiv session jämförs första sidan. Om den ändrats läses berört tidsintervall om. Äldre ändringar kan dröja tills en fullständig uppdatering görs vid nästa läsning efter fem minuter eller manuellt. Ingen bakgrundspollning när appen ligger dold. Data försvinner vid utloggning och överlever inte en full omladdning. Inget skrivs till Hevy.

## Coach

Lokal analys av högst en ny videoram var 80 ms under inspelning. Tidtagningen kan fortsätta medan tracking saknas. Mer än en halv sekund utan nytt analysresultat ger pausad tracking. Samma analyskriterier och högst tre minuters inspelning som tidigare. En avbruten flik kan stängas helt av operativsystemet innan ett lokalt klipp hinner skapas.

- [Screen Wake Lock API](https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API)
- [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)
- [Hevy API](https://api.hevyapp.com/docs/)
