# Tekniska beslut

## Fas 0

- Bevara den tidigare prompten byte för byte under docs/MASTER_PROMPT_4.3.23.md. Den nya uppdragsbeskrivningen är MASTER_PROMPT.md. Skälet är att återstart ska avse rätt uppdrag utan att förlora tidigare instruktioner.
- Behåll 8be2026 som referens och arbeta lokalt i feature/production-readiness. Inga externa inställningar, databaser eller användarkonton ändrades.
- Föreslå /app som säker standard vid okänd vy och tillåt bara namngivna interna destinationer. En retry är ett nytt försök och får aldrig ersätta state-kontrollen. Skilj den verifierade returbuggen från det okända första felet.
- Prioritera korrekt visualisering och demonstrerbar lokal maskininlärning. Inget kategorival, ingen betald AI och ingen tävlingsanmälan har gjorts. Motiveringar och källor finns i docs/PHASE_0.md.

## Fas 1 · Retur

Samma lista över interna vyer styr inloggning och återgång. Efter fel bevaras endast vy från en verifierad försöksspecifik cookie. Saknas matchning blir återgången /app utan sökparametrar. Den gamla generella state-cookien tillhör tidigare versioner och accepteras inte längre. Aktuella sjudagarssessioner påverkas inte. Fasta felkategorier ersätter interna felmeddelanden. Publik returadress kontrollerad mot Vercels faktiska omdirigering. Produktionsuppgifter används bara på sin värd.

## Fas 1b · Session och version

Enligt Hevys utvecklardokumentation kan en refresh-token bara användas en gång. Behåll därför låset om utfallet är okänt. Läs om anslutningen efter fel och använd en redan sparad förnyelse om sådan finns. Efter 45 sekunder med gammalt lås krävs ny anslutning. Tidsgränsen är vald för att överstiga normal tokenväxling och databasskrivning. Ett tillfälligt synkfel ska inte logga ut användaren. Utgångstid från serversessionen används vid återgång till fliken, utan att exponera cookien.

4.3.24 använder /app som ingång. Tillfälliga omdirigeringar låter oss återställa länkar utan långa webbläsarcacher. Fem senaste passen bevaras under /app/history via Profile och alla historiska sidor behålls i Git. Inga ändringar av Hevys registrerade adress, behörigheter eller databasstruktur.

## Fas 1c · Öppen Body-vy

När en frånkopplad flik åter blir synlig och servern bekräftar en ny session får den öppna Body-vyn en egen signal för synk. Användaren behåller vald vy och 3D-kamera. Testservern på loopback läser cachepolicy och aktiva sidor ur vercel.json. Samma HTTPS-kedja kan då upprepas utan användarkonto, hemligheter eller databasändringar.

WebKit rapporterade sporadiskt att bakgrundshämtningen av modellens yta misslyckades mellan en OAuth-retur och en omedelbar omladdning, även med cachepolicy. Därför får enbart spekulativ laddning en startmarginal på 350 ms och avbryts före start vid pagehide. Tiden är en teknisk avvägning. Direkt öppning av Body, kontakt med en övning och muspekare över en post begär fortfarande modellen omedelbart.

## Fas 2a · Sluten yta och axelrörelse

Grundytan har 50 002 unika punkter och 100 000 trianglar. Den tidigare animeringen delade den och lade in överlappande ändytor. Borttagning av trianglar utifrån första hörnets höjd vid armbågen lämnade 134 kantsegment med bara en granne i bindläget. Separata axellock hade fortfarande 352 kanter med fyra grannar. Felet syntes framifrån i början av en pull-up.

Återanvänd grundytans index och UV-öar. Förbered två uppsättningar lokala koordinater på den sammansvetsade ytan i Python med en gles Laplace-lösning och en korrigerad höjd arm. Vid uppspelning styr överarmens elevation och riktning i bröstkorgens koordinater övergången. Räkna om normalerna över UV-sömmar. Detta bevarar befintlig framsidesrendering och eliminerar gamla ändytor. Skulderbladets inverkan approximeras i ytan. Ingen separat skelettmodell för skulderbladet infördes. Justerad armbågsriktning vid chin-up och 1,4 mm högre stöd vid planka kompenserar för underarmens volym. Måtten är riggval.

