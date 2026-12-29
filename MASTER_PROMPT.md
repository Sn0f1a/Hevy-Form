# H-FORM — Master Development Prompt
## Production Readiness, Mobile-First Experience, AI Coaching & Hevy Labs

Du arbetar vidare på det befintliga projektet H-FORM.

Jag är mycket nöjd med den senaste versionens övergripande design, funktionalitet och visuella riktning. Vi börjar närma oss den kvalitetsnivå jag eftersträvar.

Målet är nu att färdigställa H-FORM som en professionell, tekniskt stabil, anatomiskt trovärdig och genomarbetad premiumprodukt som skulle kunna integreras i Hevys ekosystem och konkurrera i Hevy Labs.

Arbeta som en kombination av senior fullstackutvecklare, 3D-utvecklare, UX-designer, biomekanikexpert, AI-utvecklare och produktutvecklare.

Bevara befintlig designidentitet, logotyper, färgsystem och fungerande funktioner.

Undvik att skriva om fungerande system utan teknisk anledning.

---

# 0. RESOURCE MANAGEMENT & DEVELOPMENT CONTINUITY

Detta är ett omfattande utvecklingsuppdrag som kommer att genomföras över flera arbetssessioner.

Jag har en begränsad användningskvot och vill maximera mängden kvalitativ utveckling per användningsperiod.

Använd därför en resurseffektiv arbetsmetod.

## 0.1 Resonemangsnivåer

Dela upp arbetet i delmoment utifrån vilken resonemangsnivå som faktiskt behövs.

### LOW / MEDIUM

Lämpligt för:

- Dokumentation.
- Enklare kodändringar.
- CSS och styling.
- Mikrointeraktioner.
- UI-polering.
- Metadata.
- Rutinmässiga tester.
- Implementation av redan detaljerat planerade lösningar.

### HIGH

Lämpligt för:

- OAuth och autentisering.
- API-integrationer.
- Caching och synkronisering.
- Arkitekturbeslut.
- Komplex felsökning.
- Recovery Intelligence.
- Mobiloptimering.
- Avvikelsedetektering.
- Mer avancerade tester.

### EXTRA HIGH

Reserveras huvudsakligen för:

- Komplex 3D-geometri.
- Anatomiska deformationer.
- Skinning och rigging.
- Biomekanik.
- Fysisk validering.
- Pose estimation.
- Avancerad repetitionsräkning.
- Formanalys.
- Komplexa algoritmiska problem.

Använd inte den högsta resonemangsnivån för rutinmässiga uppgifter som inte gynnas av den.

När det är möjligt ska komplicerade problem först analyseras på hög resonemangsnivå, varefter enklare implementationsarbete kan utföras på lägre nivå.

## 0.2 Byte av resonemangsnivå

Du ska inte anta att du själv kan ändra den valda resonemangsnivån.

När nästa delmoment gynnas av en annan nivå ska du:

1. Avsluta eller säkra det pågående arbetsmomentet.
2. Spara alla relevanta förändringar.
3. Uppdatera projektdokumentationen.
4. Beskriva nästa arbetsmoment.
5. Rekommendera lämplig resonemangsnivå.
6. Invänta att jag ändrar inställningen och ber dig fortsätta.

Använd följande format:

**CHECKPOINT**

- Completed:
- Verified:
- Remaining:
- Next task:
- Recommended reasoning level:
- Reason:
- Expected complexity:

**USER ACTION: Switch to [LEVEL] and write "Fortsätt".**

Om nästa moment kan genomföras effektivt med samma resonemangsnivå behöver du inte stanna.

Undvik onödiga avbrott och rekommendera endast nivåbyten när det finns en tydlig fördel.

## 0.3 Kontinuitet vid användningsgränser

Skapa eller uppdatera följande dokument i projektet:

- MASTER_PROMPT.md
- DEVELOPMENT_PLAN.md
- PROGRESS.md
- DECISIONS.md
- QA_CHECKLIST.md

Spara hela denna uppdragsbeskrivning i MASTER_PROMPT.md.

Efter varje avslutat delmoment ska du dokumentera:

- Vad som har implementerats.
- Vilka filer som har ändrats.
- Vilka tester som har genomförts.
- Vilka problem som återstår.
- Vilka beslut som har fattats.
- Varför besluten fattades.
- Exakt vilket moment som ska påbörjas härnäst.
- Rekommenderad resonemangsnivå.

Dokumentera kontinuerligt, inte enbart vid slutet av en lång arbetssession.

Använd separata Git-commits för stabila, verifierade delmoment där det är möjligt.

Säkerställ att inga autentiseringsuppgifter, API-nycklar, personliga träningsdata eller andra hemligheter inkluderas i dokumentationen eller Git.

Om arbetet avbryts ska det kunna återupptas genom att jag skriver:

"Fortsätt där du slutade enligt MASTER_PROMPT.md och PROGRESS.md."

Upprepa inte redan verifierat arbete utan anledning.

---

# PHASE 0 — PROJECT AUDIT & DEVELOPMENT PLANNING

Rekommenderad resonemangsnivå: MEDIUM.

Innan implementation:

- Granska den senaste versionen av hela projektet.
- Läs tidigare dokumentation och utvecklingsplaner.
- Identifiera befintliga funktioner och tekniska beroenden.
- Identifiera vilken version som faktiskt är produktionsversion.
- Kontrollera Git-status och deployment-struktur.
- Identifiera potentiella regressioner.
- Skapa kontinuitetsdokumentationen.
- Skapa en prioriterad utvecklingsplan.

Undersök även aktuella officiella regler, kategorier, deadlines och bedömningskriterier för Hevy Labs.

Mina främsta målsättningar är:

1. Design och användarupplevelse.
2. Användning av AI.

Genomför en inledande AI Audit.

Identifiera:

- Vilken pose tracking-teknik som används.
- Om tracking använder machine learning.
- Vilka förtränade modeller som används.
- Om inferens sker lokalt eller på servern.
- Vilka funktioner som bygger på traditionella algoritmer.
- Vilka funktioner som faktiskt använder AI.
- Hur detta förhåller sig till Hevy Labs bedömningskriterier.

