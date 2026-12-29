




# PERSISTENT DEVELOPMENT & SESSION RECOVERY

Detta projekt kan komma att sträcka sig över flera
sessioner på grund av mina användningsgränser i Codex.

Innan du påbörjar implementationen ska du skapa följande
tre filer i projektets rotmapp:

1. MASTER_PROMPT.md
   Spara hela min ursprungliga utvecklingsprompt ordagrant,
   inklusive samtliga krav, detaljer och prioriteringar.

2. DEVELOPMENT_PROGRESS.md
   Skapa en detaljerad checklista över samtliga uppgifter.
   Uppdatera den kontinuerligt med följande statusar:

   - Not started
   - In progress
   - Implemented
   - Verified
   - Blocked

3. SESSION_RECOVERY.md
   Dokumentera kontinuerligt:
   - Vad du arbetar med just nu.
   - Senast genomförda förändringar.
   - Vilka filer som har ändrats.
   - Viktiga tekniska beslut och motiveringar.
   - Kända problem och buggar.
   - Återstående arbete.
   - Exakt nästa steg vid återupptagning.

Uppdatera dessa filer efter varje betydande arbetsmoment,
inte bara när hela uppdraget är färdigt.

Gör regelbundna lokala Git-commits vid fungerande
delmål på en separat utvecklingsbranch.

Arbetet ska kunna återupptas även efter ett oväntat
avbrott, en återställd användningsgräns, komprimerad
kontext eller en helt ny Codex-konversation.

Vid återupptagning ska du läsa samtliga tre filer,
kontrollera Git-status och faktisk implementation,
och fortsätta från senast verifierade arbetsmoment.

Börja inte om redan genomfört arbete i onödan.
Hoppa inte över ursprungliga krav på grund av
kontextkomprimering.

Fortsätt arbeta tills hela uppdraget är genomfört
och verifierat.

# H/FORM – Major 3D Model, Animation & Personalization Update

Du ska nu genomföra en omfattande vidareutveckling av mitt befintliga projekt H/FORM.

Agera som en senior utvecklare med expertis inom 3D-grafik, anatomisk modellering, biomekanik, skeletal animation, träningsfysiologi, UI/UX och datavisualisering.

Målet är att skapa en anatomiskt trovärdig, visuellt imponerande och tekniskt avancerad träningsplattform med hög produktionskvalitet.

## 1. ARBETSSÄTT OCH PRIORITERINGAR

Börja med att analysera hela det befintliga projektet, dess filstruktur, senaste version, animationssystem, 3D-modell, muskeluppdelning och Hevy-integration.

Utgå alltid från den senaste fungerande versionen i projektet.

Prioritera arbetet i följande ordning:

1. Ny och förbättrad anatomisk 3D-modell.
2. Förbättrad riggning, geometri och biomekanik.
3. Korrigering av samtliga övningsanimationer.
4. Realistisk träningsutrustning.
5. Personlig viktrepresentation baserad på Hevy-data.
6. Förbättrad muskelvisualisering.
7. Visuell polish, branding och användarupplevelse.
8. Prestandaoptimering och kvalitetssäkring.

Arbeta självständigt och metodiskt. Dela gärna upp arbetet i interna utvecklingsfaser och använd parallella agenter där det är lämpligt.

Stanna inte efter att ha presenterat en plan. Genomför implementationen.

### Grundläggande krav

- Bevara befintlig funktionalitet och integrationer.
- Behåll projektets övergripande designspråk.
- Gör inga onödiga omskrivningar av fungerande system.
- Bygg återanvändbara komponenter och animationssystem.
- Undvik individuella nödlösningar när grundproblemet kan lösas centralt.
- Säkerställ kompatibilitet med mobil och desktop.
- Använd riktiga data där dessa finns tillgängliga.
- Undvik hårdkodad användardata och falska funktioner.
- Faktagranska anatomiska och biomekaniska beslut mot trovärdiga externa källor.
- Dokumentera större tekniska förändringar.
- Spara en återställningsbar version av befintligt arbete.
- Följ projektets befintliga versionssystem.

Kvalitet prioriteras framför snabbhet.

---

# 2. BRANDING

Ersätt den befintliga logotypen överallt med den nya logotypen som jag bifogar separat.

