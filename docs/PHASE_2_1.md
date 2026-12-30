# Fas 2.1 · Konstruktion och granskning

## Diagnos innan implementation

Referens b0e46b7, 4.3.27 på main och Vercel. Den statiska modellen är sluten efter sammanslagning av UV-kopior. Det räcker inte för att förhindra töjning. Tvärsnitt visar att bröstkorgens sida och överarm redan möts cirka 20 cm nedanför axelcentrum. Två intilliggande punkter kring x 18 och y 125 hamnar flera centimeter från varandra i häng. Axeltabellens utjämning utgår från en i huvudsak binär tillhörighet, och dess blandning skriver även över delar av armbågsrotationen. De längsta töjningarna finns alltså även med nästan raka armar. Vid höjning fördelas för mycket rörelse över vävnad som hör till rygg och överarm. UV-koordinaterna är fasta men huden de sitter på töjs. Några biceps- och bröstetiketter förekommer på fel sida om segmentgränsen. Armvecket roteras kring en sfärisk led utan egen kompression eller volymförändring för överarmens vävnader.

Huvudets tidigare yta har mycket glest fördelade punkter över läpparna och en nästan jämn öronplatta. Hjässan avslutas brant. Fotens tvärsnitt är fortfarande en enda sammanhängande ring 15,5 cm framför fotleden. De fyra gamla fårorna drar tillbaka framkanten och ger spetsar. Fingrarnas cirkulära tvärsnitt och glesa toppsegment ger styva avslut. Bäcken och tidigare användbara grepp skall vara referensområden.

## Arkitektur beslutad före geometri

1. Använd den slutna 4.3.27-ytan som registreringsunderlag för muskel-ID, UV, ben och tidigare godkända kontakter. Bygg en ny sammanhängande triangulering med egen topologi för huvud och framfötter, ny bindform för överkropp, armhålor och armar. Behåll bäckenets koordinater och dess lokala längdbegränsning. Bygg båda vyernas index, normala riktningar, längder, rörelsemappning och grafiska resurser i ett gemensamt offline-steg. Separata kroppar för Body och övningar riskerar olika träffytor.
2. Använd anatomiska tvärsnitt med tätare ringar vid läppar, ögon och tår. Sy mot den befintliga halsen och metatarsalregionen via ordnade randkanter. Varje tå ska ha egen distal volym och avrundad topp. Huvud, händer och fötter följer gemensamt skelett.
3. Separera överarmens och bröstkorgens lokala koordinater. Fördela lyft och framåtföring över skuldergördeln. Använd förberäknade deformationer och korrigeringar styrda av ledvinkeln. Biceps förkortas och buktar vid flexion. Triceps följer sträcksidan. Dubbelkvaternioner lämpar sig för vridning men kan inte ensamma lösa den hopvuxna armhålan. Återanvänd tvåbens-IK, gränser och kontaktmål. Välj lokala längd- och kontaktvillkor framför en dynamisk fysikmotor eftersom animationerna ska gå att spola och återge deterministiskt.
4. Behåll muskelhierarkin. Arbeta med vävnad på bindytan, gemensam färg- och träffkarta samt neutralt täckande material över bäckenet. Testa ID, sömmar, töjning, volym, lokala veck, vikter och redskap över rörelsecykler. Jämför samma ortografiska närbilder.
5. Behåll tvåstegsladdning med versionsmärkta komprimerade resurser. Ett byte till GLB med separat avkodare löser inte behovet av svetsade index, lokala ankare och atlas. Undvik att ladda animationstabeller i enbart Body. Mät kostnaden och använd den befintliga begränsningen av bildtäthet. Gör vågen sist enligt uppdraget.

## Underlag

