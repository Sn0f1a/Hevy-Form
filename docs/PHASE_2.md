# H/FORM 4.3.25 · Kropp och rörelser

Baslinjen för 3D är 4.3.24, commit fede114. Arbetet gjordes på feature/body-surface. Gamla filer och den kompletta originalmodellen finns kvar. Inga ändringar av inloggning, synk, behörigheter, databas eller privata träningsuppgifter ingår. Appens urval, muskelroller, viktplaner och fem flikar är oförändrade.

## Vad som orsakade hålet

Överarmen delades upp i separata ytor. Några trianglar sorterades bort efter första hörnets höjd och angränsande ytor stängdes med överlappande lock. När samma geometriska punkt räknades en gång per UV-ö hittades också dubblerade hörn. Efter sammanräkning av UV-kopior hade 134 kanter bara en angränsande triangel och 352 kanter fyra. I ett häng gick det att se bakgrunden genom biceps.

Nu används modellens sammanhängande yta även i rörelse. Den har 50 002 unika hörn, 150 000 kanter och 100 000 trianglar. Varje kant delas av två trianglar med motsatt kantriktning. Det tidigare rörelsenätet hade 108 880 trianglar. Rendering av framsidor är kvar. En separat kontroll behövs för att upptäcka om två delar av en sluten yta skär varandra.

Axelns två lägen beräknas i förväg på det sammanbundna nätet. När armen lyfts eller sträcks framåt blandas lägena i bröstkorgens koordinater. Armbåge och handled roterar runt respektive led. Positioner och normaler förs över till alla texturkopior. Skulderbladets inverkan är en approximation. Mjukdelarnas form är anpassad för illustrationen.

## Detaljer

- Vid Commando pull-up går kroppen upp på ena sidan av stången. Justerad armbågsriktning och två lokala korrigeringar av mjukdelarna minskar vecken. Underarmsstöd i planka ligger nu på 6,90 cm i riggen. Justeringen från första delmålets 6,76 cm kom efter att utjämningen runt armbågen ändrats.
- Etiketter och fiberriktningar för serratus och mediala lår genereras i samma tabell som används för glöd och pekning. Etiketterna följer hudytan. Serratus och det korta bicepshuvudet ligger på olika sidor av gränsen mellan bröstkorg och arm. De är inte två fristående solida muskler. Fyra synliga flikar visar en del av serratus. Separata benkonturer valdes bort för att behålla det mjuka uttrycket.
- Ansiktsform, käke, näsa, ögonparti och öron justeras på den befintliga ytan. Tårna har individuella dalar, fotvalvet är högre och hälen rundare. Handens fingrar har olika tjocklek, böjning och knogar. Placeringen i Diamond push-up och Sit-up med händer bakom huvudet ger fingrarna plats. Handflatan och fotleden behåller sin grundform.
- Kabelstationens centrala magasin har en sprint mot användaren och två styrstänger som löper i hål i plattorna. Stängerna är infästa i ett tvärstycke bakom trissans rörelseplan. De två curlvarianterna har kvar samma utväxling och viktval. Detta är en illustration, ingen konstruktionsritning.

## Prestanda och avvägningar

| Modellresurs | 4.3.24 | 4.3.25 |
| --- | ---: | ---: |
| Grundyta | 2 099 763 B | 2 099 763 B |
| Muskelkarta | 2 711 362 B | 2 763 487 B |
| Rörelsedata inkl. axlar | 4 369 774 B | 3 304 008 B |
| Summa vid öppnad övning | 9 180 899 B | 8 167 258 B |

Storlekar på disk före ytterligare HTTP-komprimering, utan JS och förhandsbilder. Rörelsedelen är 24,4 procent mindre. Totalt minskar dessa resurser med 11,0 procent. Den statiska kartan blir 52 125 byte större. I moderna webbläsare laddas rörelsedata och axeldata först vid behov för övningar. Enheter utan DecompressionStream använder fortfarande originalfilen på 15 450 348 byte samt karta och axeldata.