Använd verifierbara officiella källor.

Presentera en kort inledande rapport med projektets nuvarande kvalitet, utvecklingsprioriteringar, tekniska risker och vilka funktioner som sannolikt ger störst konkurrensfördel.

---

# PHASE 1 — AUTHENTICATION, OAUTH & VERSION CONSISTENCY

PRIORITET: KRITISK.

Rekommenderad resonemangsnivå: HIGH.

Det finns ett konkret och allvarligt problem med inloggningen på mobil.

## 1.1 Nuvarande problem

När jag försöker logga in på H-FORM med mobilen händer följande:

1. Jag öppnar H-FORM.
2. Jag loggar in med Hevy.
3. Jag kommer till en felsida som säger att något har gått fel.
4. Jag trycker på "Försök igen".
5. Jag loggar in med Hevy igen.
6. Inloggningen lyckas, men jag omdirigeras till en äldre version av H-FORM.

Detta är inte acceptabelt i en färdig produkt.

Identifiera den faktiska grundorsaken till båda problemen:

- Varför första inloggningsförsöket misslyckas.
- Varför det andra försöket leder till en äldre version.

Utgå inte från att problemen nödvändigtvis har samma grundorsak.

## 1.2 Fullständig autentiseringsgranskning

Undersök relevanta delar av:

- Hevy OAuth-flödet.
- Redirect URIs.
- OAuth callback.
- Authorization code exchange.
- State validation.
- PKCE, om det stöds eller används.
- Token expiration.
- Token refresh, om det stöds.
- Session persistence.
- Cookies.
- SameSite-inställningar.
- Secure cookie attributes.
- Browser storage.
- Cross-origin requests.
- Vercel deployment-konfiguration.
- Environment variables.
- Production URLs.
- Preview deployment URLs.
- Äldre versionsspecifika HTML-filer.
- Hardcoded redirects.
- Routing.
- Cache headers.
- Service workers, om sådana redan finns.
- Safari och Chrome på mobil.
- Hantering av externa webbläsare och återgång från Hevy.

Kontrollera hela autentiseringsflödet från första klicket till att rätt autentiserad applikationsversion visas.

Identifiera problemet genom faktisk kodgranskning, loggar och reproduktion där det är möjligt.

Kringgå inte säkerhetsmekanismer för att få inloggningen att fungera.

## 1.3 Enhetlig produktionsversion

Skapa en tydlig och konsekvent struktur där användaren alltid kommer tillbaka till rätt produktionsversion efter autentisering.

Använd en stabil canonical production URL och en stabil OAuth callback-struktur där det är tekniskt lämpligt.

Autentiseringsflödet ska inte vara beroende av gamla versionsspecifika filnamn eller föråldrade deployment-URL:er.

Säkerställ att:

- Inloggning leder till rätt aktuell produktionsversion.
- Retry-flödet inte leder till en äldre version.
- Gamla länkar hanteras på ett kontrollerat sätt.
- Utvecklings- och previewmiljöer inte blandas ihop med produktion.
- Befintliga användarsessioner hanteras korrekt.
- Framtida uppdateringar inte återintroducerar samma problem.

Ändra inte externa OAuth-inställningar eller produktionskonfiguration utan att först identifiera vilka konsekvenser ändringen får.

Om en ändring kräver min åtkomst till Hevys utvecklarportal ska du förklara exakt vad jag behöver göra.

## 1.4 Sömlös inloggning

Önskat beteende:

- Användaren trycker på "Continue with Hevy".
- Användaren autentiserar sig.
- Användaren återvänder till rätt H-FORM-version.
- Relevant data synkroniseras.
- Applikationen blir användbar utan ytterligare manuella steg.

Hantera även:

- Första inloggning.
- Återkommande användare.
- Utloggning.
- Utgångna sessioner.
- Avbruten autentisering.
- Nekad behörighet.
- Tillfälliga nätverksfel.
- Upprepade inloggningsförsök.
- Återgång från externa appar.
- Öppning i ny flik.
- Uppdatering av sidan.

Skapa begripliga felmeddelanden med fungerande återhämtningsalternativ.

Undvik redirect loops och oändliga laddningsskärmar.

## 1.5 Testmatris

Verifiera så långt tillgängliga verktyg tillåter:

- iOS Safari.
- iOS Chrome.
- Android Chrome.
- Windows Chrome.
- Windows Edge.
- Desktop Safari där det är tillgängligt.
- Privat webbläsarsession.
- Ny användarsession.
- Befintlig användarsession.
- Utgången session.
- Långsam nätverksanslutning.
- Återgång efter OAuth.
- Installerad PWA när den senare implementerats.

Skilj tydligt mellan riktiga enhetstester, webbläsaremulering och kodbaserad verifiering.

Påstå inte att mobilinloggningen är verifierad på en fysisk enhet om den endast har testats genom emulering.

Denna fas ska prioriteras före kosmetiska förbättringar.

---

# PHASE 2 — BODY & 3D MODEL FINALIZATION

Rekommenderad resonemangsnivå: EXTRA HIGH för komplex geometri, HIGH eller MEDIUM för enklare implementation och efterföljande tester.

Jag är mycket nöjd med den nuvarande övergripande modellen, färgkodningen och weighted exercise-visualiseringen.

Bevara dessa förbättringar.

## 2.1 Hål i överarmarna

När modellen sträcker ut armarna uppstår ett synligt tomrum på sidan av överarmen, nära biceps.

Det går att se genom armen.

Undersök:

- Mesh topology.
- Vertex connectivity.
- Skinning.
- Bone weights.
- Saknade faces.
- Inverterade normals.
- Felaktiga deformationer.
- Separation mellan geometrier.
- Backface culling.

Identifiera grundorsaken och åtgärda problemet permanent.

Lösningen ska fungera genom hela rörelseomfånget och under befintliga animationer.

Undvik visuella nödlösningar som bara fungerar från vissa kameravinklar.

## 2.2 Geometrin under armhålorna

