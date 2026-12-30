# Form Coach · lokala mätningar

## Testa utan kamerabehörighet

Öppna `/app/motion?demo=squat` eller `/app/motion?demo=1` i förhandsversionen. Välj **Review this moment** för att pausa vid den utpekade vändningen. Tidslinjen visar motsvarande händelse. **Advanced** öppnar bland annat ledvinklar, täckning och tider. Demo bygger på konstruerade rörelser.

En fristående HTML för granskning skapas med `python3 tools/coach-offline.py /tmp/Coach.html`. Filen har samma mätregler och samma resultatvy. Den innehåller även en planka med avbrott. Den behöver ingen modellhämtning, kamera eller Hevy-session. Kameran och filinläsningen är avstängda i denna kopia.

| Situation | Förväntad observation | Granska vid |
| --- | --- | --- |
| Knäböj | Fem räknade och fem möjliga delrepetitioner. Första korta rörelsen visar cirka 36° utslag mot cirka 89° i en typisk räknad rörelse. | 0:11,0 |
| Armhävning | Tre räknade. Höften hamnar nedanför den synliga linjen under andra repetitionen. | 0:04,5 |
| Planka i den fristående demon | Två intervall med en lucka. Tiden vid förlorad spårning hålls utanför. | 0:03,9 |

## Beräkning och osäkerhet

- `public/motion-v4322.html` läser videon och väljer synlig sida. Tid kommer från videon vid import och från förfluten inspelningstid vid liveanalys. Ledpunkter med låg synlighet eller närvaro maskeras. Filtrering tar hänsyn till tiden mellan prov. Konflikt mellan två jämförbara sidor används som en osäkerhetssignal. En ensam sidokamera ger begränsat underlag för att bedöma symmetri.
- `public/coach-counter.mjs` följer en rörelse från utgångsläge via vändning till återgång. Strict bar muscle-up har en egen följd från häng till stöd. Räknaren söker stöd i fler än ett prov. En utebliven återgång avslutar ingen repetition. Möjliga delreps med en synlig återgång redovisas separat. Ingen generell regel kan avgöra om en kort rörelse var avsiktlig.
- Vid statiskt arbete godtas intervall från 0,5 s. Kroppslägets utträdesgräns har tre graders marginal efter att tidtagningen börjat. Tydligt förlorad spårning eller avvikande position avslutar intervallet. En provlucka över 0,38 s bryter en pågående rörelse. Nästa mätning behöver uppfylla ingångskravet igen.
- Tiden i position är summan av intervallen. Tidsspannet omfattar även pauser mellan dem. Bästa tid är det längsta enskilda intervallet. Spridning visar skillnaden mellan 90:e och 10:e percentilen av den följda vinkeln i längsta intervallet när minst åtta mätningar med samma referens finns. Måttet beskriver bildens rörelse och påverkas även av kameraskakning.
- `public/coach-feedback.mjs` väljer ett råd med hänsyn till mätningskvalitet och övning. Under 70 procent tidsmässig täckning ges råd om inspelningen. Avbrutna repetitioner används inte för att dra slutsatser om hela setet. Vid tillräckligt underlag jämförs representativa tidiga och sena repetitioner. Rapporten anger vilka som jämförs, när observationen gjordes och vad som inte gick att mäta. En skillnad i rörelsetempo räcker inte för att påstå utmattning.
- Position för handled i bänkpress jämförs bara om samma sida kunde följas vid vändningarna och avståndet mellan höft och axel var mätbart. Stången mäts inte. Knäböj behåller sin egen kontroll av överkropp, knävinkel, höft och fot. Vid växling mellan fotled och knä som referens för planka utelämnas spridningen av kroppsvinkeln.
- Alla tids-, vinkel- och täckningsgränser är experimentella produktval. Ett detekterat rörelsemönster avgör varken tävlingsstandard, säker belastning eller skada. Rapporter sparas bara efter användarens val. Lokalt sparade rapporter kan ses av andra som använder samma webbläsarprofil.

## Källor och räckvidd

[MediaPipe Pose Landmarker för webb](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker?tab=Web) beskriver indata, tidstämplad inferens och tolkning av landmärken. Den normala appen hämtar SDK och modell vid behov. Lokal analys kräver därför nät vid första modellhämtningen. Det finns ingen ny extern analystjänst.

[Uhlrich m.fl. 2023, OpenCap](https://doi.org/10.1371/journal.pcbi.1011462) beskriver mätning och validering med flera synkroniserade kameror och en biomekanisk modell. H/FORM använder här en enskild tvådimensionell vy. Studiens noggrannhet för rörelse och kraft kan inte överföras till denna app.

[Rörelsebeskrivningen för strict bar muscle-up](https://www.crossfit.com/essentials/the-strict-bar-muscle-up) beskriver häng, drag, övergång till dip och stöd. [Back squat](https://www.crossfit.com/essentials/the-back-squat) beskriver vägen från stående till knäböj och tillbaka. Dessa är rörelsereferenser. H/FORM saknar mätning av stångkontakt och kan inte bekräfta strikt teknik eller specifikt djup. Länkarna till ACE i två befintliga profiler gav HTTP 403 vid automatisk hämtning och användes inte som underlag för nya trösklar.

## Testa från repots rot

```sh
node tools/coach-audit.mjs 3edc482
node tools/coach-audit.mjs
node --test tests/*.test.mjs
python3 tools/coach-review.py /tmp/coach-review
python3 tools/mobile-coach.py /tmp/coach-review
```

Jämförelsen mot 3edc482 kräver Git-historiken. Den fristående källkodsfilen kan köra den nya motorn. Webbläsarproven använder Playwright, Chromium och för videoprovet även ffmpeg. Inga användarpass behövs.

| Prov | 3edc482 | Nya räknaren |
| --- | --- | --- |
| Rätt antal vid två cykler, sju övningar, 5–30 Hz | 497 av 504 | 504 av 504 |
| Rätt antal vid tre cykler med spegling, brus och varierande provtid | 70 av 70 | 70 av 70 |
| En avvikande vinkel mitt i en kort rörelse | 1 rep | 0 reps |
| Falsk återgång mitt i en rep | 2 reps | 1 rep |
| Grund knäböj med återgång | 1 rep | 0 reps och 1 möjlig delrep |
| Planka med kort spårningsbortfall | 2,3 s i ett intervall | 2 × 1,0 s |

Matrisen med två cykler användes under utvecklingen. De extra 70 serierna kördes med en fast frösekvens och konstruerade koordinater. Ingetdera provet mäter modellens träffsäkerhet på träningsfilmer.

I webbläsaren avkodades ett lokalt fyrasekunders WebM-klipp med simulerade positioner och åtta saknade observationer av 48. Det gav 3,9 s från första till sista observation, 3,2 s i position och längsta intervall 1,8 s avrundat. Kontrollera mot manuellt annoterade videor, flera kroppsproportioner, kameravinklar och fysiska enheter innan nivåer eller utbud ändras.