Se över bland annat:

- Appikon
- Favicon
- Loading screen
- Splash screen
- Navigation
- Headers
- Inloggningssidor
- PWA-manifest
- Övriga förekomster av den tidigare logotypen
- Branding på träningsutrustning

Använd de bifogade originalfilerna och bevara deras proportioner och utseende.

---

# 3. TOTAL FÖRBÄTTRING AV 3D-MODELLEN

Detta är uppdateringens absolut viktigaste del.

Den befintliga kroppsmodellen behöver genomgå en omfattande förbättring av geometri, anatomi, proportioner, material, deformation och muskeluppdelning.

Modellen ska kännas modern, atletisk, väldefinierad och professionellt framtagen.

## 3.1 Anatomisk korrekthet

Se över samtliga muskler och deras anatomiska placering.

Nuvarande problem inkluderar bland annat:

- Triceps syns felaktigt på ryggen vid en geometrisk kapning.
- Teres major och teres minor har felplacerade delar på armen.
- Armbågarna ser ut som separata kulor.
- Armhålorna får onaturlig geometri i vissa positioner.
- Ryggen exponeras felaktigt vid vissa armrörelser.
- Hip flexors bildar en skarp linje genom lårmuskulaturen.
- Vissa muskler deformeras felaktigt vid rörelse.
- Muskelgränser följer inte alltid kroppens anatomi.

Granska hela kroppen systematiskt, även områden som jag inte uttryckligen har nämnt.

Musklerna ska följa sina anatomiska ursprung, fästen och naturliga former så långt modellens detaljnivå tillåter.

## 3.2 Geometri och riggning

Bygg om modellens geometri och riggning där det behövs för att skapa sömlösa animationer.

Undersök möjligheten att använda:

- Förbättrad mesh topology
- Skeletal rigging
- Weight painting
- Inverse kinematics
- Forward kinematics
- Joint constraints
- Corrective blend shapes
- Pose-dependent deformation
- Volume preservation
- Collision detection
- Kontaktpunkter för händer och fötter

Välj de tekniker som passar projektets befintliga arkitektur bäst.

Modellen ska klara samtliga övningar utan:

- Onaturlig stretching
- Warping
- Kollapsande geometri
- Synliga skarvar
- Kroppsdelar som klipper genom varandra
- Kroppsdelar som klipper genom utrustning
- Omöjliga ledvinklar
- Plötsliga rotationer
- Felvända armbågar och knän
- Förlorad muskelvolym vid böjning
- Glidande händer eller fötter
- Anatomiskt orimliga positioner

Behåll ett naturligt rörelseomfång för samtliga leder.

## 3.3 Händer och fötter

Gör händerna och fötterna mer realistiska och detaljerade.

Händerna ska kunna anpassa sig efter olika typer av utrustning och grepp.

Implementera vid behov separata greppositioner för:

- Pronated grip
- Supinated grip
- Neutral grip
- Dumbbell grip
- Barbell grip
- Parallel bar grip
- Ring grip
- Flat palm support
- Relaxed hands
- Hands on hips
- Clasped hands

Fingrarna ska omsluta utrustningen naturligt.

Tummarna ska placeras korrekt och handlederna ska följa armarnas rörelser utan onaturlig rotation.

Fötterna ska få en tydligare anatomisk form med fungerande fotleder, hälar, framfot och tår.

## 3.4 Nacke och huvud

Artikulera nacken så att huvudet kan röra sig naturligt och självständigt i förhållande till överkroppen.

Detta är särskilt viktigt för:

- Crunches
- Reverse crunches
- Knee tucks
- Hollow body holds
- Sit-ups
- Planche
- Pull-ups
- Övriga övningar där nackpositionen påverkar tekniken

Undvik att huvudet ser fastlåst eller mekaniskt ut.

---

# 4. VISUELL MUSKELREPRESENTATION

Jag vill vidareutveckla modellens visuella identitet.

Testa ett koncept där kroppens yttre material är delvis genomskinligt och där musklernas former framträder genom subtila anatomiska konturer.

Utforska bland annat:

- Translucent body material
- Subtila outlines
- Mjuk emission
- Kontrollerad bloom
- Fresnel-effekter
- Ambient occlusion
- Naturlig skuggning
- Mjuka övergångar mellan muskelgrupper
- Djupkänsla mellan kroppsyta och muskler

Musklerna ska upplevas som integrerade inuti kroppen.

Behåll möjligheten att markera och interagera med individuella muskler.

Aktiverade muskler ska kunna lysa upp mjukt och tydligt utan att övrig anatomi blir svår att urskilja.

Testa gärna flera visuella lösningar och välj den som ger bäst kombination av:

- Läsbarhet
- Anatomisk tydlighet
- Premiumkänsla
- Prestanda
- Visuell identitet

Undvik överdriven neon, plastiga material och visuellt brus.

Åtgärda även problemet där lårmuskler lyser igenom modellens svarta träningskläder på ett onaturligt sätt.

En framtida möjlighet är att låta aktiverade muskler kasta ett subtilt ljus över närliggande anatomiska konturer. Implementera detta om kostnaden för prestandan är rimlig.

---

# 5. MUSKELAKTIVERING – TRE NIVÅER

Utöka det befintliga systemet för Primary och Secondary Muscles med en tredje kategori.

## Primary Muscles – Röd

De huvudsakliga musklerna som ansvarar för rörelsen eller belastningen.

## Secondary Muscles – Gul

Muskler som bidrar betydligt till rörelsen och assisterar de primära musklerna.

## Involved Muscles – Tredje färg

Övriga relevanta muskler som bidrar till stabilisering, kroppskontroll, grepp eller rörelse.

Välj en tredje färg som passar H/FORM:s designspråk och som tydligt går att skilja från rött och gult.

### Funktionella krav

- Färga musklerna på modellen efter deras respektive kategori.
- Färga även de klickbara muskelknapparna med motsvarande färg.
- Lägg till en liten och tydlig färgförklaring.
- Förklara kortfattat vad varje kategori innebär.
- Behåll möjligheten att interagera med individuella muskler.
- Använd även text eller andra markörer för tillgänglighet.

Exempel för Hollow Body Hold:

- Abs – Primary
- Obliques – Secondary
- Övriga relevanta stabiliserande muskler – Involved

### Vetenskaplig faktagranskning

Undersök varje enskild övning på nätet och fastställ vilka muskler som faktiskt används.

Prioritera tillförlitliga källor inom:

- Biomekanik
- Anatomi
- Träningsfysiologi
- Vetenskapliga publikationer
- Etablerade träningsorganisationer
- Relevanta EMG-studier

Faktagranska resultaten.

Ta hänsyn till att olika grepp, vinklar, utrustning och övningsvarianter kan förändra muskelaktiveringen.

Undvik att klassificera muskler utifrån gissningar eller att presentera påhittade aktiveringsprocent.

Dokumentera relevanta källor i projektet.

---

# 6. PERSONLIG VIKTREPRESENTATION MED HEVY

Detta ska bli en av H/FORM:s mest genomarbetade funktioner.

Träningsutrustningen som visas i övningsanimationerna ska dynamiskt representera användarens verkliga träningshistorik från Hevy.

## 6.1 Viktlägen

Lägg till möjligheten att växla mellan:

- Personal Record / PR
- Last Lifted / Senast lyfta vikt

Använd som standard användarens tyngsta faktiskt loggade vikt för respektive övning.

Använd inte en beräknad 1RM som om den vore en faktiskt genomförd prestation.

Respektera skillnader mellan övningsvarianter och utrustning.

## 6.2 Dynamisk lastning av skivstänger

Skapa realistiska 3D-modeller för följande viktskivor:

- 2.5 kg
- 5 kg
- 10 kg
- 15 kg
- 20 kg
- 25 kg

Skivorna ska ha realistiska:

- Dimensioner
- Tjocklekar
- Material
- Konturer
- Viktmarkeringar
- Centrumhål
- Metallringar
- Ytdetaljer

Implementera en algoritm som automatiskt beräknar vilka viktskivor som ska placeras på stången.

Den ska:

- Ta hänsyn till stångens egenvikt.
- Fördela vikterna symmetriskt.
- Placera större vikter längst in.
- Använda rimliga kombinationer av viktskivor.
- Undvika överlappande geometri.
- Hantera stångens tillgängliga lastutrymme.