På båda sidor av torson, under armhålorna och bredvid latissimus dorsi, finns fortfarande avkapad geometri.

En mindre separat geometri täcker endast delar av området.

Återskapa området så att det får:

- Sammanhängande geometri.
- Naturliga anatomiska övergångar.
- Korrekt deformation.
- Mjuka övergångar mellan bröstkorg, axlar, rygg och överarmar.
- Inga synliga hål eller skarvar.

Kontrollera särskilt rörelser där armarna befinner sig ovanför huvudet.

## 2.3 Armar som penetrerar torson

Vid exempelvis pull-ups syns det underifrån att delar av armarna går in i torson.

Minimera clipping genom att granska:

- Axelns rotationscentrum.
- Ledplacering.
- Scapulohumeral rörelse.
- Skulderbladens rörelse.
- Skinning.
- Deformation.
- Överarmens position relativt bröstkorgen.

Bibehåll anatomiskt realistiska rörelser.

Flytta inte bara ut armarna så långt att rörelsen i stället blir anatomiskt felaktig.

## 2.4 Fullständig geometrisk kvalitetskontroll

Granska hela modellen systematiskt efter:

- Hål.
- Oavsiktliga öppna kanter.
- Överlappande ytor.
- Z-fighting.
- Inverterade normals.
- Onaturliga skarvar.
- Synliga avkapningar.
- Flytande geometrier.
- Felaktiga deformationer.
- Oavsiktlig clipping.
- Muskelgeometrier som penetrerar huden felaktigt.

Automatisera kontroller där det är möjligt och komplettera med visuell granskning.

## 2.5 Serratus anterior

Muskelgruppens placering är generellt bra, men dess nuvarande utformning ser ut som flera små separata klumpar.

Förbättra:

- Form.
- Fiberorientering.
- Anatomiska infästningar.
- Övergångar mot bröstmusklerna.
- Relation till revbenen.
- Integration med kroppens övriga geometri.

Undersök möjligheten att skapa en subtil definition av revbenen.

Implementera detta endast om det förbättrar modellens visuella kvalitet.

Undvik ett överdrivet skelettliknande utseende.

## 2.6 Serratus anterior och biceps short head

Det ser ut som att serratus anterior och biceps short head skär in i varandra i vissa positioner.

Undersök om detta beror på felaktig muskelplacering, mesh, deformation, proportioner eller kameravinkel.

Verifiera mot tillförlitliga anatomiska referenser och korrigera eventuella fel.

## 2.7 Gracilis och insida lår

Granska gracilis samt relevanta adductor- och abductor-muskler.

I området kring skrevet finns en tydlig kvadratisk avkapning med närmast 90-gradiga kanter.

Åtgärda detta med:

- Anatomiskt rimliga infästningar.
- Naturlig avsmalning.
- Organiska övergångar.
- Korrekt relation till bäckenet.
- Sammanhängande geometri.

Bevara den tidigare lyckade förbättringen av hip flexors med mjuk skuggning och gradvis avtoning.

## 2.8 Ansikte

Förbättra ansiktets geometri och proportioner.

Förfina:

- Näsa.
- Öron.
- Käklinje.
- Haka.
- Kindben.
- Ögonhålor.
- Ögonbrynsregion.
- Läppar.
- Panna.
- Övergång mellan huvud och nacke.

Ge modellen ett neutralt, atletiskt och naturligt uttryck med mer personlighet.

Undvik uncanny valley och överdriven realism som bryter mot den befintliga estetiken.

## 2.9 Händer och fingrar

Förbättra:

- Knogar.
- Fingerleder.
- Fingerproportioner.
- Tummens anatomi.
- Handflatans form.
- Fingrarnas naturliga böjning.
- Grepp runt träningsredskap.

Kontrollera att fingrarna inte penetrerar varandra eller träningsredskap på ett synligt felaktigt sätt.

## 2.10 Fötter och tår

Modellen ser för närvarande ut att ha simhud mellan tårna.

Förbättra:

- Separation mellan tårna.
- Individuella tåformer.
- Tåleder.
- Fotvalv.
- Häl.
- Kontakt med underlaget.
- Övergång mellan fot och underben.

Bibehåll naturlig anatomisk sammanbindning vid tåbaserna.

## 2.11 Bicep curl — träningsutrustning

Korrigera kabelmaskinen:

- Vänd eller omplacera weight selector pin så att den sitter på sidan mot personen som tränar och inte penetrerar ställningen.
- Skapa realistiska övre infästningar för viktmagasinets guide rods.
- Centrera viktmagasinet mellan maskinens stolpar.
- Eliminera kollisionen mellan styrstång och pulley.
- Kontrollera kabeldragning, trissor, viktplattornas rörelse och mekanisk frigång.

Maskinen ska visuellt och mekaniskt kunna fungera i verkligheten.

## 2.12 Bevara befintliga kvaliteter

Bevara:

- Primary muscle-färger.
- Secondary muscle-färger.
- Involved muscle-färger.
- Weighted exercise-visualisering.
- Hip flexors.
- Modellens övergripande visuella identitet.

## 2.13 Modellprestanda

Öka detaljnivån utan onödigt hög polygonmängd.

Undersök:

- LOD.
- Optimerad geometri.
- Normal maps.
- Draw calls.
- GPU-belastning.
- Minnesanvändning.
- Animationsprestanda.

Den förbättrade modellen måste fortfarande fungera väl på mobil.

---

# PHASE 3 — MOBILE-FIRST EXPERIENCE & PERFORMANCE

PRIORITET: MYCKET HÖG.

Rekommenderad resonemangsnivå: HIGH för arkitektur och prestanda, MEDIUM för UI-implementation.

H-FORM ska i första hand fungera exceptionellt bra på mobil.

Användaren kommer huvudsakligen använda sin mobil när den tränar, loggar träningspass i Hevy och analyserar sin form.

Mobilversionen får inte kännas som en nedskalad desktopversion.

Desktop ska fortfarande fungera lika bra som tidigare.

## 3.1 Touch-optimerad 3D-modell