- [OpenStax 7.2, skallen](https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull), [8.2, arm och hand](https://openstax.org/books/anatomy-and-physiology-2e/pages/8-2-bones-of-the-upper-limb), [8.4, fot](https://openstax.org/books/anatomy-and-physiology-2e/pages/8-4-bones-of-the-lower-limb) och [11.5, skuldergördel och överarm](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limb).
- [Kavan m.fl., dubbelkvaternioner](https://users.cs.utah.edu/~ladislav/dq/index.html) och [Müller m.fl., positionsbaserad dynamik](https://matthias-research.github.io/pages/publications/posBasedDyn.pdf). Modellens proportioner, kontakttoleranser och visuella respons är illustrativa val. Ingen mätning av faktisk muskelkraft.

## 2.1b · Mätning efter ombyggnad

Samma Node-skript och samma lokala maskin för båda versionerna. Varje mätning av processortid avser 60 poser per körning. De varma talen är medianen av tre upprepade körningar, i millisekunder per pose. Resultaten är inte bildfrekvenser.

| Övning | 4.3.27 första | 4.3.28 första | 4.3.27 varm | 4.3.28 varm |
| --- | ---: | ---: | ---: | ---: |
| Bodyweight squat | 57,33 | 84,94 | 4,24 | 10,29 |
| Pull-up | 5,56 | 10,32 | 4,86 | 10,56 |
| Reverse crunch | 55,71 | 65,86 | 6,17 | 8,46 |
| Standing calf raise | 37,02 | 29,48 | 4,81 | 7,36 |

Kvarvarande ArrayBuffer-minne efter explicit minnesstädning i Node var 47,30 MB mot tidigare 52,64 MB efter 61 knäböjslägen. Efter 120 lägen av Walking lunge var det 70,20 MB mot 76,77 MB. Interpolering fungerade i båda versionerna. Separat minne för JavaScript-objekt, texturer och GPU ingår inte.

En lokal körning per version i Chromium med SwiftShader, 390 × 844, simulerad touch och data, 180 ms fördröjning på API, begränsad förladdning och minskad rörelse. Pull-up öppnades först, därefter Body i samma dokument. Tiden gäller första anropet till renderaren. Två bildrutor redovisas också för att visa kostnaden efter det anropet.

| Vy | 4.3.27 första anrop / två bildrutor | 4.3.28 första anrop / två bildrutor |
| --- | ---: | ---: |
| Pull-up, första öppning | 1 923 / 3 650 ms | 2 719 / 4 449 ms |
| Pull-up, återbesök | 21 / 859 ms | 14 / 1 143 ms |
| Body, redan laddad modell | 469 / 2 647 ms | 952 / 3 243 ms |
| Body, återbesök | 21 / 1 778 ms | 17 / 846 ms |

Body hämtade workouts och templates en gång. Vid återbesök förekom inga nya hämtningar av dessa resurser. Det här är ett lokalt jämförelseprov med programvarurendering. Variationen är stor och resultatet säger inget säkert om en viss telefon. Den högre kostnaden per pose och längre tid till första visning motiverar separat optimering före produktion.

## Reproduktion

Kör från rotkatalogen. Börja med npm ci --prefix tools/motion-audit för BVH-verktygen. Närbilder och webbkontroller behöver Chromium och Python Playwright. Ange HF_REFERENCE till rotkatalogen för ett separat referensutcheck för samma kamera på den äldre modellen.

```sh
node --test tests/*.test.mjs
node tools/motion-audit/folds.mjs --bind
HF_FOLD_STEPS=4 node tools/motion-audit/folds.mjs --full --all
node tools/motion-audit/audit.mjs 8
HF_AUDIT_LOADS=1 node tools/motion-audit/audit.mjs 8
node tools/motion-audit/digits.mjs
node tools/anatomy/volume.mjs
node tools/anatomy/strain.mjs
node --expose-gc tools/anatomy/memory.mjs
node tools/motion-audit/benchmark.mjs
python3 tools/mobile-bench.py
python3 tools/motion-audit/playback.py /tmp/hform-check
python3 tools/motion-audit/detail.py /tmp/hform-after
python3 tools/motion-audit/offline.py /tmp/hform-review.html
```

Arbeta på utvecklingsgrenen vid ombyggnad. Kör tools/anatomy/build.py med NumPy och Pillow mot de sparade registreringsfilerna. Kör därefter node tools/motion-audit/framing.mjs vid ändrade rörelsebanor. Uppdatera miniatyrerna med python3 tools/motion-audit/render.py /tmp/hform-sheets --update-covers när den slutliga modellen är klar. Behåll de äldre resurserna för återställning.

## 2.1c · Kostnad vid första visning och återspelning

Lokalt A/B-prov mot 4.3.27 b0e46b7. Samma två virtuella processorkärnor, utan samtidig galleriinsamling. Den interaktiva koden i 623da02 ingick. Utväxlingen mellan minne och CPU syns först när en pose återanvänds.

| Rörelse | 4.3.27 första | 4.3.28c första | 4.3.27 sparad | 4.3.28c sparad |
| --- | ---: | ---: | ---: | ---: |
| Bodyweight squat | 63,26 | 96,25 | 9,37 | 2,18 |
| Pull-up | 7,25 | 25,50 | 5,12 | 2,00 |
| Reverse crunch | 62,42 | 80,57 | 6,12 | 2,03 |
| Standing calf raise | 32,06 | 43,71 | 5,64 | 1,98 |

Processortid i ms per pose via node tools/motion-audit/benchmark.mjs med respektive rotkatalog. Första 60 lägena och sedan medianen av tre upprepade genomgångar. Även det första varvet kan återanvända symmetriska lägen i den riktiga spelaren. Dessa tal säger inget om faktisk bildfrekvens, hur många lägen en mobil hinner lagra eller tid för grafikdrivrutinen. Särskilt den första knäböjen kan fortfarande hacka på en långsam enhet. Nästa optimering bör profilera ledveck och normaler innan beräkningsordningen ändras.

Node med exponerad minnesstädning gav 71,31 MB kvarvarande ArrayBuffer för riggen efter knäböj och 73,99 MB efter Walking lunge. Det är mer än i 2.1b. Interpolering fungerade efter både 61 och 120 prov. Bara den aktiva cykelns lagrade positioner och normaler har gränsen 48 MiB. I webbläsaren försvann två separata 3 072² bytekartor, totalt 18 MiB, samt en temporär läsning på 36 MiB. GPU-texturen och källbilden behövs fortfarande. Siffrorna kommer från olika miljöer och ska inte summeras till en uppskattad total minnesvinst.

### Första visning av Anatomy

HF_REPEATS=2 python3 tools/body-startup.py med sökväg till 4.3.27. Två omgångar i omvänd ordning på localhost, Chromium med SwiftShader, 390 × 844, tomt webbläsarsammanhang, simulerat utloggad, databesparing och reducerad rörelse. Tid från navigeringsstart för direktlänk och från klick via Home. Tider i ms.

| Version och väg | Förhandsbild i DOM | Första renderingsanrop avslutat | Två efterföljande bildrutor begärda och körda |
| --- | ---: | ---: | ---: |
| 4.3.27 direkt | 720–1 097 | 2 835–3 214 | 5 383–6 054 |
| 4.3.28c direkt | 694–1 028 | 2 501–4 057 | 4 295–5 290 |
| 4.3.27 via Home | 30–44 | 1 680–2 366 | 3 309–4 417 |
| 4.3.28c via Home | 28–57 | 1 760–2 914 | 3 438–6 372 |

Ett bildelement i DOM garanterar inte att bilden är avkodad. Två anrop till requestAnimationFrame är ett ungefärligt mått efter renderingsanropet. De bevisar inte exakt när användaren ser modellen. Underlaget är för litet och variationen för stor för att slå fast en förbättrad kallstart. Databesparing innebär också att 3D-motorn nu hämtas först när den behövs. Mät på verklig hårdvara innan produktionsbyte.

### Hur kontrollerna hänger ihop

Fas 2.1b testade den beräknade ytan och utrustningen. I 2.1c gav återspelning med enhetlig avrundning lokala skärningar i täta trianglar. Efter riktad precisionsändring gav 439 återspelade lägen och 32 lägen mellan sparade poser ingen träff. Galleriet visar kameravinklar och rörelsebanor. Det fångades under arbetet med lagringsprecisionen och är inte mätunderlag för avrundningen. Den fristående spelaren använder slutlig kod. Varken stationära bilder eller dessa geometriprov är medicinsk validering.