Exempel med en skivstång på 20 kg:

100 kg totalt:
20 kg stång + 2 × (20 kg + 20 kg)

120 kg totalt:
20 kg stång + 2 × (25 kg + 25 kg)

135 kg totalt:
20 kg stång + 2 × (25 kg + 25 kg + 5 kg + 2.5 kg)

Om den loggade vikten kräver mindre viktskivor, exempelvis 1.25 kg, ska systemet kunna hantera detta.

Visa aldrig en felaktig vikt som exakt överensstämmande med användarens prestation.

## 6.3 Övrig utrustning

Implementera motsvarande personliga viktrepresentation för:

- Dumbbells
- Weighted dips
- Weighted pull-ups
- Weighted chin-ups
- Cable machines
- Weight stacks
- Smith machines
- Övriga viktbelastade övningar

Ta hänsyn till hur Hevy registrerar vikten för respektive övning.

Vid viktade kroppsviktsövningar ska den externa belastningen representeras korrekt.

Vid hantelövningar ska vikten per hantel hanteras korrekt.

## 6.4 PR-medalj och träningshistorik

Placera en liten medaljindikator i ett hörn av övningspreviewen när ett personbästa visas.

Använd Hevys medaljsymbol om den finns tillgänglig genom projektets tillåtna resurser.

När användaren trycker på medaljen ska det gå att se relevant information om prestationen:

- Vikt
- Repetitioner
- Datum
- Träningspass
- Övningsnamn

Länka till det aktuella Hevy-passet där det är möjligt.

## 6.5 Användare utan träningshistorik

Om användaren aldrig har genomfört övningen ska en generisk, väldesignad vikt visas.

Den ska ha samma detaljnivå som övriga viktskivor men med H/FORM-branding och den nya logotypen.

Visa ingen påhittad personlig prestation.

## 6.6 Enhetssystem

Växla automatiskt mellan kg och lbs utifrån användarens inställningar i Hevy när dessa är tillgängliga.

Om inställningen inte exponeras genom integrationen ska en lokal enhetsinställning erbjudas.

Använd relevanta viktskivor för respektive enhetssystem.

Undvik onödiga avrundningsfel och dubbla konverteringar.

---

# 7. REALISTISK TRÄNINGSUTRUSTNING

Se över all utrustning som används i animationssystemet.

Förbättra bland annat:

- Skivstänger
- Hantlar
- Viktskivor
- Bänkar
- Pull-up bars
- Parallettes
- Dip bars
- Gymnastikringar
- Kablar
- Kabelmaskiner
- Viktmagasin
- Träningsband
- Lådor
- Plattformar
- Träningsmattor
- Viktbälten

Utrustningen ska ha realistiska proportioner, material, kontaktytor och funktioner.

Implementera detaljer som exempelvis räfflade greppytor, metalliska material, vaddering, sömmar och korrekta fästpunkter där det är relevant.

Kablar ska följa trissor och handtag korrekt.

Viktmagasin ska röra sig i förhållande till användarens rörelse.

Träningsband ska ha trovärdig spänning och deformation.

---

# 8. GLOBALA ANIMATIONSKORRIGERINGAR

## 8.1 Kamera

Kameran ska som standard vara stationär under hela repetitionen.

Detta gäller alla övningar och samtliga kameravinklar.

Kameran ska inte:

- Följa huvudets rörelse.
- Flyttas i toppläget.
- Flyttas i bottenläget.
- Zooma automatiskt under repetitionen.
- Ändra sitt rotationscentrum medan modellen rör sig.

Beräkna istället lämplig kamerainramning utifrån hela övningens rörelseomfång innan animationen startar.

Behåll manuell rotation och zoom.

## 8.2 Sömlösa animationer

Samtliga repetitioner ska loopa sömlöst.

Kontrollera att start- och slutpositioner överensstämmer och att hastighet samt rörelseriktning övergår naturligt mellan repetitionerna.

Eliminera:

- Ryckningar
- Plötsliga benrörelser
- Positionshopp
- Oavsiktliga rotationer
- Glidande kontaktpunkter
- Onaturlig acceleration

## 8.3 Biomekanik

Säkerställ att modellen följer rimliga fysiologiska och fysikaliska principer.