Rörelsedata inklusive nya axeldata minskar från 4 369 774 till 3 304 008 byte före HTTP-komprimering. Det kostar ett extra parallellt anrop i rörelsevyn och mer CPU för axlarna. Den statiska kartan laddar inte rörelsepaketet. Historiska tillgångar är kvar. Källan till beräkningen finns i tools/motion-audit/shoulders.py.

## Fas 2b · Kabelstation

Behåll kabelns utväxling och greppets bana. Placera styrstängerna i riktiga genomgående hål bakom trissans plan och fäst dem i en separat brygga. Vänd sprinten mot användaren och flytta den tidigare centrala stolpen utanför vikternas rörelseområde. Magasinets plattor delar geometri. Maskinen är en illustration och skalan för vald vikt är densamma som tidigare.

## Fas 2c · Anatomisk detalj

Generera etikett, täckning och fiberriktning i samma förberäknade textur för muskelval, glöd och övningar. Behåll neutral stil, grundgeometri, ursprunglig UV-karta och separata färgroller. Fyra synliga flikar på sidan av bröstkorgen är ett urval för illustrationen. Undvik att lägga lösa ribbor ovanpå huden. Flytta befintlig yta vid ansikte, fotvalv, häl och tåmellanrum och uppdatera normaler och vilolängder. Gör plats för tummarna genom justerad riktning samt små förändringar av handavståndet i Diamond push-up och Sit-up med händer bakom huvudet. Måtten är anpassade för denna rigg.

## Fas 2d · Kostnad och kvarstående veck

Utjämning vid nedre delen av överarmen förvärrade veck när armbågen böjdes. Behåll utjämningen ovanför axelleden och korrigera två områden i det asymmetriska greppet, där kroppen går till höger om stången. Stöd i planka höjdes ytterligare 1,4 mm till 6,90 cm i riggen. De två lokala vecken som återstår i täta prov dokumenteras för fas 6. Behåll rörelseomfång, grepp och framsidesrendering. Prioritera mätning av förhöjd CPU-kostnad och väntetid på riktiga telefoner vid början av fas 3. Ingen ny LOD, extra textur för normaler eller ändrad muskelpalett infördes.

## Fas 3a · Historik i minnet

Cachen gäller endast ett öppet dokument. Servern skickar en separat, icke autentiserande markör per inloggning och utgångstid. Byte av markör eller återkallad behörighet tömmer historiken. Delade läsningar överlever komponentbyte. När samma period öppnas inom 30 sekunder görs ingen ny hämtning. Vid återgång till aktiv flik kontrolleras sessionen och därefter första sidan med pass. Om den ändrats läses berörda sidor om till en sammanhängande historik. Äldre ändringar fångas vid manuell synk eller nästa läsning efter fem minuter. Inga nya OAuth-behörigheter eller skrivningar i Hevy.

## Fas 3b · Pekgester och inspelning

Låt en rörelse som passerat tröskeln eller använt flera fingrar förbli en gest tills alla fingrar lämnat skärmen. Vid direkt val behålls kameravinkeln. Endast missade tryck på den statiska kartan får en extra sökning fem CSS-pixlar från trycket. Menyn kan byta riktning i samma animation på 255 ms. Reducerad rörelse ger direkt byte.

Spegla förhandsbild och skelett tillsammans endast när främre kameran kan identifieras. Behåll originalorientering i fil och analys. Begär skärmlås enbart under aktiv inspelning. Vid appbyte avslutas setet för lokal granskning om webbläsaren tillåter det. Stäng kameran direkt och starta aldrig inspelningen på nytt automatiskt. Vid sidstängning rensas tillståndet. Ingen förändring av modell eller repkriterier.

## Fas 4a · Separera belastning från symtom

