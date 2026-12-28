# H/FORM · Granskning av rörelser

## Ledvinklar, rörelsebanor och stöd

Återställningspunkten för den här genomgången är `5368cc2`. Den gäller de 76 profiler som kan spelas i 3D i `/app`. Biblioteksposter utan rörelseprofil och Form Coachs bedömning av inspelad video påverkas inte.

I Toes to bar pekade knäts gamla riktningsvektor framåt i rummet. När benet blev horisontellt försvann nästan hela projektionen och därefter bytte den riktning. Modellen visade ungefär 54° bakåtböjning vid stången. Nu följer knäets riktning benets båge. Bäcken och bröstkorg roterar runt en gemensam punkt i midjan. Knäna håller ungefär 5,5° böjning framåt. Greppen förblir på samma plats och båda fötterna når stången samtidigt.

- Stångövningar och pressar har fått stabilare armbågar, grepp och ytterlägen. I rodd ligger greppet framför bröstet. I muscle-up passerar axlarna stången innan utpressningen.
- Vid benlyft, L-sit, V-up och andra fria lägen följer foten underbenet. Vid framåtutfall och tåhävning ligger framfotens stödpunkt kvar när hälen lyfter. I plankor och armhävningar är handled, handflata och fingrar anpassade till underlaget.
- [OpenStax 9.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-5-types-of-body-movements) beskriver anatomiska rörelser. [CrossFit, The Strict Toes-To-Bar](https://www.crossfit.com/essentials/the-strict-toes-to-bar) är teknikreferensen för den kontrollerade varianten. Vinklar, avstånd och toleranser gäller den digitala modellen. Använd dem inte som individuella träningsmål.

### Kontrollresultat

| Kontroll | Omfattning | Resultat |
| --- | --- | --- |
| Leder och segment | 241 tidslägen per profil längs hela cykeln, 18 316 totalt | Testgränserna för böjriktning, vinklar, segmentlängder och rörelse mellan intilliggande lägen höll |
| Trianglar och golv | 61 lägen per profil, 4 636 totalt | Inga kvarvarande träffar i de testade paren efter omprov av de justerade profilerna |
| Rendering | Nio bilder per profil i Chromium med WebGL, 684 totalt | Granskade genom hela cykeln med extra front- och sidovy i vändläget |
| Användarflöde | Chromium vid 390 × 844 och 1366 × 900 med simulerade API-svar | Öppning i Exercises, tidsreglage, uppspelning och övningsbyte |

Kör `node --test tests/*.test.mjs` i projektroten. `tests/motion-kinematics.test.mjs` mäter den signerade vinkeln relativt bäckenet även när kroppen är uppochned. Det snabba testet följer skelettet utan att beräkna hudytan. `tests/guide.test.mjs` mäter bland annat de faktiska fotytornas avstånd till stången.

I `tools/motion-audit` körs `npm ci` och `npm test -- 60`. Triangelkontrollen använder den deformerade modellen och jämför utvalda kroppsdelar med varandra, utrustningen och golvet. Återgången speglar rörelsen till vändläget. Delade ledytor och vissa intilliggande delar undantas. Golvtestet har en tolerans på 0,005 modellenheter för avrundning. Stickprov kan missa kontakter mellan tidslägen.

Kör `python tools/motion-audit/render.py /workspace/motion-review` från projektroten med Chromium och Playwright för bildserierna. Flaggan `--update-covers` uppdaterar också övningsbilderna. Kontrollen omfattar inga fysiska telefoner, autentiserade Hevy-sessioner eller kliniska mätningar.

## Tidigare granskning av utrustning och kontaktytor

Utgångspunkt är `31d5423`. Versionen kan återställas i Git eller genom motsvarande Vercel-deploy. Kroppens nät, atlas och skelettdata är oförändrade. Ändringarna berör rörelsebanor, grepp, utrustning, material, övningsnamn och omslag. Uppdateringen av [glöden i Body](V4.3.22.md) påverkar hur befintliga träningsdata visas. Hevy-inloggningen, beräkningen av belastning och serverdata är oförändrade.

### Underlag och avgränsning

- [McKenzie m.fl. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9603242/) jämförde bänk-, stång- och ringdips hos 13 tränade män med rörelseanalys och EMG. Varianterna behåller egna stöd och banor. Studien fastställer ingen optimal vinkel för viktade dips.
- [Prinold och Bull 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4916995/) undersökte olika grepp vid pull-ups hos 11 deltagare. Grepp och armriktning behandlas separat. Urvalet ger inget stöd för individuella skadeprognoser.
- [Straub och Powers 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10987311/) beskriver hur bål, fotställning och djup samverkar i knäböj. [OpenStax 11.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs) och [11.6](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs) används som anatomisk referens.
- [PureGym](https://www.puregym.com/exercises/back/pull-up/assisted-pull-ups/) beskriver bandet kring stången och stöd under foten. [Rogue](https://www.roguefitness.com/rogue-dip-belt) visar bälte med kedja och fästen. Dessa är praktiska utrustningsreferenser. Mått och avstånd har anpassats till H/FORM:s kropp. Bandets kraft och viktens pendelrörelse simuleras inte.
- Hevys katalog skiljer på Pull Up (Band) och Pull Up (Assisted). Endast bandvarianten kopplas till bandanimationen. Bröst- och tricepsdips med vikt har olika muskelmarkeringar. Glöden är en illustration av muskelgrupper, ingen mätning av muskelaktivitet.

Triangeltestet hittade inga skärningar i de undersökta paren vid 4 636 prov för 76 rörelseprofiler. Bildgranskningen omfattade sju lägen per profil från tre kameravinklar. För varje profil jämförde vi också alla positioner på kroppsytan vid start och slut samt vid 25 och 75 procent av cykeln. Den största avvikelsen per koordinat var cirka 0,00417 modellenheter. Mellanlagringen avrundar till närmaste 1/120 enhet.