Ta hänsyn till:

- Tyngdpunkt
- Balans
- Understödsyta
- Ledvinklar
- Rörelsebanor
- Skulderbladens rörelse
- Höftposition
- Ryggradens position
- Kontaktpunkter
- Belastningens riktning
- Excentriska och koncentriska rörelsefaser

Samtliga övningar ska vara trovärdiga även när animationerna granskas från sidan, bakifrån och ovanifrån.

## 8.4 Händer vid squats och liknande övningar

Alla övningar där modellen håller armarna framför kroppen behöver ses över.

Undvik den nuvarande positionen där händerna pekar framåt och snett in mot varandra.

Använd istället naturliga positioner såsom sammanförda händer eller andra biomekaniskt rimliga alternativ.

---

# 9. SPECIFIKA ÖVNINGSKORRIGERINGAR

Följande är en obligatorisk checklista. Kontrollera varje övning individuellt efter att de globala förbättringarna har genomförts.

## PULL-UPS OCH CHIN-UPS

### Pull-Up
- Åtgärda kamerarörelsen i toppläget.

### Strict Muscle-Up
- Gör kameran stationär.
- Säkerställ en naturlig övergång över stången.

### Neutral Grip Pull-Up
- Åtgärda kamerarörelsen.

### Assisted Pull-Up
- Åtgärda kamerarörelsen.
- Lägg till bläddringsbara varianter för bandplacering.
- Band under båda fötterna.
- Band bakom ryggen mellan handlederna där det är biomekaniskt lämpligt.
- Undersök ytterligare etablerade varianter.
- Säkerställ korrekt bandspänning och funktion.

### Weighted Pull-Up
- Åtgärda kamerarörelsen.
- Implementera personlig viktrepresentation.

### Chin-Up
- Åtgärda kamerarörelsen.

### Weighted Chin-Up
- Åtgärda kamerarörelsen.
- Implementera personlig viktrepresentation.

### Australian Pull-Up
- Åtgärda den oavsiktliga kroppsrörelsen i toppläget.

### Ring Row
- Åtgärda kamerarörelser från samtliga kameravinklar.

### Feet Elevated Row
- Förbättra utrustningens realism.
- Kontrollera kontakten mellan fötterna och underlaget.

---

## PUSH-UPS

### Wide Push-Up
- Ta bort den onaturliga benrörelsen efter den koncentriska fasen.
- Behåll en stabil underkropp genom hela repetitionen.

### Incline Push-Up
- Åtgärda samma problem med underkroppen.
- Kontrollera övergången mellan sista och första bildrutan.

### Pseudo Planche Push-Up
- Åtgärda benrörelsen.
- Kontrollera handplacering och framåtlutning.

### Archer Push-Up
- Åtgärda benrörelsen.
- Säkerställ naturlig viktförskjutning.

### Handstand Push-Up
- Åtgärda kamerarörelsen i toppläget.

### Decline Push-Up
- Åtgärda kamerarörelsen.

---

## DIPS

### Parallel Bar Dip
- Åtgärda kamerarörelsen i topp- och bottenläge.
- Vänd händerna till korrekt grepp.
- Fingrarna ska omsluta stängerna från utsidan och tummarna från insidan.

### Ring Dip
- Åtgärda kamerarörelsen.
- Korrigera greppet.
- Säkerställ naturlig rotation i ringarna.

### Straight Bar Dip
- Åtgärda kamerarörelsen.

### Weighted Dip
- Åtgärda kamerarörelsen.
- Korrigera greppet.
- Implementera realistiskt viktbälte och dynamiska viktskivor.

### Bench Dip
- Placera händerna korrekt på bänken.
- Gör bänken mer realistisk.
- Förbättra rörelsedjupet inom ett anatomiskt rimligt rörelseomfång.

### Chest Dip
- Korrigera greppet.
- Åtgärda kamerarörelsen.
- Kontrollera överkroppens framåtlutning.

---

## SQUATS OCH BENÖVNINGAR