Använd en beskrivande median i Recovery och behåll det justerbara målet i Activity. De mäter olika saker. Motiveringar, felkällor och forskningsunderlag finns i docs/PHASE_4.md. Dagens svar lagras bara i flikens minne, per grupp och senaste pass, och rensas vid historikåterställning. Inget skickas till tredje part.

## Fas 4b · Dataminimering och signaler

Ge endast en neutral fråga vid ett kraftigt reptapp och redovisa jämförbar vikt, failure, tidigare slutset och loggad RPE när det finns. Utelämna gissningar om vila eller RIR. Slå upp en matchad originalanteckning via samma autentiserade sida vid uttryckligt val. Rå text ska inte följa med all historik. Behåll den befintliga lokala avvisningsfunktionen. Nya symtomsvar, rättningar och markeringar om att något gått över är tillfälliga eftersom en bestående hälsodagbok kräver särskilda beslut om integritet. Se docs/PHASE_4.md.

## 2.1 · Gemensam grundmodell

Använd den tidigare modellens bäcken, registrering och skelett som kompatibilitetsgräns. Ny sammanhängande geometri ska följa samma spelare, muskel-ID och kamera. Se docs/PHASE_2_1.md för tekniska val före konstruktion.

## Anatomisk bindyta och ledkontakt · 2.1a

Båda vyerna använder en sluten, svetsad yta med separata UV-kopior. Registrering mot 4.3.27 behåller skelett, muskel-ID, övningsprofiler och bäcken. Huvudet och framfötterna har nya tvärsnitt. En lokalt utjämnad bindyta tar bort gamla skärningar i armhålan före beräkning av axelankare. Skulderbladets och överarmens andelar förberäknas i två lokala koordinatsystem. Bicepsformen följer armbågsflexionen. En gemensam begränsning separerar vävnad runt armbågens mittplan under djup böjning. Underarmsrotation och armbågsflexion räknas separat. Ingen extra fysikmotor. Värden för utjämning, krökning, glöd och förkortning är visuella modellparametrar. De beskriver inte en individs fysiologi.

## 2.1b · Rörelse i ytterlägen och minne

Separera rotation längs överarmens axel från armens riktning i bröstkorgens lokala koordinatsystem. Anpassa hur mycket vävnaden roterar nära revbenen vid smala grepp. Ledveckens utjämning växlar mellan två befintliga buffertar och behåller summeringsordningen. I ett A/B-test av 72 lägen var både koordinater och normaler identiska.

Använd ledens två segment för att begränsa vävnaden på insidan av knä och höft vid böjning. Låt bäckenets mitt följa den gemensamma delen av benens rörelser så att främre benet vid ett utfall inte drar med sig motsatt sida. Fördela tåbasens veck lokalt vid stor hälhöjning. Håll tårnas spetsar fria. Beräkna huvudets fasta del från dess ben i varje bild. Lagra enbart de formföränderliga punkterna i rörelsecachen. Gränsen 48 MiB gäller själva cachen. Hela spelaren använder mer minne.

Den fristående HTML-filen för granskning genereras utanför webbappen. Den bäddar in samma övningskomponent, atlas och komprimerade resurser och tillåter enbart lokala data. Filen kräver modern webbläsare med WebGL och stöd för DecompressionStream. Behåll råfilen som reserv i den ordinarie appen.

## 2.1c · Från laddning till Home

Låt en enda SVG med två grupper leva utanför React-roten vid uppstart. Flytta samma nod från den uppmätta startytan till Home när komponenten monteras. Avsluta direkt vid navigering, rullning, ändrad skärmstorlek eller reducerad rörelse. Den nya sidan ska alltid gå att använda medan övergången pågår. Behåll de ursprungliga kurvorna. Flytta grupperna i olika takt med CSS. Händelser för mus, penna och touch behöver högst en positionsuppdatering per bildruta och ska inte hindra naturlig rullning.

## 2.1c · Laddning och återspelning