Granska och förbättra all interaktion med 3D-modellen på touchskärmar.

Implementera eller förfina:

- Rotation med ett finger.
- Pinch-to-zoom.
- Panorering med två fingrar där det är lämpligt.
- Naturlig rotationshastighet.
- Mjuk inertia.
- Rimliga zoomgränser.
- Återställning av kameran.
- Snabbt byte mellan fram- och baksida.
- Tillförlitlig markering av individuella muskler.

Interaktionen ska fungera även när användaren håller mobilen med en hand.

Undvik att ett försök att rotera modellen av misstag väljer en muskel.

Skilj mellan tap, drag och pinch gestures.

Undvik konflikter mellan modellinteraktion och sidans scrollning.

Undvik oavsiktlig webbläsarzoom inne i modellens interaktionsområde utan att förhindra tillgänglig zoom på resten av sidan.

## 3.2 Muskelinteraktion på mobil

Funktioner som på desktop bygger på hover måste ha en naturlig motsvarighet på mobil.

När användaren trycker på en muskel ska den:

- Markeras tydligt.
- Kunna framhävas visuellt.
- Visa relevant information.
- Vara enkel att avmarkera.
- Inte orsaka oavsiktliga kamerarörelser.

Bevara den befintliga visuella effekten där muskler framhävs och kan förskjutas utåt vid interaktion, men anpassa den för touch.

Undersök hur små eller närliggande muskelgrupper kan väljas tillförlitligt utan att användaren behöver zooma in extremt mycket.

## 3.3 Responsiv layout

Granska samtliga huvudvyer:

- Home.
- Body.
- Activity.
- Recovery.
- Coach.
- Exercise Library.
- Settings.
- Authentication.

Kontrollera:

- Små mobilskärmar.
- Stora mobilskärmar.
- Tablets.
- Desktop.
- Portrait.
- Landscape.
- Safe areas.
- Dynamic viewport height.
- Mobilens adressfält.
- Tangentbordets påverkan på layouten.
- Textstorlekar.
- Touch targets.
- Scrollning.
- Menyplacering.
- Modaler.
- Bottom sheets.

Viktiga kontroller ska vara lätta att nå med tummen.

Sikta på minst cirka 44 × 44 CSS-pixlar för centrala touch targets där det är lämpligt.

Undvik horisontell overflow, avklippt innehåll och kontroller som hamnar bakom webbläsarens gränssnitt.

## 3.4 Muscles-menyn

När användaren trycker på Muscles i någon av Body-vyerna ska menyn inte bara ploppa fram.

Skapa en mjuk öppnings- och stängningsanimation.

Menyn ska:

- Glida in från en naturlig riktning.
- Ha subtil opacity-transition.
- Använda välbalanserad easing.
- Glida tillbaka vid stängning.
- Fungera konsekvent i alla Body-vyer.
- Fungera på mobil och desktop.
- Respektera prefers-reduced-motion.
- Kunna avbrytas utan visuella hopp.

Utgå från ungefär 200–350 ms och justera utifrån användarupplevelsen.

På mobil kan en bottom sheet eller annan touch-anpassad lösning användas om den passar befintlig design bättre.

## 3.5 Coach på gymmet

Optimera Coach för verklig mobilanvändning under träning.

Användaren kan befinna sig flera meter från mobilen när en övning analyseras.

Prioritera:

- Tydlig repetitionsräkning.
- Stor och läsbar tidtagning.
- Tydliga tracking-indikatorer.
- Enkel start och stopp.
- Läsbar formfeedback på avstånd.
- Enkel kameraväxling.
- Front- och rear-camera support.
- Korrekt hantering av spegelvänd kamera.
- Portrait- och landscape-läge.
- Tydliga kamerabehörigheter.
- Hantering av förlorad tracking.
- Enkel återgång till pågående analys.

Undersök Screen Wake Lock API eller motsvarande lösning för att förhindra att skärmen släcks under en aktiv analys.

Hantera situationer där användaren växlar mellan H-FORM och Hevy.

Återställ relevant sessionstillstånd där det är möjligt.

Var tydlig med webbläsarnas begränsningar kring kamera och bakgrundsaktivitet.

Undvik att kameran fortsätter användas när den inte behövs.

## 3.6 Mobilens 3D- och trackingprestanda

Optimera för verklig användning på mobila enheter.

Undersök:

- Adaptiv renderingsupplösning.
- Begränsning av device pixel ratio.
- Dynamisk kvalitetsnivå.
- Lazy loading.
- GPU-belastning.
- Minnesanvändning.
- Batteriförbrukning.
- Onödiga animation loops.
- WebGL context loss.
- Resursfrigöring.
- Tracking inference rate.
- Onödiga re-renders.

Sikta på stabila 60 FPS på lämpliga moderna enheter.

På svagare enheter ska en stabil lägre kvalitetsnivå prioriteras framför återkommande lag spikes.

Undvik att sänka kvaliteten på pose tracking så mycket att analysen blir otillförlitlig.

## 3.7 Hevy caching och omedelbar navigering

Nuvarande problem:

När jag öppnar Body laddas Hevy-data in under cirka 4–5 sekunder.

Om jag går till Home och sedan tillbaka till Body behöver samma data laddas in igen.

Implementera en genomtänkt caching- och synkroniseringsarkitektur.

Första besöket:

- Ladda nödvändig data.
- Bearbeta och lagra resultatet.

Efterföljande navigering:

- Visa redan inläst data omedelbart.
- Behåll relevanta beräkningar och tillstånd.
- Undvik upprepade blockerande API-anrop.
- Uppdatera data i bakgrunden.

När ett nytt träningspass genomförts:

- Identifiera förändringen så snart Hevy API:s möjligheter tillåter.
- Hämta uppdaterad information.
- Uppdatera berörda värden och visualiseringar.
- Undvik fullständig omladdning.

Undersök:

- Shared application state.
- In-memory caching.
- Stale-while-revalidate.
- Request deduplication.
- Cache invalidation.
- Timestamp-baserad synkronisering.
- Incremental updates.
- Memoization.
- Uppdatering vid återgång till aktiv flik.
- Manuell refresh.