### Squat (Bodyweight)
- Det finns två liknande kroppsviktsknäböj med olika namn.
- Ta bort den överflödiga övningen "Bodyweight Squat".
- Behåll den andra varianten och säkerställ att den använder MOTION 4.2.2.
- Bevara kopplingar till träningshistorik.
- Förbättra handpositionen.
- Åtgärda lårmuskulaturens onaturliga genomlysning.
- Förbättra hip flexors geometri utan att ta bort muskeln.

### Squat (Barbell)
- Placera stången korrekt på övre ryggen över den muskulära stödytan.
- Kontrollera grepp, armbågar och handleder.
- Åtgärda kamerarörelsen.
- Implementera personlig lastning av stången.

### Sumo Squat
- Åtgärda kamerarörelsen.
- Förbättra handpositionen.

### Pistol Squat
- Åtgärda kamerarörelsen.

### Assisted Pistol Squat
- Vänd det felaktiga greppet.
- Skapa en statisk kontaktpunkt mellan handen och stödet.
- Låt armen artikuleras naturligt genom rörelsen.
- Handen ska inte glida runt stången som en säkerhetsögla.

### Forward Lunge
- Gör rörelsen mjukare och mer naturlig.
- Förbättra viktförskjutning och fotplacering.

### Reverse Lunge
- Genomför motsvarande förbättringar som för Forward Lunge.

### Walking Lunge – NY ÖVNING
- Skapa en sömlös animation där modellen alternerar mellan höger och vänster ben.
- Skapa en trovärdig illusion av framåtrörelse.
- Placera gärna en HYROX-inspirerad träningsmatta under modellen.
- Applicera H/FORM-logotypen med jämna mellanrum.
- Flytta mattan bakåt synkroniserat med stegen.
- Undvik att fötterna glider i förhållande till mattan.

### Standing Hip Abduction
- Placera händerna på midjan.
- Artikulera fingrarna runt midjan.
- Tummarna ska vara riktade framåt.
- Undvik att händerna klipper genom kroppen.

### Standing Calf Raise
- Artikulera fotleden tydligare.
- Förbättra rörelsen genom hela rörelseomfånget.
- Lägg till flera bläddringsbara varianter.
- Inkludera en variant med förhöjd framfot där hälen kan sänkas under neutralposition.
- Illustrera även delrörelsen från bottenläget till neutralposition.
- Inkludera full rörelse upp på tå.

### Glute Bridge
- Behåll den befintliga rörelsens övergripande kvalitet.
- Säkerställ att övre ryggen och skuldrorna är i konstant kontakt med golvet.
- Modellen ska inte lyfta kroppen med hjälp av armarna.

### Hip Thrust
- Placera händerna naturligt mot midjan med tummarna uppåt där det passar varianten.
- Säkerställ konstant kontakt mellan övre ryggen och stödet.
- Förbättra lådans eller bänkens material och geometri.

### Wall Sit
- Lägg till flera bläddringsbara armpositioner.
- Inkludera en variant där händerna placeras längs väggen bredvid kroppen.

---

## BRÖST, AXLAR OCH ARMAR

### Bench Press (Barbell)
- Skapa en mer realistisk skivstång.
- Förbättra viktskivorna och bänken.
- Implementera dynamisk lastning baserad på användarens PR eller senaste vikt.
- Kontrollera stångens rörelsebana och handplacering.

### Reverse Fly (Dumbbell)
- Flytta höften och kroppsmassan bakåt så att modellen är balanserad.
- Korrigera hantelgreppet.
- Bedöm underarmarnas muskelaktivering och placera dem i relevant kategori.

### Biceps Curl (Dumbbell)
- Granska armarnas rotation genom hela repetitionen.
- Behåll rotation endast om den är biomekaniskt korrekt.
- Korrigera greppet för vanliga biceps curls.
- Skapa en separat variant för Reverse Biceps Curl (Dumbbell).

### Biceps Curl (Cable)
- Korrigera greppet.
- Lägg till Reverse Biceps Curl (Cable) som separat variant.
- Förbättra kabeln, handtaget och viktstationen.
- Implementera realistiska material och ett fungerande viktmagasin.
- Visa användarens senaste vikt eller PR.

### Lateral Raise (Dumbbell)
- Korrigera hand- och hantelgreppet.
- Kontrollera handledens och överarmens rotation.

---

## CORE OCH CALISTHENICS