Låt övningsnamn, inloggning och förhandsbilder fungera innan Three.js behövs. Dela en pågående begäran och släpp den vid fel, även när bilden och motorn laddas samtidigt. Med databesparing eller 2G väntar motorn på faktisk användning. Vid 3G eller begränsad rapporterad hårdvara förbereds bara motorn automatiskt. Vid fokus, pekning eller öppning kan aktuell vy prioritera sin data. Behåll de innehållsnamngivna modellfilerna och reservvägen utan DecompressionStream.

Behåll texturen på grafikkortet. Läs endast berörd pixel vid träff i stället för att duplicera hela atlasen i arbetsminnet. Atlasen har 44 olika valbara ID bland 58 etiketter. Gammal och ny avläsning jämförs i tools/atlas-smoke.py.

Behåll en enda uppspelningscykel per övning och variant. Lagra den färdigberäknade ytan vid symmetriska rörelser. 61 respektive 120 prov får tillsammans per aktiv cykel använda högst 48 MiB för sparade positioner och normaler. Använd full precision kring halsen samt i de symmetriska rörelsernas fot och axelveck. Låt gångens längre cykel behålla separat beräkning av överkroppen. En fast del av huvudet följer aktuell transform i stället för att lagras för varje prov. Minnesgränsen avser enbart rörelsecachen.

Byt färgskala via neutral visning mellan Activity och Recovery. Förstärk det valda området under 235 ms utan att ändra underliggande värden. Avbryt rörelse vid ändrad systeminställning. Behåll förhandsbilden tills första rendering är skickad.

## Reviderad plan och Hevy-historik

b0ca47d sparas som referens för funktioner och som återställningspunkt. Den kommande kroppens geometri ska vara oberoende av tidigare ytor. Prioritera Coach innan modellbygget. Utgå från docs/REVISED_PHASE_2_1.md vid konflikt med tidigare fas 2.1.

Recent workouts bytte dokument via /app/history. pagehide rensade därför den inloggade sidans minne. Behåll rensningen och den gamla direktlänken. Använd #history i appen och låt samma första sida från Hevy leverera fem expanderbara kort med endast nödvändiga setvärden. Kortens antal inkluderar uppvärmning. Activity använder fortsatt enbart relevanta arbetsset. Första besök i historik behöver bara första sidan. Kroppsvyn begär hela sitt tidsintervall vid behov. Ingen träningsdata i webbläsarlagring.

Vågen får 1 550 ms från att SVG skapats vid kall Home-start. React laddar övningar under tiden. Tillfällig tidsstämpel i sessionStorage för inloggningsretur innehåller inga kontouppgifter. Reducerad rörelse, djuplänkar, interna återbesök och OAuth-returer går förbi minimitiden.

## 5.1b · Rörelsefaser och hålltid

Motion 4.3.0 är en separat analysversion. Bevara appens och Hevy-anslutningens version under förhandsprov. Gemensam lokal modul i public/coach-counter.mjs tar emot tidsstämplade observationer. Kameran, MediaPipe och 3D-visningen behövs inte för att prova själva räknaren.

Bekräfta vändningen med en närliggande observation. Kräv stöd även för en återgång så att ett enstaka felaktigt sträckt arm- eller benläge mitt i en rörelse inte börjar nästa rep. Använd tid i sekunder för beslut och låt vinkelmarginalen för närliggande prov bero på tiden mellan dem. Mät utgångsläge och riktning för aktuell profil. En fullföljd cykel enligt dessa regler säger inget säkert om full anatomisk rörelsebana, kontakt med stång eller godkänd tävlingsrepetition.

Behåll korta rörelser med observerad återgång som möjliga delrepetitioner utanför huvudräknaren. Låt statiska intervall börja automatiskt och acceptera en liten variation efter inträde. Avbryt vid utebliven observation, motstridiga sidor eller förlorad position. Redovisa tidsspann, sammanlagd tid i accepterade intervall och längsta sammanhängande tid separat. Alla tids- och vinkelgränser är experimentella produktval.

## 5.2–5.3 · Underlag för råd