Kontrollera vad Hevy API faktiskt stödjer.

Separera cache mellan användare och rensa användarspecifik data vid utloggning.

Lagra inte autentiseringsuppgifter osäkert.

Sikta på under 200 ms till synligt cachat Body-innehåll där det är tekniskt möjligt.

Mät före och efter.

## 3.8 Mobile QA

Testa centrala användarflöden på representativa mobilstorlekar.

Granska särskilt:

- Inloggning.
- Navigering.
- Muskelval.
- Rotation.
- Zoom.
- Menyer.
- Recovery.
- Kamera.
- Formanalys.
- Byte mellan Hevy och H-FORM.

Mobilversionen ska inte betraktas som färdig enbart för att layouten är responsiv.

Den måste även vara praktiskt användbar under verkliga träningsförhållanden.

---

# PHASE 4 — RECOVERY INTELLIGENCE

Rekommenderad resonemangsnivå: HIGH.

Recovery ska utvecklas från en huvudsakligen visuell funktion till en interaktiv och användbar återhämtningsassistent.

## 4.1 Belastningsindikering

Om en muskelgrupp har tränats över användarens individuella referensvolym ska detta framgå tydligt.

Skapa ett konsekvent visuellt system för:

- Normal belastning.
- Förhöjd belastning.
- Hög belastning.
- Rapporterade besvär.
- Otillräcklig information.

Använd exempelvis varmare eller röda färger för hög belastning.

Komplettera färgerna med text och symboler.

Hög träningsvolym är inte automatiskt överträning eller skada.

Separera dessa begrepp tydligt.

## 4.2 Klickbar muskelinformation

När användaren väljer en muskelgrupp ska relevant information kunna visas:

- Senaste träningspass.
- Senast tränad tidpunkt.
- Aktuell träningsvolym.
- Individuell referensvolym.
- Avvikelse från referensvolym.
- Relevanta övningar.
- Belastningstrend.
- Rapporterade besvär.
- Förklaring till aktuell markering.
- Praktiska förslag på nästa steg.

Visa endast information som faktiskt kan beräknas eller hämtas.

Undvik falsk precision.

## 4.3 Interaktiv Recovery Assistant

Skapa en dynamisk hjälpmeny där användaren kan beskriva hur en muskelgrupp känns.

Exempel:

"How does your shoulder feel today?"

Svarsalternativ:

- Fully recovered.
- Mild muscle soreness.
- Significant muscle soreness.
- Unusual fatigue.
- Discomfort during movement.
- Sharp or unusual pain.
- Reduced range of motion.
- Unsure.

Använd svaren tillsammans med träningshistoriken för att ge försiktiga och relevanta förslag.

Behandla exempelvis:

- Anpassning av träningsvolym.
- Anpassning av intensitet.
- Extra återhämtning.
- Alternativa övningar.
- Uppföljning av symtom.
- När användaren bör avstå från en provocerande rörelse.
- När professionell bedömning kan vara lämplig.

## 4.4 Vetenskaplig grund

Granska rekommendationer mot tillförlitliga källor:

- Systematiska översikter.
- Metaanalyser.
- Peer-reviewed forskning.
- Etablerade idrottsmedicinska organisationer.
- Officiella medicinska riktlinjer.

Dokumentera källorna.

Hitta inte på studier, DOI-nummer eller vetenskapliga samband.

Implementera en lättillgänglig Sources & Limitations-sektion.

H-FORM får inte påstå sig kunna diagnostisera skador eller exakt fastställa biologisk återhämtning.

## 4.5 Avvikande träningsprestationer

Exempel:

Set 1: 80 kg × 10 reps.

Set 2: 80 kg × 2 reps.

Identifiera betydande prestationsförändringar genom att analysera tillgänglig information om:

- Reps.
- Vikt.
- Tidigare set.
- Historisk prestation.
- Övningstyp.
- Settyp.
- RPE/RIR.
- Vilotid.
- Anteckningar.

Ta hänsyn till naturliga förklaringar:

- Dropsets.
- Uppvärmningsset.
- Rest-pause.
- Avsiktliga förändringar.
- Failure.
- Avbrutna set.
- Felregistrerad data.
- Normal trötthet.

Vid en betydande avvikelse ska H-FORM kunna fråga:

"We noticed an unusual drop in performance during your last set. What happened?"

Möjliga svar:

- Intentional.
- Fatigue.
- Pain or discomfort.
- Possible injury.
- Interrupted set.
- Logging mistake.
- Other.
- Dismiss.

Registrera aldrig en skada automatiskt enbart på grund av prestationsförsämring.

Undvik upprepade frågor om samma händelse.

## 4.6 Flerspråkig analys av Hevy Notes

Undersök möjligheten att analysera träningsanteckningar från Hevy för att identifiera smärta, skador och relevanta besvär.

Exempel:

- "Jag skadade axeln."
- "Fick ont i vänster armbåge."
- "Sharp pain in my lower back."
- "Had to stop because of knee pain."
- "Me duele el hombro."

Stöd så många språk som praktiskt möjligt.

Hantera kontext, negationer och historiska besvär.

Exempel som inte automatiskt ska klassificeras som en aktuell skada:

- "Ingen smärta idag."
- "Axeln gör inte ont längre."
- "Finally training pain-free."
- "Previous injury has healed."

Identifiera om möjligt:

- Kroppsdel.
- Vänster eller höger sida.
- Övning.
- Datum.
- Träningspass.
- Besvärens beskrivning.
- Historiskt eller aktuellt besvär.
- Tolkningens tillförlitlighet.

Visa originalanteckningen och låt användaren bekräfta, korrigera eller avfärda tolkningen.

## 4.7 Integration med Activity och Recovery

Relevanta besvär ska kunna visas i:

- Activity.
- Recovery.
- Berörd muskelgrupp.
- Relevant träningshistorik.

Visa exempelvis de tre senaste relevanta träningspassen tillsammans med tillhörande anteckningar när sådan data finns.