### Seated Knee Tuck
- Placera armarna naturligare.
- Undvik uppåtvända handflator.
- Åtgärda kamerarörelsen.

### Back Lever
- Åtgärda den felaktiga kroppsgeometrin.
- Kontrollera axlar, rygg och armar i den nya modellen.

### Full Planche
- Undersök korrekt teknik genom externa referenser.
- Flytta händerna närmare höftnivå där det krävs för balans.
- Illustrera en variant med bakåtriktade fingrar.
- Kontrollera tyngdpunkt och handledsvinklar.
- Säkerställ att positionen är fysiskt trovärdig.

### L-Sit
- Korrigera det felvända greppet.

### Hanging L-Sit
- Åtgärda exponerad geometri vid armhålor och rygg.

### Hollow Body Hold
- Gör armarna något rakare.
- Kontrollera nacke, bäcken och ländrygg.

### Lying Leg Raise
- Åtgärda kamerarörelsen.
- Korrigera de felvända armbågarna.

### Reverse Crunch
- Granska och förbättra hela animationen.
- Korrigera de bakåtvända armbågarna.
- Åtgärda kamerarörelsen i toppläget.
- Kontrollera bäckenets rörelse och ryggradens artikulation.

### Side Plank
- Granska hela modellens position.
- Kontrollera axel, armbåge, höft, fötter och kroppslinje.

### Sit-Up
- Korrigera armarnas och händernas position.
- Skapa flera bläddringsbara varianter.
- En variant med armarna korsade över bröstet.
- En variant med händerna bakom huvudet.
- Lägg till teknikråd för användare vars fötter lyfter från golvet.

### V-Up
- Åtgärda kamerarörelsen.
- Kontrollera synkroniseringen mellan över- och underkropp.

---

# 10. ENHETLIGA ÖVNINGSNAMN

Standardisera samtliga övningsnamn enligt följande mall:

Exercise Name (Equipment)

Exempel:

- Bench Press (Barbell)
- Bench Press (Dumbbell)
- Biceps Curl (Dumbbell)
- Biceps Curl (Cable)
- Reverse Biceps Curl (Dumbbell)
- Squat (Bodyweight)
- Squat (Barbell)
- Lateral Raise (Dumbbell)
- Dip (Parallel Bars)
- Dip (Weighted)
- Pull-Up (Weighted)
- Pull-Up (Assisted)

Använd konsekvent engelsk grammatik, stavning och kapitalisering.

Gruppera relaterade övningar och varianter på ett logiskt sätt.

Behåll befintliga interna ID:n, Hevy-kopplingar, historik och referenser.

---

# 11. FRAMTIDA UPPDATERING – MOTION 4.3

Följande funktioner ska dokumenteras i projektets roadmap, men ska ännu inte prioriteras för implementation.

Skapa gärna en ROADMAP.md eller uppdatera befintlig motsvarighet.

## Intelligent Rep Counter

- Automatisk repetitionsräkning via kameran.
- Övningsspecifik rörelseanalys.
- Identifiering av excentriska och koncentriska faser.
- Rörelseomfång.
- Rörelsekvalitet.
- Hantering av ofullständiga repetitioner.

## Intelligent Hold Timer

För samtliga statiska övningar och holds:

- Starta ett set.
- Filma utförandet.
- Identifiera när korrekt position uppnås.
- Mäta faktisk tid i position.
- Identifiera när positionen tappas.
- Avsluta och sammanfatta setet.

## Equipment-Aware Motion Analysis

Coachsystemet ska kunna ta hänsyn till:

- Skivstänger
- Hantlar
- Pull-up bars
- Dip bars
- Gymnastikringar
- Bänkar
- Övrig relevant utrustning

Systemet ska förstå kroppens position i förhållande till utrustningen och kunna analysera relevanta vinklar.

Använd toleransintervall och graderad feedback istället för en överdrivet strikt bedömning.

Ta hänsyn till individuella anatomiska skillnader.

## Incorrect Form Demonstrations

I en framtida version vill jag även kunna växla mellan:

- Correct Form
- Common Mistakes

Detta ska främst finnas för övningar där tekniska misstag är vanliga.

Användaren ska kunna se en tydlig jämförelse mellan korrekt och felaktigt utförande.

VÄNTA med implementationen av dessa funktioner.