Referens för denna ändring är 3edc482. public/coach-feedback.mjs väljer en prioriterad observation ur uppmätta intervall. Samma tid används i översikt, tidslinje och rapport. Behåll knäböjens detaljer och dess specifika råd vid stabil mätning. Jämför tid, rörelseutslag och eventuell handledsförskjutning bara när underlaget är jämförbart. Vid mindre än 70 procent tidsmässig täckning prioriteras kameravägledning. Varken detta värde eller övriga marginaler är kliniskt validerade.

Låt en tydligt avvikande synlig armbågsvinkel hindra tidtagning av fel plankvariant. Vid saknad handled kan kroppslinjen fortfarande följas med en tydlig begränsning i resultatet. Blanda inte vinkelstatistik där mätpunkten växlat mellan knä och fotled. Kalla resultatet tid i observerad position. Underlagskontakt, kraft, anatomisk symmetri och säkerhet kan inte fastställas med dessa regler.

Behåll nivåerna Motion och Basic. En lyckad syntetisk körning berättigar inte till uppflyttning av en övning. Appen behåller 4.3.28 och rapportformatet för denna förhandsversion använder Motion 4.3.0. Inga ändringar av inloggning, synk eller data hos Hevy.

## Fas 5 · Kameraval och behörighet

Använd Permissions API endast som kontroll och lyssna på ändringar när plattformen tillåter. Nekad eller okänd behörighet ska aldrig utlösa en automatisk behörighetsfråga från H/FORM. Låt det manuella valet använda webbläsarens vanliga flöde. Spara kamerasida lokalt och specifikt enhets-ID endast i flikens session. Öppning använder önskemål om lins så att webbläsaren kan falla tillbaka vid ändrad hårdvara. Ett aktivt linsbyte begär den valda linsen specifikt. En försenad behörighetskontroll får inte öppna kameran efter stängning eller byte till annan uppgift.

## Fas 5.4 · En profilkälla

Låt public/coach-profiles.js förse både katalogen och analysvyn med samma lokala övningar. Behåll kopplingen till Hevy-mallar i exercise-names.js och håll 3D-visningen oberoende av analysen. Okänt övningsnamn i en direktlänk måste leda till ett nytt val, eftersom den första övningen i menyn annars riskerar att analyseras av misstag. Inga uppflyttningar av analysstöd på basis av syntetiska tester.

Behåll paus vid val av ett råd eller en tidsstämpel. Starta uppspelning från den valda fasen eller vändningen i Advanced. Ett tryck på en längdstapel spelar hela intervallet. Automatisk upprepning är av från början och kan växlas utan att tappa aktuell tid. Filmens originaltid är gemensam för alla vyer.

## Reviderad 2.1 · Separat byggkedja

Bygg en egen sammanhängande kropp i mm. Bevara 2025ad2 som funktionsreferens och använd endast muskelregistrets semantik från den. Ny rigg och nya maskgränser får egna tester. Underlag, begränsningar och teknisk ordning finns i docs/ANATOMY_REBUILD.md.

### Reviderad 2.1 · Proportioner

Användarens senaste återkoppling låser grundformen nedanför huvudet i nästa jämförelse. Håll samma kamera, ljus och modellposition när ögon och ansiktsdrag jämförs. Mät originalets räckvidd på nytt när redskap får nya ankare.

### Ansiktsval utan byte av grundkropp

Låt en liten separat fil lagra de två alternativa ytorna. Visa Sculpted först och Minimal bredvid. Realistic med iris och pupiller kan väljas igen. Förvalet i labbet är provisoriskt. Den befintliga huvudmodellen i appen ändras inte. Samma vy och ljus vid alla val för att jämförelsen ska gälla ansiktsdragen.

### Efter jämförelsen av b9909a9

Ersätt Minimal i väljaren med Soft utifrån användarens återkoppling om den ansiktslösa varianten. Ge både Sculpted och Soft en tydligare käkvinkel, mer avstånd mellan ansiktsdragen och synliga vilande ögonlock. Bevara Realistic som tidigare granskat jämförelsealternativ. Ändra ingen annan del av 5750aab.

