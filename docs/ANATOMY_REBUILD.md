# Reviderad 2.1 · Förstudie och konstruktionsbeslut

Utgångspunkt är 2025ad2. Detta dokument föregår första bygget. Behåll 4.3.28c körbar som referens för funktioner och jämförelser. Ingen import av den gamla kroppens punkter, konturer, skelett, registrering, UV, texturer eller deformationsdata till byggkedjan. Skapa egna tvärsnitt, anatomiska landmärken och fält i millimeter. Endast semantiken för 58 poster i 19 muskelgrupper, deras ordning, djup, namn och kopplingar ska följa med. Inga nya muskelgrupper.

## Underlag och avgränsning

* OpenStax Anatomy and Physiology 2e, [skallen](https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull), [arm och hand](https://openstax.org/books/anatomy-and-physiology-2e/pages/8-2-bones-of-the-upper-limb), [ben och fot](https://openstax.org/books/anatomy-and-physiology-2e/pages/8-4-bones-of-the-lower-limb), [rörelser](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-5-types-of-body-movements). Bygg kraniets volym även bakom örat, ögonhålor innanför okbågen, underkäksvinkel bakom hakan och en separat övergång under käken. Låt tumme och stortå ha två falanger. Övriga fingrar och tår har tre. Skapa ett högre medialt fotvalv och belastningsytor vid häl och framfot. Håll isär underarmsrotation och handlovsrörelser.
* OpenStax, [buk och thorax](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax), [skuldergördel och övre extremitet](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs) samt [bäcken och nedre extremitet](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs). Illustrationer och tabeller över ursprung, fäste och funktion styr regionernas riktning. [Hawaiʻi](https://pressbooks-dev.oer.hawaii.edu/anatomyandphysiology/chapter/muscles-of-the-pectoral-girdle-and-upper-limbs/) är ytterligare en version av samma lärobok, inte ett oberoende försök.
* Prinold & Bull, [Scapula kinematics of pull-up techniques](https://doi.org/10.1016/j.jsams.2015.08.002), [figurer och metoder](https://pmc.ncbi.nlm.nih.gov/articles/PMC4925892/). Fotografier bakifrån med tre grepp och kurvor under uppvägen. Elva träningsvana män, hudmonterad mätning. Rörelseplanet och skulderbladets framåt-/bakåtrörelse skiljer sig mellan grepp. Ingen universell 2 till 1-koppling, ingen extrapolering till säkerhetsgränser eller nedvägen.
* [Kavan m.fl. 2008](https://users.cs.utah.edu/~ladislav/dq/index.html) visar samma 3D-figur med linjär respektive dualkvaternionbaserad hudning. Särskilt tydlig skillnad under lyft arm. Volymbevarande kan också ge utbuktning. Testa lokalt vid axel och armbåge. [SMPL](https://smpl.is.tue.mpg.de/) separerar vilogeometri, ledstyrning och poseberoende korrektioner. Använd principen med egen kod och egna formkorrektioner. [OpenSim](https://simtk.org/projects/opensim) ger en referens för uppdelningen mellan biomekanisk modell och visning. Ingen extern kropp, tränad viktfil, kod eller studiespecifik bild distribueras.
* [Hevys officiella butiksbilder](https://play.google.com/store/apps/details?id=com.hevy&hl=en_US) visar bland annat en knäböj med nedtonad grå figur och lokal färg på låret. Ta med läsbarheten i miniatyr, välj H/FORMs grafit och lime. Hevys webbplats för illustrationer gav HTTP 403. Butiksbilderna räcker inte för att avgöra deras 3D-topologi, material eller plaggets transparens. Ingen kopiering eller extraktion av Hevys grafik. Figurens klädsel utformas självständigt.

### Proportionskontroll

[ANSUR II, Gordon m.fl., US Army 2012, publika tabeller i en extern spegel](https://github.com/senihberkay/US-Army-ANSUR-II/tree/da756f4cf2561eb049459232f5fe376f214f8c0a). För varje rad i respektive fil beräknades 1800 × mått / stature innan percentiler togs med linjär interpolation och avrundades till mm. Två militära urval, 4 082 respektive 1 986 observationer. Endast sammanfattande mått används. Fast längd är ett grafiskt arbetsmått. Fördelningarna anger varken idealproportioner eller en representativ normalbefolkning.

| Mått | M p10 / p50 / p90 | F p10 / p50 / p90 |
|---|---|---|
| Skallbredd | 148 / 158 / 169 | 154 / 163 / 174 |
| Huvudlängd | 194 / 205 / 216 | 198 / 210 / 222 |
| Näsrot till haka | 117 / 126 / 135 | 116 / 125 / 134 |
| Mellan akromion | 404 / 426 / 449 | 382 / 404 / 425 |
| Över deltoider | 482 / 522 / 567 | 461 / 496 / 540 |
| Akromionhöjd | 1454 / 1477 / 1498 | 1455 / 1476 / 1496 |
| Höftbredd | 326 / 354 / 385 | 358 / 390 / 427 |
| Grenhöjd | 835 / 866 / 899 | 831 / 863 / 900 |
| Knäskålens mitt | 480 / 500 / 522 | 476 / 496 / 517 |
| Handlängd / medianbredd | 189 / 198 / 208 · 90 | 190 / 200 / 212 · 86 |
| Fotlängd / medianbredd | 266 / 278 / 290 · 104 | 260 / 272 / 284 · 102 |

## Teknisk ordning

1. **A · Yta**. Mjuk förening av elliptiska snitt, håligheter och riktade muskelbuker. +Y upp, +Z fram, mittplan X=0. Låg A-ställning för utrymme vid armhålorna. Skulptera på en sida med kontinuerlig mittlinje före triangulering. Behåll en högupplöst byggkälla och härled en förenklad visningsyta. Kontrollera sammanhängande orienterad tvåmångfald, självkorsningar, proportioner och silhuett runt hela varvet efter kvantisering. Förstärk med tvärgående kantringar vid leder som fallerar töjningsprov. En tät triangulering bevisar inte god ledtopologi.
2. **B · Skelett**. Bäcken som rot, separata länd-, bröst- och halssegment. Höftcentrum i lårbenshuvudet, knä vid kondylerna, fotled mellan fotknölarna och framfot vid tåbas. Klavikel från bröstben mot akromion, skulderblad som glider utmed thorax med uppåtrotation och tippning. Axelcentrum under akromion, armbågsaxel mellan epikondyler, handled mellan styloider. Anpassa ledcentrum till ny yta. Humerus, ulna och radius får konstanta längder. Separera sving och vridning i lokal förälderram. Håll kvaternioner i samma hemisfär och följ kort båge över vinkelgränsen. Pronation runt radialhuvud mot distala ulna med gradvis vävnadsrotation. Testa att en ren handlovsböjning aldrig vrider hela underarmen.
3. **B · Hud och kontakt**. Normalisera lokala vikter per anatomisk region med högst fyra influenser i mobilversionen. Följ benens mittlinjer separat. Pröva dualkvaternioner vid vridning och lokala formkorrektioner beroende på flexion, grepp och abduktion. Följ volym, minsta och största kantförhållande, normalvändning och acceleration över hela cykeln. Begränsa IK till nåbar längd med stabilt armbågs-/knäplan. Använd ledvisa frihetsgrader och kalibrera rörelseomfång mot övning och referens. Testa kapslar mot bänk, vikt, stång, band och andra segment före triangeltest. Separera avsedd kontakt med hand, fot och bälte från penetration.
4. **C · Muskler**. Fäst ändpunkter i benens lokala rum. Bind konturer och pekning till samma trianglar via barycentriska koordinater. Låt latissimus breda ursprung stanna på bål/bäcken medan senan följer humerus. Pectoralis bildar främre armhålevecket, latissimus och teres major det bakre. Teres minor går från skulderbladets laterala kant till tuberculum majus. Avgränsa från triceps och bakre deltoid. Serratus från revben mot skulderbladets mediala kant, externa obliquus snett nedåt och medialt. Gemensam gräns längs revbenen, ingen separat utskjutande hoveryta. Bevara djupval för interna lager. Kontrollera båda sidor av varje ID i vila, markerad, hovrad och belastad pose.
5. **D–F · Leverans**. Prova först Chin-up, Forearm Plank och Hip Thrust. Kontrollera därefter varje rörelse med jämförbara kameror och verkliga referenser. Grafit med kontrollerade reflexer och dämpad kantbelysning. Tunt delvis genomsläppligt träningsmaterial över neutral opak bas i samma yta. Behåll muskelberoende glöd när datalagret ansluts. Sikta på högst 120 000 trianglar och 1,4 MB för den statiska mobilgeometrin, en modellritning per bild, begränsad pixeltäthet och rendering vid ändring i vila. Mät första bild, RAM, bildtid och värme på telefon före byte. Anslut hela Body, Recovery, Activity, bibliotek och Coach först efter jämförelser enligt QA_CHECKLIST.md.

### Diagnos av den gamla glöden

I atlas.a06c2e1ba8ef.png vid 2025ad2, röd kanal = ID, grön ≥31 som i atlasPick, åtta grannar. ID 47 har nio komponenter med 1, 2, 4, 25, 27, 158, 374, 7750 och 8001 pixlar. ID 15 har 25 och ID 44 har 87 komponenter. UV-sömmar kan dela en korrekt markering. Shadern läser också svagare kanter och blandar grannprov. Resultatet motiverar kontroll i 3D per sammanhängande yta och per sida, inklusive glödens utkant, före beslut om orsak. Ändra inte gamla kartan eller använd den i ny modell.

## Första provytan och ändringar efter bildgranskning

Självständigt skulpterade tvärsnitt i tools/anatomy-next. En symmetrisk volym beräknas vid 2 mm, trianguleras med Flying Edges, mjukas upp och reduceras med kvadratisk felmetrik. Korta kanter vid läppar, näsa och ögonlock delas lokalt med gemensamma kantindex och projiceras på en kontinuerlig egen ansiktsprofil. [MediaPipes ansiktsreferens](https://github.com/google-ai-edge/mediapipe/tree/master/mediapipe/modules/face_geometry) användes för att studera relativa avstånd kring ögon, näsa och käke. Ingen modellfil, topologi, ansiktsbild eller UV-karta därifrån ingår. Ingen åtkomst till användarens kamera.

Före ändringarna slutade näsans profil vid gränsen för ett för litet beräkningsområde. Marginalerna i field.py är nu utökade. Längden till fingertopparna kortades cirka 94 mm i vertikalled efter bildrespons. Överarm, underarm och hand har varsin justering i posture.py. Detta är ett visuellt val. Kontroller av räckvidd mot handtag och stång krävs för den nya riggen. En första gräns för handvridningen träffade också utsidan av vaderna. Testet av triangelkorsningar fångade det och armregionen har en egen nedre gräns.

Första ytan har 54 509 punkter och 109 014 trianglar. HFA2 består av fyra tecken, antal punkter och trianglar som uint32, positioner som 3 × int16 i sextondels mm, 3 × uint16 per triangel samt beräknad lokal skugga som uint8 per punkt. Little endian. Sammanlagt 1 035 659 byte. En separat Three.js-vy under /anatomy-lab/ med grafitmaterial, engångsladdning och bildritning vid ändring. Ett lokalt ögonmaterial med iris och pupill var det första realistiska alternativet. Det behöver bedömas separat vid helfigur och närbild.

## Två alternativa ansiktsformer på 5750aab

Användaren vill behålla nuvarande kroppsform. Grundfilens SHA-256 är aefa9418f9da364872fa7ae680b8b51304cd10409c72913307f974adc37d130c. Testerna avvisar alla förändringar i den filen. Gör eventuella framtida poser i nya buffertar. Behåll utgångsytan som vilopose även för jämförelsen av deformationer.

- **Sculpted** har mjukare kinder, näsa och läppar, sammanhängande vilande ögonlock och inga synliga pupiller. Förvalt i labbet för att snabbt kunna pröva den senaste önskan.
- **Soft** har något mjukare kindparti, vilande ögonlock, näsa och läppar. Efter granskning av b9909a9 ersätter detta den ansiktslösa Minimal i väljaren. Minimal ligger kvar i Git.
- **Realistic** visar den föregående formen med iris och pupill som jämförelse.

Alla tre har samma grundkropp, ljus, avstånd, triangelindex och koordinatsystem. HFF2 lägger till 129 756 byte för 8 109 punkter i huvudet och övergången till halsen. Filen innehåller signatur, punktantal i grundytan och antal poster som uint32. Varje post är ett uint16-index, två uppsättningar X, Y och Z som int16 och två lokala skuggvärden som uint8. Absoluta positioner gör upprepade växlingar oberoende av ordningen. Kameran stannar vid samma vinkel. Endast punkter över 1 525 mm berörs. Under 1 568 mm ingår enbart främre delen vid käkens undersida. Filernas totala storlek är 1 165 415 byte. Den separata visaren hämtar ingen träningsdata.

Båda nya varianterna markerar underkäkens vinkel och linjen fram till hakan. En mjuk övergång under käken behåller anslutningen mot halsen. Ögonen placerades ungefär 3,6 mm högre och mungipan ungefär 3 mm lägre i ansiktsprofilen. Horisontellt ges mer utrymme kring näsryggen. Det är visuella justeringar enligt återkopplingen. I 5f90137 var skillnaden i position exakt noll nedanför 1 568 mm. Den efterföljande begäran om mindre fyllighet under hakan omfattar också den närmaste delen av halsen.

### Kindben och övergång mellan haka och hals

Ny granskning av illustrationerna i OpenStax [7.2](https://openstax.org/books/anatomy-and-physiology-2e/pages/7-2-the-skull) med kraniet från sidan, underkäken samt tungbenet. [11.3](https://openstax.org/books/anatomy-and-physiology-2e/pages/11-3-axial-muscles-of-the-head-neck-and-back) visar ansiktets ytliga muskler, tuggmusklerna och strukturerna ovanför tungbenet. Följ okbågen från ögonhålans yttre kant mot tinningbenet och låt massetern fylla ut över käkvinkeln. Lägg en mjuk övergång under okbenet. Mellan hakan och halsen finns munbotten, bland annat mylohyoideus och digastricus. Bevara den kontinuerliga ytan och flytta den lokalt uppåt och bakåt. Dessa källor motiverar läget och riktningen. Förskjutningarna är val för modellens silhuett, inga medicinska normvärden.

Vid jämförelse mot 5750aab lyfts den främre ytan under hakan maximalt 13,81 mm i Sculpted och 11,81 mm i Soft. Som mest dras den bakåt 12,44 respektive 10,44 mm. Förskjutning under 1 525 mm är exakt noll. Realistic visar fortfarande den äldre jämförelseformen.

### Reproduktion

Python 3.12 med NumPy 2.3.5, SciPy 1.17.0, VTK 9.3.1, Playwright och Chromium. Node 24 och befintliga verktygsberoenden i tools/motion-audit. Kör från projektroten. Använd en separat utfil för geometri så att den godkända formen ligger kvar. En annan VTK-version kan ge en annan triangulering.

```sh
python3 tools/anatomy-next/build.py --out /tmp/independent-body.bin
cmp public/anatomy-lab/body.bin /tmp/independent-body.bin
python3 tools/anatomy-next/variants.py --check-dir /tmp/hform-heads
node tools/motion-audit/study.mjs
node tools/motion-audit/study.mjs /tmp/hform-heads/sculpt.bin
node tools/motion-audit/study.mjs /tmp/hform-heads/soft.bin
node --test tests/*.test.mjs
python3 tools/anatomy-next/review.py /tmp/hform-review
```

Sista kommandot skapar en fristående HTML med inbäddade filer och tar skärmbilder i Chromium. Lägg till den lokala HTTP-adressen till /anatomy-lab/ som andra argument för att prova webbservern på dator och inbäddningen på mobil. Använd /anatomy-lab/#face för att öppna huvudvyn direkt. Filen innehåller hela Three.js med dess licenstext.

## B · Första rörelseprovet för hals och armar

Öppna `/anatomy-lab/#motion`, `#nod`, `#bend` eller `#roll` i labbet. Motion öppnar en separat spelare med paus, tidsreglage och vinkel. Välj Hand för att följa handflatan. Ansiktsbyte behåller tiden i rörelsen. Återställ tar tillbaka hela kroppen i vila. Minskad rörelse stoppar automatisk start. Ett dolt fönster pausar spelaren.

### Anatomiska utgångspunkter

- OpenStax [9.6](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-6-anatomy-of-selected-synovial-joints) beskriver skillnaden mellan nickning mot atlas och rotation mellan atlas och axis, armbågens gångjärn samt strålbenets ringband. [9.5](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-5-types-of-body-movements) visar hur strålbenet korsar armbågsbenet vid pronation.
- [CDC, Joint Range of Motion Study](https://archive.cdc.gov/www_cdc_gov/ncbddd/jointrom/index.html) redovisar för åldrarna 20–44 år medelvärden för armbågsflexion 150,0° respektive 144,6°, pronation 82,0° respektive 76,9° och supination 90,6° respektive 85,0° för kvinnor respektive män. Referensvärdena gäller gruppmedel. De används enbart för att bedöma storleksordning. Labbet mäter varken en individs rörlighet eller risken för skada.
- Vinklar, axellägen och vävnadens fördelning är justerbara val för HFA2. I synnerhet räknas armbågens vinkel från den lätt böjda viloposen. Den kan inte direkt jämföras med studiens kliniska mätning från anatomiskt nolläge.

### Beräkning och begränsningar

`motion.js` räknar från oförändrad viloyta i millimeter vid varje bildruta. Positiv Z pekar framåt. Materialet avläses i vilokoordinater så att detaljer i ansiktet följer huden. Huvudet vrids upp till 55° åt varje håll. Vid nickning fördelas 25° bakåt till 30° framåt över två rotationscentrum på halsen. Inverkan avtar mot axlarna. Det är en förenkling av halsryggen.

Lokal armbågsaxel för båda sidor, 0–122° från vila. På insidan begränsas rotationen vid vecket med olika avstånd längs överarm och underarm. Det tog bort de genomskärningar som syntes nära maximal böjning i det första provet. Underarmsprovet lägger till 80° armbågsböjning och vrider ±75° från ett neutralt grepp. Tummens utgångsläge kräver 31° kompensation i denna modell. Vridningen ökar mot handen längs en axel från strålbenets övre del till armbågsbenets nedre del. Handen följer med som en enhet. Benens mätpunkter är geometriska hjälpmedel. Fingerleder, grepp, skuldror och kombinerade rörelser med belastning återstår.

### Kontroll

Kör `npm ci --prefix tools/motion-audit` om verktygens beroenden saknas. Kör följande från projektroten med lokal HTTP-server för public på port 8091.

```sh
node --test tests/*.test.mjs
LAB_STEPS=32 node tools/motion-audit/lab.mjs > /tmp/hform-motion.jsonl
python3 tools/anatomy-next/motion_review.py /tmp/hform-motion http://127.0.0.1:8091/anatomy-lab/
```

Varje rörelse går tillbaka samma väg. Verktyget tar 33 prov från ena ytterläget till det andra när LAB_STEPS är 32. För halsen ingår alla tre ansikten, för armarna den gemensamma kroppen med Sculpted. Verktyget söker överlappande omslutande lådor för triangelpar utan gemensamt hörn där minst en triangel är i den rörliga regionen. Kandidaterna prövas både med three-mesh-bvh och med separerande axlar i lab-overlap.mjs. En positiv lucka större än 10⁻⁸ mm längs en enda axel räcker för att skilja ytorna. Inbyggda kontrollfall omfattar bland annat överlapp, punktkontakt och separerade koplanära trianglar. Kanter under 0,25 eller över 2,5 gånger vilolängden flaggas för granskning. Det är tekniska varningsgränser. En godkänd körning utesluter varken fel mellan stickprov eller orealistisk deformation.

## Revidering efter filmgranskningen av 5fa7e87

Användaren uppmärksammade en onaturlig böj i överarmen, vridning av underarmens volym och att övre trapezius följde huvudet. Tidigare kontroller av benlängd och genomskärningar missade detta. Förändringen avser de fyra rörelserna i Anatomy Lab.

### Rörelsereferenser

Följande animationer från Hevys övningsbibliotek granskades i bildserier. Referenserna används för visuell jämförelse. H/FORM beräknar sin egen yta och sina egna rörelser. Inga filmer eller bildrutor från Hevy ingår i leveransen.

| Referens | Observation och tillämpning |
| --- | --- |
| [Bicep Curl (Dumbbell)](https://www.hevyapp.com/exercises/how-to-bicep-curl-dumbbell/) och [Hammer Curl (Dumbbell)](https://www.hevyapp.com/exercises/how-to-hammer-curl-dumbbell/) | Överarmen hålls nära bålen. Underarmen rör sig i en båge kring armbågen. Håll överarmen i ett stabilt lokalt koordinatsystem och låt biceps dra ihop sig ovanför vecket. |
| [Zottman Curl](https://pump-app.s3.eu-west-2.amazonaws.com/exercise-assets/04391201-Dumbbell-Zottman-Curl_Upper-Arms-FIX.mp4) och [Reverse Curl](https://pump-app.s3.eu-west-2.amazonaws.com/exercise-assets/03821201-Dumbbell-Revers-grip-Biceps-Curl_Forearms.mp4) | Jämförde handens riktning och hur handled och underarm följs åt vid greppbyte. Underarmsprovet isolerar rotationen vid fast armbåge. I böjprovet går handen gradvis från neutralt grepp mot handflatan uppåt. |
| [Lying Neck Flexion (Weighted)](https://pump-app.s3.eu-west-2.amazonaws.com/exercise-assets/10431201-Weighted-Lying-Neck-Flexion_neck.mp4) | Skuldergördeln ligger kvar medan huvudet böjs. Här används bara relationen mellan huvud och skuldror. Labbet visar stående obelastad nackrörelse. |

Referenserna visar övningar med annan utrustning och belastning än labbet. De ger inga kliniska normalvärden för ledvinklar, modellmått eller vävnadsrörelser. Huvudvridningen använder de anatomiska källorna i föregående avsnitt.

### Mekanik och mätning

- Utgå från modellens A-ställning och för överarmen 8° närmare sidan i båda armproven. Samma omvandling styr armens mätpunkter, handled, hand och kamerans följpunkt. Skuldran har en mjuk övergång till bröstkorgen. Märk ut höft och lår separat vid val av punkter så att de aldrig påverkas av armen.
- Flytta biceps muskelbuk uppåt vid böjning. Fördela huden runt armbågsspetsen på utsidan. Begränsa insidans rotation med en kontinuerlig funktion av avståndet till kontaktplanet. Den tidigare abrupta övergången på överarmen gav en synlig spets.
- Följ tvärsnittens mitt och radie längs underarmen under pronation. Kompensera för att modellens muskelbuk ligger utanför rotationsaxeln i vila.
- Låt halsens rotation avta mot bröstkorg och skuldror med både höjd och avstånd från ryggraden. Separera halsens främre och bakre ytor vid nickning. Den övre rotationspunkten ligger vid höjd 1 607 mm och får 56,5 procent av nickningen. Den lägre ligger vid 1 501 mm. Fördelningen är ett val för ytan.
- Följ den yttre delen av trapezius i vilokoordinater, 1 420 < y < 1 520 mm, |x| > 100 mm och z < −28 mm. Största förflyttning i denna region vid 55° huvudrotation gick från 39,60 till 1,81 mm, vid 30° nackböjning från 22,19 till 0,26 mm. Värdena jämför riggarna på samma kroppsform. De beskriver de utvalda punkterna i modellen.
- Underarmsprovet använder sju band från 70 till 190 mm längs armbåge–handled. Mät tvärsnittets mittpunkt med min och max per koordinat efter projektion vinkelrätt mot axeln. Vid neutralt grepp i högra bildhalvan sjönk största avståndet från 11,6 till 4,1 mm. Testet kräver under 5,5 mm på båda sidor vid fem vinklar. Detta är en gräns för att upptäcka återfall i den här modellen.

### Ansiktet

[NIH/NHGRI om ytterörat](https://elementsofmorphology.nih.gov/anatomy-ear.shtml) med figur 1 och [näsan](https://elementsofmorphology.nih.gov/anatomy-nose.shtml) med figur 2–3 låg till grund för formen. En lokal förtätning runt örat följs av en egen profil för ytterkanten, den förgrenade inre åsen, öronmusslans grop, tragus och örsnibb. För näsan justerades brygga, spets, näsvingar, näsborrarnas fördjupningar och skiljeväggen mellan dem. Alla tre ansikten får samma nya grunddetaljer. Realistic visar fortfarande den tidigare utformningen av ögon och käke.

Den nya HFA2-filen har 58 612 punkter och 117 220 trianglar. 4 103 punkter tillkom kring öronen. Formen utanför öron och näsa kontrolleras mot en separat kontrollsumma för 51 006 ursprungliga punkter från 5750aab. Kroppens, armarnas och käkens proportioner bevaras. För reproduktion gäller kommandona ovan. Kör alltid om variants.py efter byte av basfilen så att HFF2 får rätt antal punkter.

### Natural · vidareutveckling av ansiktet efter fd387b8

Öppna /anatomy-lab/#face och växla mellan Natural, Sculpted, Soft och Realistic. Samma kamera behålls. Jämför först med Realistic som också har öppna ögon. Kontrollera sedan konturen med ljus från sidan, rotera förbi profilen för att se bakom örat och se underkäken vid nickning i /anatomy-lab/#nod.

**Visuella referenser.** [Profil 1](https://commons.wikimedia.org/wiki/File:Anatol_Stefanowitsch_at_Fokus_Lyrik_2019_03.jpg), [profil 2](https://commons.wikimedia.org/wiki/File:Christomannos_(Profil).jpg) och [profil 3](https://commons.wikimedia.org/wiki/File:Erwan-Soumhi-portrait-2025.jpg) visar variation i förhållandet mellan panna, näsa, läppar, hakspets och hals. [Ytteröra](https://commons.wikimedia.org/wiki/File:Large,_rounded,_well-defined_male_ear.jpg), [öppet öga](https://commons.wikimedia.org/wiki/File:A_human_male_brown_eye.jpg) och [MR-bild av ögat](https://commons.wikimedia.org/wiki/File:MRI_of_human_eye.jpg) kompletterar NIH-referenserna ovan. Bilderna användes för att studera konturer. Ingen bild har byggts in i modellen. Värden nedan gäller den digitala modellen och utgör inga medicinska normalvärden.

**Ytan.** Natural utgår från Sculpteds käke och det gemensamma näsunderlaget. Den nedre kinden möter tuggmuskeln mjukare och undersidan av hakan övergår i halsen längs en flackare kurva. Ögonlockens bågar följer en välvd del av en ellipsoid. Den synliga ögonytan ingår i det slutna nätet. Iris, pupill, ljusreflex och ögonlockens skuggor följer vilokoordinaterna. Det finns ingen separat roterbar ögonglob. Örats ytterkant viks tillbaka över skallens yta och jämnas ut längs kanterna i triangelnätet. Öronmusslan sitter kvar vid roten.

**Mätning.** tests/anatomy-lab.test.mjs skär trianglarna efter kvantisering. Vid y = 1664,2 och z = −5 mm passerar en linje på varje sida tre ytor i följd genom skalle, örats baksida och örats utsida. Luftspalten i just det snittet är 7,3 respektive 7,7 mm. Vid y = 1677,2 mm ligger ögats mitt vid |x| = 32,5 mm ungefär 1,1 och 2,1 mm längre fram än provpunkterna 8 mm åt vardera sidan. Ögonbrynsbenet ligger fortfarande framför ögats mitt. Testet kontrollerar även välvningen i höjdled och ordningen mellan nästipp, underläpp och haka.

**Data.** Kör python3 tools/anatomy-next/variants.py efter ändringar i basmodellen. HFF3 ersätter HFF2 i labbet. Tolv rubrikbyte följs av 10 715 poster à 24 byte med punktindex, tre absoluta positioner i sextondels millimeter, tre skuggvärden och en markering för tidigare formers urval. Endast Natural använder hela det utökade urvalet. Ett test återskapar HFF2 och jämför kontrollsumman med fd387b8. HFA2 och motion.js är oförändrade. Total storlek för båda geometrierna är 1 370 788 byte.

## Studio · nytt huvud efter Natural

Öppna /anatomy-lab/#face. Studio är förvalt. Natural är kvar i läge två med samma kameravinkel som Studio. De tre äldre valen använder samma data som tidigare.

### Underlag och reproduktion

Som visuell referens användes fyra vinklar ur [en och samma skanning i Three.js](https://threejs.org/examples/webgl_materials_normalmap.html) samt öppet öga och profiler från föregående avsnitt. Skanningen har slutna ögon. Jämförelsen gäller framför allt hur öron, kindben, näsa och tinningar ser ut i förhållande till varandra. Varken skanningen eller dess texturer ingår i leveransen.

Studio bygger på två tillgångar från MakeHuman som uttryckligen har släppts under CC0 i respektive filhuvud. [Basnät hm08](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) och [vuxen form](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/targets/macrodetails/caucasian-male-young.target). MakeHuman anger Data Collection AB, Joel Palmius och Jonas Hauquier, samt ursprungligen Manuel Bastioni för formfilen. Endast geometrin används. Vi har anpassat den till H/FORM och gjort egna ögonytor, läppslutning, öron, käke, halsövergång och material. Resultatet är en egen symmetrisk studie utan ansiktstextur.

Kör `python3 tools/anatomy-next/studio.py` från projektroten. Den använder studio-source.npz som innehåller den bearbetade CC0-ytan och tre kantöglor. För valfri omimport från de två källfilerna körs först `python3 tools/anatomy-next/studio_source.py base.obj caucasian-male-young.target`. Importen kontrollerar båda filernas SHA-256, delar fyrhörningarna med Catmull–Clark och tar bort kroppen och de dolda hålrummen bakom ögon och läppar.

### Geometri och mätningar

Studios ytteröron har fått 1 614 extra punkter längs längre kanter. Yttersta läget har gått från 93,25 till 81,25 mm från mittlinjen. Snittet vid y = 1667,2 och z = 3 mm ger ett fritt mellanrum om cirka 4,2 mm bakom vardera örat. Vid |x| = 31,9 mm ligger ögats yta i mitten 7,5 mm bakom brynet (y = 1676,5 respektive 1693), mot 1,1 mm för Natural. Värdena gäller modellens koordinater. De uttrycker designbeslut och utgör inga anatomiska normer.

HFS1 i studio.bin använder 304 688 byte utöver labbets äldre filer. Filen innehåller endast den nya ytan och dess anslutning. studio.js behåller gemensamma punkter i ursprunglig ordning, fogar samman trianglar och läser två byte per ny punkt för skugga och detaljmask. Ögonlock och läppkanter delar punkter med respektive yta. Ursprungliga body.bin, faces.bin och rörelselösaren är oförändrade. Kontrollera alltid punktmängden upp till 1518 mm mot basmodellen. Numren på punkterna kan skilja sig mellan Studio och de andra formerna.

## Första muskelprovet · biceps brachii

Öppna /anatomy-lab/#biceps. Rörelsen börjar pausad vid cirka 35° armbågsböjning från modellens utgångsläge. Provet kan också öppnas via Motion och Elbow flexion. Använd Long head och Short head eller tryck på den synliga delen av överarmen. De två reglagen är oberoende. Båda sidor markeras enligt samma urval. Markeringarna döljs när rörelsen byts eller stängs.

[TeachMeAnatomy om överarmens främre muskelgrupp](https://teachmeanatomy.info/upper-limb/muscles/upper-arm/) och dess illustration av coracobrachialis, biceps och brachialis användes för att studera de två huvudenas placering och hur de möts distalt. H/FORM:s röda yta följer det långa huvudet utåt på armen (ID 5). Den orange ytan följer det korta huvudet inåt (ID 6). Färgerna särskiljer ytorna. Provet visar ingen träningsintensitet, återhämtning eller uppmätt muskelaktivitet.

biceps.js avgränsar de två synliga områdena i armens ursprungliga koordinater. Båda triangelnäten får därför samma markering trots olika punktnummer. Värden för varje punkt interpoleras på den deformerade triangeln i både färgläggning och träfftest. Endast första synliga ytan under markören avgör valet. Detta ger en översiktlig projektion på huden. Senfästen, djupa vävnader och fullständig inre muskelgeometri ingår inte. Fortsatt arbete bör kontrollera gränsen mot deltoideus vid axellyft och den distala övergången mot armbågsvecket.

## Axel och överarm · form och muskelval

Gå till `/anatomy-lab/#triceps`, `#delts` eller `#biceps`. Välj **Arms** från helkroppsvyn. Slå av de färgade delarna för att bedöma konturen i grått. Slå på dem igen i samma pose och dra tidsreglaget genom böjningen. Ett gruppbyte behåller rörelsefasen och de tidigare valen för varje grupp så länge sidan är öppen. **Motion** stänger studiepanelen.

| Val | Ytliga delar | Valbar djup projektion |
| --- | --- | --- |
| Deltoid | Främre 2, mellersta 3, bakre 4 | Ingen |
| Biceps | Långa huvudet 5, korta huvudet 6 | Brachialis 7 |
| Triceps | Långa huvudet 8, laterala huvudet 9 | Mediala huvudet 10 |

[Överarmens anatomi, särskilt figur 3](https://teachmeanatomy.info/upper-limb/muscles/upper-arm/) visar hur långa och laterala tricepshuvudet ligger i förhållande till den gemensamma senan. Det långa huvudet går längre upp på armens inre sida. [Axelns muskulatur, figur 1](https://teachmeanatomy.info/upper-limb/muscles/shoulder/intrinsic/) visar deltoideus tre delar från nyckelben, akromion och skulderbladskam. De möts längre ned på överarmens utsida. Källorna vägleder placeringen. Modellens exakta konturer, färger och förskjutningar är gestaltningsval. Det finns ingen mätning av muskelaktivitet eller återhämtning i denna vy.

### Geometri och färg

Kör `node tools/anatomy-next/pack-arms.mjs` från projektroten efter ändringar i ytans grundform eller markeringarna. Bygget läser befintlig kropp, Studio och bicepsfält. För var och en av de sju ytliga delarna styr samma fält både upphöjning i viloläget och placering av muskel-ID. Ytans punkter förskjuts längs den lokala normalen. Fyra utjämningspass mellan grannpunkter rundar musklernas övergångar. Effekten avtar mot armbågsveck, bröst och skuldergördel. De två djupa områdena visas med skraffering och texten **Deep projection**. De påverkar inte kroppens yttre form. De är förenklade projektioner på hudytan.

`arms.bin` innehåller 6 390 poster, totalt 121 418 byte. Filhuvudet är HFA3 och ett 32-bitars antal. Varje post innehåller två 16-bitars punktindex, tre signerade 16-bitars förskjutningar i 1/256 mm och nio signerade 8-bitars fält i ordning ID 2–10. Flerbytesvärden lagras med minst signifikanta byte först. Studio använder samma kroppspunkter som övriga huvudval med en egen indexering. `studio.js` lämnar ut indexöversättningen till byggsteget. Ursprungliga modellfiler, skelett och rörelselösare är bevarade.

`upper-arm.js` läser in formen före den första poseringen. `viewer.js` använder samma deformerade triangel för färgen och pekarens träfftest. Endast närmaste synliga träff kan väljas. Vid fullt böjd arm skyms delar av biceps av underarmen. Markeringar har en smal kantutjämning kring valgränsen 0,05. Att byta färg eller ID ändrar aldrig positionerna. Ingen separat färgad geometri ligger ovanpå armen.

Det återstår 49 av 58 muskel-ID:n i den nya modellen. Axelns samordnade rörelse med skulderbladet och validering i övningsbiblioteket återstår. Användning i Body, Activity och Recovery kräver separat granskning.

## Underarmen · rotation och armbågsböjning

Öppna `/anatomy-lab/#forearms` eller välj **Arms → Forearm**. Studien öppnar underarmsrotation i neutralläge med armbågen böjd 80°. Dra tidsreglaget för att vända handflatan uppåt och nedåt. Välj **Elbow flexion** i rörelsemenyn för att granska samma markeringar genom armbågsböjningen. Knapparna och den synliga hudytan styr samma val. Tryck på alla tre knapparna för att se enbart konturerna. Kameran följer armen mellan armbåge och handled. Breda skärmar visar båda armarna.

| Område | ID | Färg | Placering |
| --- | --- | --- | --- |
| Flexors | 11 | Röd | Böjare för handled och fingrar på handflatans sida |
| Extensors | 12 | Orange | Sträckare för handled och fingrar på handryggens sida |
| Brachioradialis | 13 | Turkos | Från överarmens yttre kant förbi armbågen mot strålbenets nedre del på tumsidan |

Placeringen har jämförts med TeachMeAnatomys illustrationer av [underarmens främre muskler](https://teachmeanatomy.info/upper-limb/muscles/anterior-forearm/) och [underarmens bakre muskler och brachioradialis](https://teachmeanatomy.info/upper-limb/muscles/posterior-forearm/). Vridningen utgår från labbets befintliga rörelselösning. [OpenStax om supination och pronation](https://openstax.org/books/anatomy-and-physiology-2e/pages/9-5-types-of-body-movements) beskriver hur strålbenet rör sig i förhållande till armbågsbenet. Konturerna är anpassade till H/FORM:s kropp. Färgerna särskiljer områden. De mäter varken muskelaktivitet eller återhämtning.

### Underlag för geometrin

Kör `node tools/anatomy-next/pack-arms.mjs` från projektroten. Formatet HFA4 ersätter HFA3 i labbet. Filen `arms.bin` är 210 966 byte och innehåller 9 589 poster om 22 byte efter filhuvudet. Index och förskjutning följer samma ordning som i HFA3. De tolv signerade fälten följer ID 2–13. Tidigare modellfiler ligger kvar i Git.

Bygget utgår från vilomallens tvärsnitt och handens befintliga vridning. De ytliga konturerna byggs in innan armen poseras. Vid rotation utgår utjämningen av tvärsnittet från den ursprungliga formen. Skillnaden i radie mellan ursprunglig och skulpterad yta följer med runt underarmsaxeln. På så sätt bevaras muskelbuken när armen vrids. Samma förberedda punkter används när en muskel är vald och när den är avstängd.

Böjarna och sträckarna är samlade områden. Katalogens individuella underarmsdetaljer 50–54 återstår. Totalt har 12 av 58 muskel-ID:n en valbar yta eller projektion i labbet. Övriga ID:n och kopplingen till ordinarie Body ingår i kommande steg.

## Underarmens individuella muskler och armvecket

Öppna **Arms → Forearm**. Välj **Flexors** eller **Extensors** i menyn för enskilda muskler. Direktlänkarna är `/anatomy-lab/#flexors` och `/anatomy-lab/#extensors`. I pausad rotation öppnar de handflatan respektive handryggen mot kameran. Under uppspelning eller armbågsböjning bevaras rörelsens fas. Välj **Forearm** för att återgå till de tre större områdena. Där finns även brachioradialis, ID 13.

| ID | Detaljval | Läge |
| --- | --- | --- |
| 50 | Pronator teres | Snett från armbågens insida mot strålbenets mitt |
| 51 | Flexor carpi radialis | Handflatans sida mot tummen |
| 52 | Flexor carpi ulnaris | Handflatans sida mot lillfingret |
| 53 | Extensor carpi radialis | Handryggens sida mot tummen, longus och brevis tillsammans |
| 54 | Extensor carpi ulnaris | Handryggens sida mot lillfingret |

Underlaget är samma två anatomiska referenser som för översikten. ID 11 och 12 är visuella avgränsningar för respektive lager. En detalj kan aldrig ge en högre maskvikt än sitt område. Pronator teres deltar i pronation och ligger bland underarmens främre muskler. Indelningen tilldelar den ingen träningsvolym för handledsflexion. De individuella markeringarna följer samma hudpunkter och ersätter översikten när de visas. Inga extra set eller volymer beräknas.

Brachioradialis går nu längre ut på överarmens yttre kant. Färg och volym avtar innan det centrala armvecket. Vid böjning flyttas en begränsad del av huden på framsidan längs vinkelns mittlinje efter ledrotationen. Förskjutningen avtar på väg mot maximal böjning för att undvika att ytan trycks ihop. Rörelseomfång, skelettmått, huvud och händer är bevarade. Det här är en visuell modell av mjukvävnad, inte uppmätt vävnadsrörelse.

## Bröst och främre axel

Välj **Torso** eller öppna `/anatomy-lab/#chest`. Prova de två färgfälten från framsidan och i **¾ view**. Tryck på ett fält eller motsvarande knapp för att slå av eller på det. Båda sidor följer samma val. Labbet pausar rörelsen vid byte till bröststudien.

| ID | Knapp | Vad som visas |
| --- | --- | --- |
| 0 | Upper chest | Pectoralis majors klavikulära del från nyckelbenet |
| 1 | Mid / lower | Den sternokostala delen från bröstben och revbensbrosk |
| 49 | Pec minor · Deep | Valfri streckad projektion under pectoralis major, från revben 3–5 mot skulderbladets korpnäbbsutskott |

Referens för form, placering och djup är [TeachMeAnatomy om bröstregionen](https://teachmeanatomy.info/upper-limb/muscles/pectoral-region/), särskilt illustrationerna av de två huvudena och av pectoralis minor. Fälten visar uppskattade områden på H/FORM-kroppen. De motsvarar inte individuellt avbildade fästen.

Bröstets befintliga form ligger i grundnätet från `tools/anatomy-next/sculpt.py`. `upper-arm.js` beräknar bröstets gränser på den ursprungliga ytan när vyn väljs. Samma deltoideusfält som används i axelvyn begränsar ytterkanten. Mittlinjen lämnas fri. Bröstets val är oberoende av armvalen och behöver inte en egen modellfil.

### Återskapa och kontrollera

- `node tools/anatomy-next/pack-arms.mjs` bygger armarnas HFA5-fil. Efter huvudet på åtta byte följer 9 580 poster med två modellindex, tre förskjutningsvärden och 17 signerade fält i ordningen 2–13 och 50–54. Totalt 258 668 byte. Bröstets tre ID:n beräknas vid behov.
- `node --test tests/anatomy-motion.test.mjs tests/anatomy-upper-arm.test.mjs` kontrollerar bland annat katalog, båda triangelnäten och respektive synligt lager. En djup del har företräde vid träffprov enbart medan projektionen visas.
- `LAB_STEPS=32 node tools/motion-audit/lab.mjs` sveper igenom lederna. Med en lokal webbserver som serverar `public` kan `python3 tools/anatomy-next/motion_review.py /tmp/hform-review http://127.0.0.1:8091/anatomy-lab/` användas för mus, simulerad touch och skärmbilder.

## Helkroppskarta och regioner

Öppna `/anatomy-lab/#map` eller välj Map. Tryck på ett färgat område för att öppna den lokala vyn med bara den valda delen markerad. På dator visar menyn namnet under pekaren. Alla 58 val är åtkomliga via den grupperade menyn, även från tangentbord. Body visar grundmodellen.

- 39 ytliga områden visas samtidigt. Översikten använder underarmarnas övergripande fält. Fem mindre underarmsdelar visas vid fördjupning.
- 14 djupa områden visas enbart som märkta projektioner på huden. En projektion kan dölja en del av en ytlig markering i samma detaljvy. På djupa låret följer kameran valt område mellan fram- och baksidan.
- Färgerna särskiljer lokala områden. En färg kan återkomma på flera ställen och anger varken belastning, träningseffekt eller skada.
- Torso har bröst, buk, djup bukvägg, trapezius, rygg, skulderblad, rombmuskler och djup rotatorkuff. Legs har säte, framsida lår, utsida höft och lår, insida lår, baksida lår, djupt lår, vader och underben.

`atlas.js` använder kroppens vilokoordinater, lokala konturer och utjämning längs sammanhängande trianglar. Översikten återanvänder fälten med en separat tabell över vilket ID som äger respektive färgkanal vid varje hörn. Ett träffprov interpolerar vikterna i den synliga triangeln. Fält och ägare sparas separat för respektive nät efter första användningen. Geometri, armarnas rörelser och katalogens ID:n är oförändrade.

### Anatomiskt underlag

Placering och lager utgår från TeachMeAnatomys beskrivningar och illustrationer. Konturerna är uppskattningar på den stiliserade kroppen. De är inte uppmätta individuella muskelgränser. Vissa katalogval, exempelvis adduktorer, omfattar flera muskler.

- [Bukvägg](https://teachmeanatomy.info/abdomen/muscles/abdominal-wall/), [ytlig rygg](https://teachmeanatomy.info/back/muscles/superficial/), [djup rygg](https://teachmeanatomy.info/back/muscles/intrinsic/) och [axel](https://teachmeanatomy.info/upper-limb/muscles/shoulder/).
- [Säte](https://teachmeanatomy.info/lower-limb/muscles/gluteal-region/) samt lårets [framsida](https://teachmeanatomy.info/lower-limb/muscles/thigh/anterior-compartment/), [insida](https://teachmeanatomy.info/lower-limb/muscles/thigh/medial-compartment/) och [baksida](https://teachmeanatomy.info/lower-limb/muscles/thigh/hamstrings/).
- Underbenets [främre](https://teachmeanatomy.info/lower-limb/muscles/leg/anterior-compartment/), [laterala](https://teachmeanatomy.info/lower-limb/muscles/leg/lateral-compartment/) och [bakre](https://teachmeanatomy.info/lower-limb/muscles/leg/posterior-compartment/) muskler.

### Reproducera kontroller

Kör från projektroten. Den andra kontrollen skapar även den fristående HTML-filen. Den sista behöver en lokal server med `public` som rot.

```sh
node --test tests/anatomy-atlas.test.mjs
python3 tools/anatomy-next/map_review.py /tmp/hform-map
python3 tools/anatomy-next/atlas_review.py /tmp/hform-regions http://127.0.0.1:8091/anatomy-lab/
```

## Sidolyft och skuldergördel

Öppna `/anatomy-lab/#raise` eller välj **Motion → Lateral raise**. Från detaljvyerna Shoulder blades och Trapezius går Motion direkt till lyftet. Byt mellan Scapula, Traps och Deltoid för att följa nio olika muskelområden utan att förlora läget i rörelsen. Färgerna särskiljer områden. En omarkerad vy fås genom att slå av alla tre färger i den aktiva gruppen. Dra i tidsreglaget för att granska upp- och nedväg. På telefon prioriteras axelpartiet. Zooma ut för att se händerna genom hela lyftet.

### Underlag och avgränsning

[Ludewig med flera, 2009, Motion of the Shoulder Complex During Multiplanar Humeral Elevation](https://pmc.ncbi.nlm.nih.gov/articles/PMC2657311/), framför allt figur 5 och resultaten för sternoklavikularleden och skulderbladets rörelse relativt bröstkorgen. Tolv personer utan känd axelavvikelse utförde armlyft i tre plan med sensorer fixerade i ben. Studien beskriver bland annat höjning och retraktion av nyckelbenet samt uppåtrotation och bakåttippning av skulderbladet. Rörelsens storlek beror på bland annat rörelseplan och vinkel. Överför inte en genomsnittlig kvot till alla lyft eller individer.

H/FORM visar ett symmetriskt sidolyft utan yttre vikt. Vinkeln på skärmen mäts mellan lodlinjen nedåt och linjen från axelcentrum till armbåge i frontalplanet. Den börjar vid modellens befintliga A-pose, cirka 18,5°, och går till 100°. En cykel varar 5,6 sekunder. Nedvägen återanvänder samma poser i omvänd ordning. Varken tempo, rörelseomfång eller modellens enskilda vinklar är kliniska råd eller deltagardata.

- I `motion.js` flyttas nyckelbenets yttre ände längs en båge från bröstbenet. Skulderbladets tre referenspunkter och axelcentrum följer en gemensam rotation kring denna ände. För det visade intervallet använder modellen upp till 5° höjning och 4° retraktion vid nyckelbenet, 27° uppåtrotation och 11° bakåttippning vid skulderbladet samt 17° utåtrotation kring överarmens axel. Alla värden är formgivningsval för detta nät. Axelcentrums bana påverkar hela armen. Höjningen räknas endast en gång.
- Huden binder mot vilogeometrin. Vikterna för sidolyft beräknas vid första användning. Under armen blandas en roterad båge med en kortare bana mellan bålen och överarmen för att begränsa draget i ryggen. Separata lokala justeringar formar armhålan, trapezius och ytan över skulderbladet. Muskelvalen sitter kvar på samma trianglar som används för kontakt med pekaren.
- Modellen har inget separat revbensnät. Testet av referenspunkter mäter omslutning i hudytan. Det kan inte avgöra avståndet mellan skulderblad och revben eller tryck under belastning. Kontrollera varje nytt rörelseplan och redskap för sig före återanvändning i träningsappen.

### Reproduktion

```sh
node --test tests/anatomy-motion.test.mjs tests/anatomy-atlas.test.mjs
LAB_STEPS=32 node tools/motion-audit/lab.mjs raise
python3 tools/anatomy-next/raise_review.py /tmp/hform-raise
```

Sista kommandot använder fristående HTML i Chromium. Lägg till den lokala adressen `http://127.0.0.1:8091/anatomy-lab/` som andra argument för direktlänken på en webbserver som serverar public.

## Axelpress med valfria hantlar

Öppna `/anatomy-lab/#press` eller välj **Motion → Shoulder press**. Hantelknappen byter mellan öppen hand och slutet grepp vid samma tidpunkt. Spela, pausa och dra i reglaget. Välj Scapula, Traps eller Deltoid för att följa respektive yta. Hantlarna är schematiska och representerar ingen viss vikt.

[StrengthLogs övningsbeskrivning](https://www.strengthlog.com/dumbbell-shoulder-press/) vägleder start vid axlarna, uppåtpress och kontrollerad återgång. [Ludewig med flera](https://pmc.ncbi.nlm.nih.gov/articles/PMC2657311/) ger underlag för rörelseriktningarna i skuldergördeln. Denna stående illustration använder ett rörelseplan 23° framför frontalplanet, överarmens modellvinkel 65–162° och ett styrvärde för armbågsböjningen på 96–9°. Modellens egen vinkel i underarmen påverkar det synliga slutläget. Riktvärdena och cykeln på 4,8 s har valts för H/FORM. De är inte uppmätta individuella ledvinklar eller träningsråd.

Överarmen roterar utåt medan axelcentrum följer skulderbladet. Armbågens lokala böjning och underarmens rotation sker före förflyttningen av hela armen. Samma omvandling styr handtagets centrum och axel. Fingrarna formas i handens lokala koordinater. Hantelknappen byter visat grepp direkt. Förändrad vikt, trötthet och muskelkraft simuleras inte.

För att begränsa veck och sträckning över axeln förberäknas korrigeringar i tio vinkellägen. Verktyget jämnar ut intilliggande trianglar och begränsar kantvektorer med en gles matrislösning. `press.bin` innehåller vinklar, indexpar för de två näten och signerade förskjutningar i steg om 1/32 mm. Webbläsaren interpolerar korrigeringarna. Modellen kan öppnas medan pressfilen hämtas.

```sh
OPENBLAS_NUM_THREADS=1 python3 tools/anatomy-next/pack-press.py
LAB_LOADED=1 LAB_STEPS=32 node tools/motion-audit/lab.mjs press
node --test tests/anatomy-atlas.test.mjs tests/anatomy-motion.test.mjs
```

Bygg om efter ändrad bindgeometri eller ändrad ledbana. Kör även utan LAB_LOADED för öppen hand. Kollisionsprovet jämför modellens trianglar och kontrollerar avståndet till handtag och ändstycken separat. Det är diskreta geometriska prov. Fingrarnas faktiska tryck och friktion ingår inte.

### Hantelcurl och hammercurl i Anatomy Lab

Direktlänkarna `/anatomy-lab/#curl` och `/anatomy-lab/#hammer` använder samma armbågsbana. Se Hevys två curlguider i källtabellen ovan för grepp och utförande. Underarmen vrids gradvis under hantelcurl och behåller neutralt grepp under hammercurl. Båda använder axelpressens greppyta. Hanteln följer handen även på vägen ned.

4–106° under 4,6 sekunder är animationsval för den här modellen. Överarmen hålls något längre från höften än vid fri armbågsböjning så att hantelns bakre skiva går fri. Vinklarna är inga individuella träningsråd. Jämför genom att pausa i toppläget och byta mellan rörelserna.

- `LAB_LOADED=1 LAB_STEPS=32 node tools/motion-audit/lab.mjs curl hammer` provar 33 lägen per variant och nät. Minsta beräknade marginal för handtag respektive skivor var cirka 0,81 och 4,86 mm i kontrollen. Stickprov kan missa kontakt mellan mätpunkterna.
- `python3 tools/anatomy-next/raise_review.py /tmp/hform-curl --curl` kontrollerar fristående visning med reducerad rörelse, reglage, greppbyte och skärmstorlekar.

### Förhandsprov i Exercises

Öppna `/app?anatomy=lab#exercises`, sök på `curl` och välj 3D. På Biceps Curl (Dumbbell) och Hammer Curl (Dumbbell) öppnar **Explore in Anatomy Lab** en separat dialog. Använd **Back to exercise** eller Escape för att stänga labbet. Övningen ligger kvar under dialogen. Nästa stängning återgår till listan.

Hevys sökning i övningsmallar bekräftade `37FCC2BB` för Bicep Curl (Dumbbell) och `7E3BC8B6` för Hammer Curl (Dumbbell). Lokalt används `local:Biceps curl (dumbbell)` och `local:Hammer curl (dumbbell)`. Egen övning, fel redskap och övriga ID:n ger ingen koppling. Den lokala hammercurlen visas bara när den officiella mallen saknas och provet är aktiverat.

Endast rörelsekoden skickas till samma webbplats i ramens URL. Hantlarna i labbet har fast geometri. Historik, valda kilon och muskelstatus kopieras inte in. Inget skrivs till Hevy. Kontrollera med `python3 tools/anatomy-library-smoke.py /tmp/labview` och `node --test tests/*.test.mjs`.

### Fristående övningsspelare i Exercises

Den aktuella testvägen ersätter föregående labbkoppling. Öppna `/app?anatomy=preview#exercises`, sök på curl och välj **Watch 3D movement**. Utan parametern beter sig biblioteket som tidigare. Den gamla frågeparametern `anatomy=lab` aktiverar inget.

Spelaren använder exercise.html och exercise.js med den gemensamma Studio-modellen, rörelselösaren, hudmaterialet och hantelgeometrin. Inga ansiktsval, modellverktyg eller övningsbyten i spelaren. Markeringar visar anatomiska områden. Gradtalet visar modellens armbågsvinkel. Ingen personlig mätning sker här.

Dra i bilden eller använd piltangenterna för att rotera. Reset view återställer kameran. Tidsreglaget pausar. Vid reducerad rörelse krävs aktiv uppspelning. Back to exercise återgår till ursprunglig övning med viktkontrollerna kvar.