Användaren ska kunna:

- Bekräfta besvär.
- Redigera information.
- Markera att besväret gått över.
- Ta bort registreringen.
- Följa utvecklingen över tid.

Hantera informationen som känsliga personuppgifter.

Undersök lokala och integritetsvänliga analysmetoder innan externa AI-tjänster används.

Skicka inte personliga träningsanteckningar eller hälsorelaterad information till externa AI-tjänster utan tydlig information och användarens samtycke.

---

# PHASE 5 — COACH REBUILD & EXPANSION

Rekommenderad resonemangsnivå: EXTRA HIGH för komplex analyslogik, HIGH eller MEDIUM för rutinmässig implementation.

Granska den befintliga Coach-implementationen och tidigare utvecklingsplaner.

## 5.1 Rep Counter

Förbättra repetitionsräkning genom:

- Pose estimation.
- Ledvinklar.
- Rörelsefaser.
- Rörelseriktning.
- Range of motion.
- Hysteresis.
- Temporal smoothing.
- Confidence thresholds.
- Övningsspecifika rörelsemönster.

Skilj mellan:

- Fullständiga repetitioner.
- Partiella repetitioner.
- Förberedande rörelser.
- Oavsiktliga rörelser.
- Pauser.
- Tracking-fel.
- Förlorad kamerakontakt.

Undvik dubbelräkning.

## 5.2 Form Analysis

Utveckla övningsspecifik analys av:

- Ledvinklar.
- Kroppslinjering.
- Symmetri.
- Rörelseomfång.
- Stabilitet.
- Tempo.
- Kompensationsrörelser.
- Avvikelser från relevanta rörelsemönster.

Ge kort, tydlig och användbar feedback.

Ta hänsyn till individuella anatomiska variationer, kameravinklar och begränsningar i tvådimensionell videoanalys.

Ge ingen säker bedömning när tracking-kvaliteten är otillräcklig.

## 5.3 Static Holds

Implementera automatisk tidtagning för statiska övningar såsom:

- Planche.
- Front lever.
- Back lever.
- L-sit.
- Handstand.
- Plank.
- Wall sit.
- Dead hang.

Systemet ska kunna:

1. Identifiera startposition.
2. Starta tidtagning automatiskt.
3. Analysera positionen under hållet.
4. Tillåta mindre naturliga variationer.
5. Identifiera försämrad position.
6. Hantera tillfälliga tracking-fel.
7. Pausa eller avsluta tidtagningen när kriterierna inte längre uppfylls.
8. Presentera resultatet.

Visa gärna separat:

- Total hold time.
- Valid hold time.
- Longest continuous valid hold.
- Stability.
- Relevant form feedback.

Utgå även från tidigare dokumenterade krav.

## 5.4 Exercise Library

Målet är att samtliga relevanta övningar i Hevys övningsbibliotek ska kunna göras tillgängliga i Coach.

Detta gäller även övningar som saknar egna 3D-animationer.

Separera arkitekturellt:

- Exercise metadata.
- Exercise identification.
- Pose tracking.
- Rep counting.
- Static hold timing.
- Form analysis.
- 3D-animation.
- Muscle activation visualization.
- Coaching feedback.

Skapa ett skalbart register med övningsprofiler.

Profilerna ska kunna definiera:

- Exercise ID.
- Exercise family.
- Movement type.
- Equipment.
- Relevant joints.
- Recommended camera angle.
- Rep detection logic.
- Static hold criteria.
- Form rules.
- Confidence requirements.
- Supported features.
- Validation status.

Återanvänd gemensam logik för liknande rörelsemönster.

Markera tydligt vilka övningar som har:

- Fullständigt verifierat Coach-stöd.
- Grundläggande stöd.
- Experimentellt stöd.
- Otillräckligt underlag för tillförlitlig analys.

Visa aldrig påhittad analys för en övning som saknar fungerande stöd.

---

# PHASE 6 — ADVANCED ANIMATION & BIOMECHANICAL VALIDATION

Rekommenderad resonemangsnivå: HIGH / EXTRA HIGH.

## 6.1 Strategi för 3D-animationer

Undersök först vilka befintliga resurser som finns i Hevy, Hub eller andra tillåtna källor.

Kontrollera användningsrättigheter och tekniska integrationsmöjligheter.

Jag vill inte lägga enorma mängder utvecklingstid på att manuellt animera hundratals enkla övningar om befintliga resurser kan användas.

Skapa en prioriterad lista över övningar som verkligen gynnas av detaljerade 3D-animationer.

Prioritera utifrån:

- Teknisk komplexitet.
- Vanliga utförandefel.
- Pedagogisk nytta.
- Konsekvenser av felaktigt utförande.
- Popularitet.
- Möjlighet till tillförlitlig analys.
- Utvecklingskostnad.

Potentiella kandidater:

- Squat.
- Deadlift.
- Romanian deadlift.
- Bench press.
- Overhead press.
- Barbell row.
- Pull-up.
- Dip.
- Muscle-up.
- Planche.
- Front lever.
- Handstand push-up.

Skapa en prioriteringsmatris.

Påbörja inte massproduktion av hundratals animationer innan strategin har utvärderats.

## 6.2 Anatomisk validering

Återanvänd tidigare valideringsmetoder och kontrollera:

- Realistiska ledvinklar.
- Korrekt rörelseomfång.
- Naturliga rotationer.
- Rimliga ledcentrum.
- Skulderbladens rörelser.
- Ryggradens position.
- Bäckenets rörelse.
- Anatomiskt möjliga positioner.

## 6.3 Biomekanisk validering

Kontrollera:

- Övningsteknik.
- Rörelsebana.
- Momentarmar.
- Belastningsriktning.
- Stabilisering.
- Tyngdpunkt.
- Kontaktpunkter.
- Kraftöverföring.

## 6.4 Fysisk validering

Bedöm rörelser som om modellen befinner sig i jordens gravitation, cirka 9,81 m/s².

Undersök om positionen kan upprätthållas med aktuella kontaktpunkter och externa krafter.