### Undersidan av käken

Efter 5f90137 bad användaren uttryckligen om mindre volym under hakan och tydligare kindben. Tillåt en avgränsad förflyttning i höjd och djup överst på halsens framsida. HFF2 lagrar tre koordinater. Grundfil, armar, bål, axlar och ben är fortsatt låsta. Bevara äldre form via Git.

### Separat spelare för de första lederna

Behåll ett oföränderligt viloläge för varje ansikte. Räkna om från det läget vid vinkelförändring för att undvika att fel byggs på när användaren drar reglaget eller byter ansikte. Låt materialet följa viloytans koordinater. Mät strålben och armbågsben var för sig. Granska misstänkta triangelskärningar med separerande axlar eftersom bibliotekets test gav träffar på ytor med positiv lucka. Begränsa de första rörelseproven till labbet tills grepp, skuldror, belastning och hela kedjor har verifierats.

### Efter användarens filmgranskning av 5fa7e87

Utgå från Hevys rörliga referenser för hur armbåge, hand och skuldra samverkar. Behåll egen geometri och egna rörelseberäkningar. Dokumentera jämförelsen i docs/ANATOMY_REBUILD.md. Lägg till kontroller av hudens rörelse vid trapezius, tvärsnitt längs underarmen och att rörelser inte drar i lår eller bål. Armarnas utgångsläge får vara närmare kroppen i rörelseprovet. Viloposens proportioner är låsta.

För att få plats med verkliga veck i örat tillåts lokalt fler trianglar. Forma näsa och öron gemensamt för Sculpted, Soft och Realistic före de separata ansiktsvalen. Kontrollera oförändrade punkter i resten av modellen mot 5750aab och den nya filen som helhet mot egen kontrollsumma. Git sparar tidigare former. Behåll 5fa7e87 som jämförelse för film, armbåge och hals.

### Reviderad 2.1 · Öppna ögon och ytteröra

Natural visas först i labbet. Behåll de tre tidigare ansiktsvalen för jämförelse. HFF3 ger den nya formen egna koordinater och skuggor utan att byta ut den godkända kroppen eller ändra rörelserna. Håll ögats synliga välvning och örats baksida i samma sammanhängande yta. Mät luftspalt och välvning på båda sidor i den färdiga filen. Dokumentera visuell bedömning separat från mätgränserna.

### Studio

Örats baksida och ögonlockens konturer behöver egen geometri. Studio får därför ett alternativt triangelnät i labbet. Behåll de fyra tidigare alternativen och de ursprungliga kroppsfilerna för exakt återgång. Använd anatomiska koordinater för kommande muskelmarkeringar eftersom index för samma kroppsdel kan variera mellan huvudval.

### Första muskelprovet

Bevara ID 5 och 6 från den befintliga katalogen för långa och korta bicepshuvudet. Använd samma interpolerade mask för rendering och träfftest. Behåll knapparna som tangentbordsalternativ och för vinklar där armen skyms. Begränsa provet till Elbow flexion i Anatomy Lab.

### Axel och överarm

Användaren föredrar de tidigare skarpa färgfälten och mer fysisk definition. En version med bred färgövergång och enbart simulerad relief blev för diffus. Behåll färg och form som separata egenskaper på samma punkter. Låt de sju ytliga muskeldelarna forma viloytan före rörelselösningen. Visa de två djupa delarna först vid uttryckligt val och märk dem som projektioner. Lagra konturer och ID i en gemensam förberäknad fil för att undvika att telefonen behöver bygga om geometrin vid start. Inga ändringar i produktionsmodellen eller de godkända ansiktsfilerna.

### Underarmens tre översiktsområden

