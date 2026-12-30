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