Kartan är 3 072 × 3 072. RGBA kräver cirka 36 MiB för en okomprimerad kopia. De två CPU-tabellerna för pekning kräver ytterligare 18 MiB. Detta är inte en mätning av processens toppminne. Ingen extra textur för normaler eller ny detaljnivå infördes. Ytans relief kommer från befintlig shader. En förenklad modell skulle kräva att valbara ytor och leder kontrolleras på nytt vid byte av detaljnivå. I den låsta scenen gav häng 14 ritanrop och 104 192 trianglar inklusive utrustning. I kroppskartan gav samma räknare 12 anrop och 204 040 trianglar inklusive djuppass och fingrar.

| CPU ms per beräknad pose efter uppvärmning | 4.3.24 | 4.3.25 |
| --- | ---: | ---: |
| Bodyweight squat | 1,98 | 4,71 |
| Pull-up | 1,44 | 4,18 |
| Reverse crunch | 1,81 | 5,65 |
| Standing calf raise | 1,81 | 5,63 |

Node på Linux, median av tre omgångar med 60 poser per profil. Prov på 4.3.25 under samtidig lokal testning. De tillkommande beräkningarna för axlar och normaler kostar CPU. Detta mått inkluderar inte grafik, layout eller tid till första bild. Första genomgången av en rörelse med kall cache kan vara betydligt dyrare. Gör en separat enhetsmätning vid fas 3. Bevara resultatet som jämförelse inför optimering av tidsåtgång och minne.

## Reproduktion

Kör från projektroten. De fristående triangeltesterna använder låsta beroenden i tools/motion-audit. Python-skripten för webbläsare behöver Playwright och Chromium. Beräkningen av ankare använder NumPy och SciPy. Muskelkartan byggs med NumPy och Pillow.

```sh
node --test tests/*.test.mjs
npm ci --prefix tools/motion-audit
node tools/motion-audit/digits.mjs
node tools/motion-audit/audit.mjs 8
HF_AUDIT_LOADS=1 node tools/motion-audit/audit.mjs 8
HF_FOLD_STEPS=60 node tools/motion-audit/folds.mjs 'Commando pull-up'
node tools/motion-audit/benchmark.mjs
python3 tools/motion-audit/detail.py /tmp/details
python3 tools/motion-audit/render.py /tmp/renders
node tools/motion-audit/gallery.mjs /tmp/renders /tmp/gallery.html
python3 tools/ui-smoke.py /tmp/interface
```

Jämför med motsvarande bilder tagna mot baslinjen via `python3 tools/motion-audit/comparison.py /tmp/before /tmp/details /tmp/comparison.html`. Förberedda tillgångar ligger i public/assets. Verktyget shoulders.py regenererar ankare och uppdaterar filnamnen. tissue.py skriver en ny tabell och skriver ut sökvägen. Vid regenerering ska även graphics.atlas uppdateras och kontrollerna köras igen.

## Belägg och begränsningar

[OpenStax Anatomy and Physiology 2e, 11.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs) beskriver serratus från övre revben till skulderbladets mediala kant samt biceps infästningar. [Avsnitt 11.6](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs) beskriver gracilis och adduktorerna. Referenserna ger anatomisk vägledning. Form, lokal deformation, antalet synliga muskelflikar och alla millimetermått är designval för modellen.

Triangeltestet jämför utvalda kroppsdelar och redskap vid diskreta tidpunkter. De flesta rörelser är symmetriska över tid och kontrolleras till vändläget. Walking lunge kontrolleras över hela cykeln. En separat kontroll undersöker överarmarnas och axlarnas egna veck på båda sidor. Vid 61 prov i Commando pull-up återstår två tidpunkter med lokala skärningar i höger överarm, prov 8 och 25 räknat från noll. Det är inte ett öppet hål. Exakt kontakt i varje mellanbild, biomekanisk giltighet för en viss person och prestanda på fysisk telefon är inte styrkta. Se QA_CHECKLIST.md för vad som har testats.