Behåll den godkända kroppens proportioner, ansikte och rörelseomfång. ID 11 och 12 sammanfattar handledens och fingrarnas böjare respektive sträckare. Brachioradialis har ett eget ID 13 eftersom fästet ovanför armbågen och rörelsen på tumsidan behöver kunna granskas separat. Låt grundytan styra korrigeringen av underarmens tvärsnitt. I det första försöket försvagade den korrigeringen även muskelkonturerna under rotation. Använd separata underlag för grundyta och formad yta i rörelselösaren. Behåll färggränserna på den formade ytan.

### Underarmens detaljval och armveck

Förlägg de fem individuella ID:na till underarmens meny. Visa ett lager åt gången och spara användarens val separat. Samma färger får återanvändas mellan vyerna. Bredda fördelningen av böjningen vid armbågens utsida och lämna mer utrymme för den främre hudytan vid måttlig böjning. En tidig korrigering före rotation klämde ihop kanterna vid hög böjning och förkastades.

### Bröstets två ytliga delar och den djupa projektionen

Koppla ID 0, 1 och 49 till Torso i labbet. Bevara den godkända bröstgeometrin och använd befintligt fält för främre deltoideus som begränsning i sidled. Bröstets fält beräknas när den vyn väljs. Visa pectoralis minor endast när användaren aktiverar den märkta projektionen. Inga ändringar i ordinarie Body, övningsroller eller Hevy.

### Kroppens återstående muskelområden

Visa Torso och Legs i mindre grupper med upp till tre markeringar. En markerad djup projektion får företräde framför ytan vid träffprov. För grupper med endast djupa delar visas en åt gången. Beräkna ytorna mot vilonätet vid första användningen. Jämna ut längs triangelkanter före färggränsen. De befintliga mätvärdena för volym och återhämtning påverkas inte.

### Helkroppskarta

Behåll Body neutral. Lägg översikten under Map i Anatomy Lab. Använd 39 ytliga fält för direktval. Visa underarmens fem underområden och de 14 djupa projektionerna genom den grupperade menyn eller respektive detaljvy. Använd samma interpolerade fält för färg och träff. Välj muskel före kameravinkel så att ett byte från semimembranosus till vastus intermedius visar framsidan igen.

### Sidolyft i Anatomy Lab

Utgå från den godkända A-posen och visa faktisk projicerad armvinkel. Modellera nyckelbenets yttre ände, skulderbladet och axelcentrum tillsammans. Separera sidolyft från armbågens och underarmens tidigare rörelser. Behåll valda muskel-ID:n vid paus, byte av vy och byte av huvud. De nio markeringarna illustrerar läge under en obelastad rörelse. Belastningsdata, Hevy och återhämtning påverkas inte. Underlag och begränsningar finns i docs/ANATOMY_REBUILD.md.

### Axelpress

Behåll ett separat rörelseläge med tidsreglage och valfri visning av hantlar. Lagra axelkorrigeringar separat från vilogeometrin. Beräkna dem vid bygge och interpolera lokalt vid visning. Ge redskapen samma referensram som handen. Koppla inte exempelvikter till Hevy eller återhämtningsdata.

### Curl med två grepp

Låt bara byte mellan curlvarianterna behålla fasen inom denna rörelsefamilj. Vid inträde från andra rörelser börjar lyftet i bottenläget. Spara föregående rörelsefamilj separat eftersom webbläsaren redan ändrat rullmenyn innan change körs. Samma överarmsläge med och utan hantlar gör att vikterna kan döljas medan man granskar handen.

### Övningsbibliotek och Anatomy Lab

Begränsa provet till frågeparametern `anatomy=lab` och två exakta mallpar. Vanlig appstart behåller katalogen. Montera labbet vid aktivt val och avmontera ramen vid stängning. På så sätt behåller vi ursprunglig detaljvy, sökning, filter och rulläge. En extra WebGL-kontext under provet kräver minneskontroll på telefon.

### Separat spelare i Exercises

Ersätt experimentets inbäddade labbsida med en övningsspelare som bara får en validerad rörelsekod. Ladda endast Studio och dess gemensamma kroppsdata. Behåll utvecklingsvyn och dess ansiktsvarianter för fristående granskning. Aktivera spelaren enbart i förhandsprovet.
