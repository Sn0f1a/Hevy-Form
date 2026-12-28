# H/FORM · Granskning av rörelser

Utgångspunkt är `31d5423`. Versionen kan återställas i Git eller genom motsvarande Vercel-deploy. Kroppens nät, atlas och skelettdata är oförändrade. Ändringarna berör rörelsebanor, grepp, utrustning, material, övningsnamn och omslag. Uppdateringen av [glöden i Body](V4.3.22.md) påverkar hur befintliga träningsdata visas. Hevy-inloggningen, beräkningen av belastning och serverdata är oförändrade.

## Underlag och avgränsning

- [McKenzie m.fl. 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9603242/) jämförde bänk-, stång- och ringdips hos 13 tränade män med rörelseanalys och EMG. Varianterna behåller egna stöd och banor. Studien fastställer ingen optimal vinkel för viktade dips.
- [Prinold och Bull 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4916995/) undersökte olika grepp vid pull-ups hos 11 deltagare. Grepp och armriktning behandlas separat. Urvalet ger inget stöd för individuella skadeprognoser.
- [Straub och Powers 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10987311/) beskriver hur bål, fotställning och djup samverkar i knäböj. [OpenStax 11.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs) och [11.6](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs) används som anatomisk referens.
- [PureGym](https://www.puregym.com/exercises/back/pull-up/assisted-pull-ups/) beskriver bandet kring stången och stöd under foten. [Rogue](https://www.roguefitness.com/rogue-dip-belt) visar bälte med kedja och fästen. Dessa är praktiska utrustningsreferenser. Mått och avstånd har anpassats till H/FORM:s kropp. Bandets kraft och viktens pendelrörelse simuleras inte.
- Hevys katalog skiljer på Pull Up (Band) och Pull Up (Assisted). Endast bandvarianten kopplas till bandanimationen. Bröst- och tricepsdips med vikt har olika muskelmarkeringar. Glöden är en illustration av muskelgrupper, ingen mätning av muskelaktivitet.

## Reproducerbara kontroller

Triangeltestet hittade inga skärningar i de undersökta paren vid 4 636 prov för 76 rörelseprofiler. Bildgranskningen omfattade sju lägen per profil från tre kameravinklar. För varje profil jämförde vi också alla positioner på kroppsytan vid start och slut samt vid 25 och 75 procent av cykeln. Den största avvikelsen per koordinat var cirka 0,00417 modellenheter. Mellanlagringen avrundar till närmaste 1/120 enhet.

Kör `node --test tests/*.test.mjs` i projektroten. För triangeltester, kör `npm ci` och `npm test -- 60` i `tools/motion-audit`. Det testar 61 tidslägen från start till vändpunkt per profil. Returen använder samma bana i omvänd ordning. Testet jämför utrustning med kroppen samt utvalda kroppsdelar med varandra. Angränsande leder och delade ytor vid axelfästet måste överlappa i denna rigg och undantas. Resultatet är ett stickprov. Det utesluter inte alla fel mellan bildrutor.

Kör `python tools/motion-audit/render.py /workspace/motion-review` med Chromium och Playwright för bildserier i sju lägen inklusive återgången. Flaggan `--update-covers` uppdaterar också övningsbilderna. Kontrollera mobil och dator samt en fysisk telefon innan slutlig bedömning. En numerisk kontroll ersätter inte visuell granskning.