Vid statiska positioner ska tyngdpunkt, stödyta och kraftmoment vara rimliga.

Vid dynamiska rörelser ska acceleration, rörelsemängd och externa krafter beaktas.

En planche ska exempelvis ha en realistisk framåtlutning och handplacering som gör det möjligt att balansera kroppen.

Dokumentera vilka kontroller som är faktiska beräkningar och vilka som är visuella eller heuristiska bedömningar.

## 6.5 Kollisionskontroll

Kontrollera:

- Kroppsdelar mot varandra.
- Händer mot träningsredskap.
- Fötter mot golv.
- Skivstänger mot kroppen.
- Viktskivor mot utrustning.
- Kablar och trissor.
- Bänkar och stöd.
- Flytande geometrier.
- Oavsiktlig glidning längs underlaget.

## 6.6 Visuell validering

Granska varje animation från:

- Front.
- Back.
- Left.
- Right.
- Top.
- Bottom.
- Diagonala kameravinklar.

Kontrollera startposition, mellanlägen, ytterlägen och återgång.

Använd automatiserade samplingar av animationens tidslinje där det är möjligt.

Dokumentera varje animations valideringsstatus.

## 6.7 Dynamisk muskelaktivering

Undersök möjligheten att visa hur musklernas relativa aktivitet förändras under olika rörelsefaser.

Exempelvis under en squat kan vissa muskler lysa starkare när deras relativa bidrag förväntas vara större och bli mer nedtonade i andra faser.

Undersök:

- Rörelsefas.
- Ledvinklar.
- Belastningsriktning.
- Momentarmar.
- Koncentrisk fas.
- Excentrisk fas.
- Isometrisk stabilisering.
- Biomekanisk forskning.
- Relevant EMG-forskning.

Bevara färgkodningen för Primary, Secondary och Involved.

Använd exempelvis dynamisk ljusstyrka, emissive intensity eller opacity.

Implementera mjuka övergångar utan blinkningar.

Funktionen ska beskrivas som en uppskattad pedagogisk visualisering, inte som en faktisk individuell EMG-mätning.

Börja med en avgränsad squat-prototyp.

Utvärdera vetenskaplig trovärdighet, visuell tydlighet, prestanda, användarnytta och skalbarhet innan funktionen expanderas.

---

# PHASE 7 — PROGRESSIVE WEB APP & NOTIFICATIONS

Rekommenderad resonemangsnivå: MEDIUM / HIGH.

## 7.1 PWA

Utveckla H-FORM till en genomarbetad Progressive Web App.

Undersök och implementera lämpliga delar av:

- Web App Manifest.
- Service Worker.
- App icons.
- Maskable icons.
- Splash screen support.
- Standalone display mode.
- Theme colors.
- Safe area support.
- Offline fallback.
- Asset caching.
- Kontrollerad uppdateringshantering.
- Installationsflöde för iOS och Android.

Använd befintlig H-FORM-logotyp och appikon.

Versionshanteringen är särskilt viktig med tanke på det tidigare problemet där användaren omdirigerades till äldre versioner.

Säkerställ att:

- Service workers inte låser användaren till en äldre version.
- Nya uppdateringar kan upptäckas.
- Cachelagrade assets hanteras korrekt.
- Autentiseringsflödet fungerar även i installerat läge.
- Användarspecifik data inte exponeras mellan sessioner.
- Känsliga autentiseringssvar inte cachelagras olämpligt.

Verifiera aktuellt webbläsarstöd och dokumentera plattformsbegränsningar.

## 7.2 Push notifications

Undersök frivilliga pushnotiser för:

- Ovanlig prestationsförändring.
- Uppföljning av rapporterade besvär.
- Tillgänglig träningsanalys.
- Recovery check-in.
- Viktiga synkroniseringshändelser.

Exempel:

"We noticed an unusual change in your last workout. Would you like to review it?"

Notiser ska:

- Vara helt frivilliga.
- Kräva aktivt samtycke.
- Kunna stängas av individuellt.
- Undvika känslig information på låsskärmen.
- Undvika onödiga påminnelser.
- Respektera användarens inställningar.

Verifiera vilken backend, synkronisering och vilka Hevy API-funktioner som krävs.

Påstå inte att notiser kan levereras i bakgrunden om den nödvändiga infrastrukturen saknas.

---

# PHASE 8 — FINAL UI/UX POLISH

Rekommenderad resonemangsnivå: MEDIUM.

Behåll den nuvarande visuella riktningen.

Höj detaljnivån genom att granska:

- Mikrointeraktioner.
- Sidövergångar.
- Knappanimationer.
- Hover states.
- Pressed states.
- Menyöppningar.
- Modal transitions.
- Loading states.
- Skeleton loaders.
- Empty states.
- Error states.
- Success feedback.
- Scroll behavior.
- Typografi.
- Spacing.
- Ikonstorlekar.
- Visuell hierarki.
- Touch targets.
- Responsivitet.
- Tillgänglighet.
- Konsekvent rörelsedesign.

Alla animationer ska ha ett tydligt syfte och kännas snabba, mjuka och naturliga.

Undvik överdrivna effekter.

H-FORM ska kännas som en premiumprodukt med en egen identitet som samtidigt harmonierar med Hevys designspråk.

Mobile-first-principen ska genomsyra samtliga designbeslut.

---

# PHASE 9 — AI STRATEGY, QUALITY ASSURANCE & HEVY LABS

Rekommenderad resonemangsnivå: HIGH.

## 9.1 AI Strategy

Utgå från den AI Audit som genomfördes i Phase 0.

Utvärdera potentiella AI-funktioner:

- AI-baserad formanalys.
- Personlig teknikfeedback.
- Flerspråkig analys av träningsanteckningar.
- Individuell anomalidetektion.
- Anpassad Recovery Assistant.
- Identifiering av rörelsefaser.
- Personliga rörelsereferenser.
- Jämförelse av teknik över tid.
- Adaptiva rekommendationer.

Bedöm varje alternativ utifrån:

- Faktisk användarnytta.
- Teknisk genomförbarhet.
- Kostnad.
- Integritet.
- Latency.
- Tillförlitlighet.
- Differentiering.
- Relevans för Hevy Labs.

Integrera AI där det förbättrar produkten på ett meningsfullt sätt.

Undvik AI-funktioner som endast finns för att kunna använda begreppet AI i marknadsföringen.

Introducera inga betalda tjänster eller externa kostnader utan mitt godkännande.

Om en viktig AI-funktion behöver implementeras i en tidigare fas ska detta framgå av utvecklingsplanen.

## 9.2 Performance Audit

Undersök:

- Onödiga re-renders.
- Duplicerade API-anrop.
- Minnesläckor.
- Event listeners som inte tas bort.
- Onödiga animation loops.
- WebGL resources som inte frigörs.
- Onödigt stora assets.
- Blockerande JavaScript.
- Upprepade kostsamma beräkningar.
- Shader compilation.
- Draw calls.
- GPU-belastning.
- Batteriförbrukning.
- Navigering mellan huvudvyer.

Mät före och efter där det är möjligt.

Dokumentera faktiskt uppnådda förbättringar.

## 9.3 Slutlig användargranskning

Testa applikationen som en verklig användare.

Granska hela användarresan:

1. Första besöket.
2. Inloggning med Hevy.
3. Synkronisering.
4. Navigering.
5. Body.
6. Muskelinteraktion.
7. Activity.
8. Recovery.
9. Exercise Library.
10. Coach.
11. Repetitionsräkning.
12. Static holds.
13. Formfeedback.
14. Byte mellan Hevy och H-FORM.
15. Installation som PWA.
16. Uppdatering till ny version.
17. Utloggning.
18. Återinloggning.

Granska särskilt mobilupplevelsen.

Identifiera och åtgärda kritiska problem innan projektet betraktas som färdigt.

## 9.4 Hevy Labs Readiness

Kontrollera aktuella officiella regler och bedömningskriterier på nytt.

Bedöm:

- Produktens starkaste egenskaper.
- Designkvalitet.
- Användarupplevelse.
- Faktisk AI-användning.
- Teknisk stabilitet.
- Differentiering.
- Vilka funktioner som bör demonstreras.
- Vilka experimentella funktioner som bör döljas eller skjutas upp.

Prioritera en stabil och genomarbetad produkt framför ett stort antal halvfärdiga funktioner.

---

# FUTURE ROADMAP — BEVARA TIDIGARE IDÉER

Följande funktioner ska finnas kvar i roadmap men vänta tills kärnfunktionerna är stabila.

## Prebuilt Technique Analysis Sessions

- Färdiga teknikpass baserade på träningssplit.
- Muskelgruppsspecifika analyspass.
- Import av befintliga Hevy-rutiner.
- Möjlighet att genomföra dessa som analyspass utan att ersätta Hevys träningslogg.

## Compound Lift Diagnostics

- Identifiering av rörelsefaser.
- Analys av sticking points.
- Identifiering av potentiella tekniska begränsningar.
- Förslag på relevanta kompletteringsövningar.
- Evidensbaserade rekommendationer.
- Möjlighet att föreslå förändringar i träningsrutiner.

Förändringar av användarens befintliga Hevy-rutiner ska alltid kräva användarens godkännande.

---

# DEFINITION OF DONE

En uppgift får endast markeras som slutförd när:

- Funktionen är implementerad.
- Koden är integrerad i befintlig applikation.
- Relevanta tester har genomförts.
- Befintliga funktioner har kontrollerats för regressioner.
- Visuella ändringar har granskats visuellt där det är möjligt.
- Mobil och desktop har beaktats.
- Prestandapåverkan har bedömts.
- Dokumentationen har uppdaterats.
- Kända begränsningar har dokumenterats.

Använd befintliga testverktyg samt exempelvis Playwright, automatiserade screenshots, browser developer tools och relevanta geometriska kontroller där dessa är tillgängliga.

Skilj mellan:

- Implemented.
- Tested.
- Visually verified.
- Device verified.
- Pending validation.

Påstå aldrig att en funktion har testats om du inte faktiskt har testat den.

Bevara senaste fungerande versionen.

Undvik att påverka produktionsmiljön innan relevanta tester har genomförts.

---

# RAPPORTERING

Kommunicera med mig på svenska.

Behåll applikationens användargränssnitt på engelska och följ befintliga kodkonventioner.

Efter varje större fas vill jag ha en kort sammanställning av:

- Genomförda förbättringar.
- Identifierade och åtgärdade problem.
- Tester och verifieringsresultat.
- Prestandaförbättringar.
- Kvarstående begränsningar.
- Nästa utvecklingssteg.
- Rekommenderad resonemangsnivå.

Dokumentera även beslut som du har fattat utan min uttryckliga vägledning.

---

# SLUTLIG INSTRUKTION

Börja med Phase 0.

Granska projektet, skapa utvecklingsplanen och kontinuitetsdokumentationen.

Prioritera därefter Phase 1 — Authentication, OAuth & Version Consistency.

Inloggningen måste fungera sömlöst på både mobil och desktop och alltid leda till rätt produktionsversion.

Fortsätt självständigt genom utvecklingsplanen så länge nästa moment kan genomföras effektivt med den aktuella resonemangsnivån.

När en annan resonemangsnivå är motiverad ska du skapa en checkpoint, rekommendera nivån och invänta att jag ändrar inställningen.

Du behöver inte invänta godkännande mellan normala utvecklingsmoment.

Om ett moment kräver ett avgörande produktbeslut, externa kostnader, nya behörigheter eller känslig datahantering som jag behöver godkänna, dokumentera detta och fortsätt med andra oberoende arbetsmoment där det är möjligt.

Var självkritisk.

Granska ditt eget arbete från en verklig användares perspektiv.

Prioritera kvalitet, mobilanvändbarhet, teknisk stabilitet, vetenskaplig trovärdighet och en genomarbetad användarupplevelse.

H-FORM ska kännas färdig ända ner på detaljnivå.

Börja nu.