Nuvarande prioritet är 3D-modellen, animationerna, anatomisk korrekthet och personlig viktrepresentation.

---

# 12. PRESTANDA OCH OPTIMERING

Den förbättrade modellen ska fungera effektivt även på mobiltelefoner.

Undersök och implementera relevanta optimeringar:

- Geometry reuse
- Instancing
- Material reuse
- Texture optimization
- Level of detail
- Lazy loading
- Animation caching
- Shader optimization
- Frustum culling
- Korrekt hantering av GPU-resurser
- Adaptiv grafikkvalitet

Eftersträva stabila 60 FPS på moderna enheter och en användbar upplevelse på svagare hårdvara.

Undvik att ladda samtliga högupplösta modeller och animationer samtidigt.

Mät prestandan där det är möjligt.

---

# 13. OBLIGATORISK KVALITETSSÄKRING

Du får inte betrakta uppdateringen som färdig enbart för att koden kompilerar.

Genomför både teknisk och visuell kvalitetssäkring.

## För varje övning

Kontrollera:

- Startposition
- Bottenläge
- Toppläge
- Mellanpositioner
- Övergång mellan repetitioner
- Kamerastabilitet
- Anatomisk korrekthet
- Handplacering
- Fotplacering
- Utrustningens kontaktpunkter
- Muskelaktivering
- Geometrisk deformation
- Eventuell clipping
- Tyngdpunkt och balans

Granska animationerna från flera vinklar:

- Framifrån
- Bakifrån
- Från sidan
- 45 grader
- Ovanifrån där det är relevant

Använd webbläsartester, screenshots och automatiserade tester där verktygen tillåter det.

Granska flera kompletta repetitionscykler.

Skapa gärna automatiserade kontroller för:

- Förändringar i kamerans position.
- Skillnader mellan animationens start- och slutposition.
- Orimliga ledvinklar.
- Förändrad benlängd eller armlängd.
- Felaktig viktberäkning.
- Saknad muskeldata.
- Trasiga övningsreferenser.

## Regressionstester

Kontrollera även:

- Hevy-integration
- Inloggning
- Träningshistorik
- Navigering
- Befintliga coachfunktioner
- Muskelinteraktioner
- Mobilanpassning
- Laddningstider
- JavaScript-fel
- Minnesläckor

Åtgärda upptäckta problem innan du avslutar arbetet.

---

# 14. SLUTLEVERANS

När implementationen är färdig vill jag ha en tydlig sammanställning av:

1. Nytt versionsnummer.
2. Genomförda förändringar.
3. Förbättringar av 3D-modellen.
4. Förbättringar av animationssystemet.
5. Samtliga korrigerade övningar.
6. Nya övningar och varianter.
7. Implementerad personlig viktrepresentation.
8. Använda vetenskapliga och anatomiska källor.
9. Genomförda tester.
10. Uppmätta prestandaförändringar.
11. Eventuella kvarstående begränsningar.
12. Dokumenterad roadmap för MOTION 4.3.

Skapa en checklista över samtliga krav i denna prompt och markera vilka som är genomförda, verifierade, delvis genomförda eller kvarstående.

Var transparent med vad som faktiskt har testats.

Leverera en komplett fungerande version enligt projektets befintliga arbetsflöde.

---

# ÖVERGRIPANDE DESIGNVISION

H/FORM ska kännas som en genomarbetad premiumprodukt med samma detaljfokus som de bästa moderna träningsapparna.

Kombinera:

- Hevys enkelhet och användarvänlighet.
- Anatomisk detaljrikedom från professionella anatomiplattformar.
- Mjuka och trovärdiga 3D-animationer.
- Personlig datavisualisering.
- Minimalistisk och sportig design.
- Subtila och genomtänkta interaktioner.

Var uppfinningsrik med hur användarens träningsdata kan integreras i den visuella upplevelsen.

Varje detalj ska kännas avsiktlig.

Ta initiativ till förbättringar när du upptäcker problem som jag har missat, så länge de ligger inom uppdateringens omfattning.

Genomför arbetet grundligt och fortsätt tills samtliga genomförbara krav är implementerade och verifierade.

Börja nu med att analysera det aktuella projektet och genomför därefter uppdateringen.

