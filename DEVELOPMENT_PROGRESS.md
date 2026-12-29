# H/FORM 4.3.23 · Krav och kontroll

Not started = kvar. In progress = pågående eller delvis klart. Implemented = infört, återstår kontroll. Verified = kontrollerat inom dokumenterad omfattning. Blocked = konkret hinder. Se SESSION_RECOVERY.md för avgränsningar och bevis.

## Kontinuitet
- [Verified] Ordagrann prompt, detaljerad checklista, återupptagningsfil och separat gren.
- [Verified] Inventera senaste version, produktionsroute, rigg, UI, träningskoppling och återställningspunkt.
- [In progress] Uppdatera status vid delmål, committa lokalt och kontrollera före återupptagning.

## 1. ARBETSSÄTT OCH PRIORITERINGAR
- [In progress] Börja med att analysera hela det befintliga projektet, dess filstruktur, senaste version, animationssystem, 3D-modell, muskeluppdelning och Hevy-integration.
- [In progress] Utgå alltid från den senaste fungerande versionen i projektet.
- [In progress] Ny och förbättrad anatomisk 3D-modell.
- [In progress] Förbättrad riggning, geometri och biomekanik.
- [In progress] Korrigering av samtliga övningsanimationer.
- [In progress] Realistisk träningsutrustning.
- [In progress] Personlig viktrepresentation baserad på Hevy-data.
- [In progress] Förbättrad muskelvisualisering.
- [In progress] Visuell polish, branding och användarupplevelse.
- [In progress] Prestandaoptimering och kvalitetssäkring.
- [In progress] Arbeta självständigt och metodiskt. Dela gärna upp arbetet i interna utvecklingsfaser och använd parallella agenter där det är lämpligt.
- [In progress] Stanna inte efter att ha presenterat en plan. Genomför implementationen.

### Grundläggande krav
- [In progress] Bevara befintlig funktionalitet och integrationer.
- [In progress] Behåll projektets övergripande designspråk.
- [In progress] Gör inga onödiga omskrivningar av fungerande system.
- [In progress] Bygg återanvändbara komponenter och animationssystem.
- [In progress] Undvik individuella nödlösningar när grundproblemet kan lösas centralt.
- [In progress] Säkerställ kompatibilitet med mobil och desktop.
- [In progress] Använd riktiga data där dessa finns tillgängliga.
- [In progress] Undvik hårdkodad användardata och falska funktioner.
- [In progress] Faktagranska anatomiska och biomekaniska beslut mot trovärdiga externa källor.
- [In progress] Dokumentera större tekniska förändringar.
- [Verified] Spara en återställningsbar version av befintligt arbete.
- [In progress] Följ projektets befintliga versionssystem.
- [In progress] Kvalitet prioriteras framför snabbhet.

# 2. BRANDING
- [Implemented] Ersätt den befintliga logotypen överallt med den nya logotypen som jag bifogar separat.
- [Verified] Appikon
- [Implemented] Favicon
- [Implemented] Loading screen
- [Implemented] Splash screen
- [Implemented] Navigation
- [Implemented] Headers
- [Implemented] Inloggningssidor
- [Implemented] PWA-manifest
- [Implemented] Övriga förekomster av den tidigare logotypen
- [Implemented] Branding på träningsutrustning
- [Implemented] Använd de bifogade originalfilerna och bevara deras proportioner och utseende.

# 3. TOTAL FÖRBÄTTRING AV 3D-MODELLEN
- [Implemented] Detta är uppdateringens absolut viktigaste del.
- [Implemented] Den befintliga kroppsmodellen behöver genomgå en omfattande förbättring av geometri, anatomi, proportioner, material, deformation och muskeluppdelning.
- [Implemented] Modellen ska kännas modern, atletisk, väldefinierad och professionellt framtagen.

## 3.1 Anatomisk korrekthet
- [Implemented] Se över samtliga muskler och deras anatomiska placering.
- [Implemented] Triceps syns felaktigt på ryggen vid en geometrisk kapning.
- [Implemented] Teres major och teres minor har felplacerade delar på armen.
- [Implemented] Armbågarna ser ut som separata kulor.
- [Implemented] Armhålorna får onaturlig geometri i vissa positioner.
- [Implemented] Ryggen exponeras felaktigt vid vissa armrörelser.
- [Implemented] Hip flexors bildar en skarp linje genom lårmuskulaturen.
- [Implemented] Vissa muskler deformeras felaktigt vid rörelse.
- [Implemented] Muskelgränser följer inte alltid kroppens anatomi.
- [Implemented] Granska hela kroppen systematiskt, även områden som jag inte uttryckligen har nämnt.
- [Implemented] Musklerna ska följa sina anatomiska ursprung, fästen och naturliga former så långt modellens detaljnivå tillåter.

## 3.2 Geometri och riggning
- [Implemented] Bygg om modellens geometri och riggning där det behövs för att skapa sömlösa animationer.
- [Implemented] Förbättrad mesh topology
- [Implemented] Skeletal rigging
- [Implemented] Weight painting
- [Implemented] Inverse kinematics
- [Implemented] Forward kinematics
- [Implemented] Joint constraints
- [Implemented] Corrective blend shapes
- [Implemented] Pose-dependent deformation
- [Implemented] Volume preservation
- [Implemented] Collision detection
- [Implemented] Kontaktpunkter för händer och fötter
- [Implemented] Välj de tekniker som passar projektets befintliga arkitektur bäst.
- [Implemented] Onaturlig stretching
- [Implemented] Warping
- [Implemented] Kollapsande geometri
- [Implemented] Synliga skarvar
- [Implemented] Kroppsdelar som klipper genom varandra
- [Implemented] Kroppsdelar som klipper genom utrustning
- [Implemented] Omöjliga ledvinklar
- [Implemented] Plötsliga rotationer
- [Implemented] Felvända armbågar och knän
- [Implemented] Förlorad muskelvolym vid böjning
- [Implemented] Glidande händer eller fötter
- [Implemented] Anatomiskt orimliga positioner
- [Implemented] Behåll ett naturligt rörelseomfång för samtliga leder.

## 3.3 Händer och fötter
- [Implemented] Gör händerna och fötterna mer realistiska och detaljerade.
- [Implemented] Händerna ska kunna anpassa sig efter olika typer av utrustning och grepp.
- [Implemented] Pronated grip
- [Implemented] Supinated grip
- [Implemented] Neutral grip
- [Implemented] Dumbbell grip
- [Implemented] Barbell grip
- [Implemented] Parallel bar grip
- [Implemented] Ring grip
- [Implemented] Flat palm support
- [Implemented] Relaxed hands
- [Implemented] Hands on hips
- [Implemented] Clasped hands
- [Implemented] Fingrarna ska omsluta utrustningen naturligt.
- [Implemented] Tummarna ska placeras korrekt och handlederna ska följa armarnas rörelser utan onaturlig rotation.
- [Implemented] Fötterna ska få en tydligare anatomisk form med fungerande fotleder, hälar, framfot och tår.

## 3.4 Nacke och huvud
- [Implemented] Artikulera nacken så att huvudet kan röra sig naturligt och självständigt i förhållande till överkroppen.
- [Implemented] Crunches
- [Implemented] Reverse crunches
- [Implemented] Knee tucks
- [Implemented] Hollow body holds
- [Implemented] Sit-ups
- [Implemented] Planche
- [Implemented] Pull-ups
- [Implemented] Övriga övningar där nackpositionen påverkar tekniken
- [Implemented] Undvik att huvudet ser fastlåst eller mekaniskt ut.

# 4. VISUELL MUSKELREPRESENTATION
- [Implemented] Jag vill vidareutveckla modellens visuella identitet.
- [Implemented] Testa ett koncept där kroppens yttre material är delvis genomskinligt och där musklernas former framträder genom subtila anatomiska konturer.
- [Implemented] Translucent body material
- [Implemented] Subtila outlines
- [Implemented] Mjuk emission
- [Implemented] Kontrollerad bloom
- [Implemented] Fresnel-effekter
- [Implemented] Ambient occlusion
- [Implemented] Naturlig skuggning
- [Implemented] Mjuka övergångar mellan muskelgrupper
- [Implemented] Djupkänsla mellan kroppsyta och muskler
- [Implemented] Musklerna ska upplevas som integrerade inuti kroppen.
- [Implemented] Behåll möjligheten att markera och interagera med individuella muskler.
- [Implemented] Aktiverade muskler ska kunna lysa upp mjukt och tydligt utan att övrig anatomi blir svår att urskilja.
- [Implemented] Läsbarhet
- [Implemented] Anatomisk tydlighet
- [Implemented] Premiumkänsla
- [Implemented] Prestanda
- [Implemented] Visuell identitet
- [Implemented] Undvik överdriven neon, plastiga material och visuellt brus.
- [Implemented] Åtgärda även problemet där lårmuskler lyser igenom modellens svarta träningskläder på ett onaturligt sätt.
- [Implemented] En framtida möjlighet är att låta aktiverade muskler kasta ett subtilt ljus över närliggande anatomiska konturer. Implementera detta om kostnaden för prestandan är rimlig.

# 5. MUSKELAKTIVERING – TRE NIVÅER
- [Implemented] Utöka det befintliga systemet för Primary och Secondary Muscles med en tredje kategori.

## Primary Muscles – Röd
- [Implemented] De huvudsakliga musklerna som ansvarar för rörelsen eller belastningen.

## Secondary Muscles – Gul
- [Implemented] Muskler som bidrar betydligt till rörelsen och assisterar de primära musklerna.

## Involved Muscles – Tredje färg
- [Implemented] Övriga relevanta muskler som bidrar till stabilisering, kroppskontroll, grepp eller rörelse.
- [Implemented] Välj en tredje färg som passar H/FORM:s designspråk och som tydligt går att skilja från rött och gult.

### Funktionella krav
- [Implemented] Färga musklerna på modellen efter deras respektive kategori.
- [Implemented] Färga även de klickbara muskelknapparna med motsvarande färg.
- [Implemented] Lägg till en liten och tydlig färgförklaring.
- [Implemented] Förklara kortfattat vad varje kategori innebär.
- [Implemented] Behåll möjligheten att interagera med individuella muskler.
- [Implemented] Använd även text eller andra markörer för tillgänglighet.
- [Implemented] Abs – Primary
- [Implemented] Obliques – Secondary
- [Implemented] Övriga relevanta stabiliserande muskler – Involved

### Vetenskaplig faktagranskning
- [Implemented] Undersök varje enskild övning på nätet och fastställ vilka muskler som faktiskt används.
- [Implemented] Biomekanik
- [Implemented] Anatomi
- [Implemented] Träningsfysiologi
- [Implemented] Vetenskapliga publikationer
- [Implemented] Etablerade träningsorganisationer
- [Implemented] Relevanta EMG-studier
- [Implemented] Faktagranska resultaten.
- [Implemented] Ta hänsyn till att olika grepp, vinklar, utrustning och övningsvarianter kan förändra muskelaktiveringen.
- [Implemented] Undvik att klassificera muskler utifrån gissningar eller att presentera påhittade aktiveringsprocent.
- [Implemented] Dokumentera relevanta källor i projektet.

# 6. PERSONLIG VIKTREPRESENTATION MED HEVY
- [Implemented] Detta ska bli en av H/FORM:s mest genomarbetade funktioner.
- [Implemented] Träningsutrustningen som visas i övningsanimationerna ska dynamiskt representera användarens verkliga träningshistorik från Hevy.

## 6.1 Viktlägen
- [Implemented] Personal Record / PR
- [Implemented] Last Lifted / Senast lyfta vikt
- [Implemented] Använd som standard användarens tyngsta faktiskt loggade vikt för respektive övning.
- [Implemented] Använd inte en beräknad 1RM som om den vore en faktiskt genomförd prestation.
- [Implemented] Respektera skillnader mellan övningsvarianter och utrustning.

## 6.2 Dynamisk lastning av skivstänger
- [Implemented] 2.5 kg
- [Implemented] 5 kg
- [Implemented] 10 kg
- [Implemented] 15 kg
- [Implemented] 20 kg
- [Implemented] 25 kg
- [Implemented] Dimensioner
- [Implemented] Tjocklekar
- [Implemented] Material
- [Implemented] Konturer
- [Implemented] Viktmarkeringar
- [Implemented] Centrumhål
- [Implemented] Metallringar
- [Implemented] Ytdetaljer
- [Implemented] Implementera en algoritm som automatiskt beräknar vilka viktskivor som ska placeras på stången.
- [Implemented] Ta hänsyn till stångens egenvikt.
- [Verified] Fördela vikterna symmetriskt.
- [Verified] Placera större vikter längst in.
- [Implemented] Använda rimliga kombinationer av viktskivor.
- [Implemented] Undvika överlappande geometri.
- [Implemented] Hantera stångens tillgängliga lastutrymme.
- [Implemented] 20 kg stång + 2 × (20 kg + 20 kg)
- [Implemented] 20 kg stång + 2 × (25 kg + 25 kg)
- [Implemented] 20 kg stång + 2 × (25 kg + 25 kg + 5 kg + 2.5 kg)
- [Implemented] Om den loggade vikten kräver mindre viktskivor, exempelvis 1.25 kg, ska systemet kunna hantera detta.
- [Verified] Visa aldrig en felaktig vikt som exakt överensstämmande med användarens prestation.

## 6.3 Övrig utrustning
- [Implemented] Dumbbells
- [Implemented] Weighted dips
- [Implemented] Weighted pull-ups
- [Implemented] Weighted chin-ups
- [Implemented] Cable machines
- [Implemented] Weight stacks
- [Implemented] Smith machines
- [Implemented] Övriga viktbelastade övningar
- [Implemented] Ta hänsyn till hur Hevy registrerar vikten för respektive övning.
- [Implemented] Vid viktade kroppsviktsövningar ska den externa belastningen representeras korrekt.
- [Implemented] Vid hantelövningar ska vikten per hantel hanteras korrekt.

## 6.4 PR-medalj och träningshistorik
- [Implemented] Placera en liten medaljindikator i ett hörn av övningspreviewen när ett personbästa visas.
- [Implemented] Använd Hevys medaljsymbol om den finns tillgänglig genom projektets tillåtna resurser.
- [Implemented] Vikt
- [Implemented] Repetitioner
- [Implemented] Datum
- [Implemented] Träningspass
- [Implemented] Övningsnamn
- [Implemented] Länka till det aktuella Hevy-passet där det är möjligt.

## 6.5 Användare utan träningshistorik
- [Implemented] Om användaren aldrig har genomfört övningen ska en generisk, väldesignad vikt visas.
- [Implemented] Den ska ha samma detaljnivå som övriga viktskivor men med H/FORM-branding och den nya logotypen.
- [Implemented] Visa ingen påhittad personlig prestation.

## 6.6 Enhetssystem
- [Implemented] Växla automatiskt mellan kg och lbs utifrån användarens inställningar i Hevy när dessa är tillgängliga.
- [Implemented] Om inställningen inte exponeras genom integrationen ska en lokal enhetsinställning erbjudas.
- [Implemented] Använd relevanta viktskivor för respektive enhetssystem.
- [Implemented] Undvik onödiga avrundningsfel och dubbla konverteringar.

# 7. REALISTISK TRÄNINGSUTRUSTNING
- [Implemented] Se över all utrustning som används i animationssystemet.
- [Implemented] Skivstänger
- [Implemented] Hantlar
- [Implemented] Viktskivor
- [Implemented] Bänkar
- [Implemented] Pull-up bars
- [Implemented] Parallettes
- [Implemented] Dip bars
- [Implemented] Gymnastikringar
- [Implemented] Kablar
- [Implemented] Kabelmaskiner
- [Implemented] Viktmagasin
- [Implemented] Träningsband
- [Implemented] Lådor
- [Implemented] Plattformar
- [Implemented] Träningsmattor
- [Implemented] Viktbälten
- [Implemented] Utrustningen ska ha realistiska proportioner, material, kontaktytor och funktioner.
- [Implemented] Implementera detaljer som exempelvis räfflade greppytor, metalliska material, vaddering, sömmar och korrekta fästpunkter där det är relevant.
- [Implemented] Kablar ska följa trissor och handtag korrekt.
- [Implemented] Viktmagasin ska röra sig i förhållande till användarens rörelse.
- [Implemented] Träningsband ska ha trovärdig spänning och deformation.

# 8. GLOBALA ANIMATIONSKORRIGERINGAR

## 8.1 Kamera
- [Implemented] Kameran ska som standard vara stationär under hela repetitionen.
- [Implemented] Detta gäller alla övningar och samtliga kameravinklar.
- [Implemented] Följa huvudets rörelse.
- [Implemented] Flyttas i toppläget.
- [Implemented] Flyttas i bottenläget.
- [Implemented] Zooma automatiskt under repetitionen.
- [Implemented] Ändra sitt rotationscentrum medan modellen rör sig.
- [Implemented] Beräkna istället lämplig kamerainramning utifrån hela övningens rörelseomfång innan animationen startar.
- [Implemented] Behåll manuell rotation och zoom.

## 8.2 Sömlösa animationer
- [Implemented] Samtliga repetitioner ska loopa sömlöst.
- [Implemented] Kontrollera att start- och slutpositioner överensstämmer och att hastighet samt rörelseriktning övergår naturligt mellan repetitionerna.
- [Implemented] Ryckningar
- [Implemented] Plötsliga benrörelser
- [Implemented] Positionshopp
- [Implemented] Oavsiktliga rotationer
- [Implemented] Glidande kontaktpunkter
- [Implemented] Onaturlig acceleration

## 8.3 Biomekanik
- [Implemented] Säkerställ att modellen följer rimliga fysiologiska och fysikaliska principer.
- [Implemented] Tyngdpunkt
- [Implemented] Balans
- [Implemented] Understödsyta
- [Implemented] Ledvinklar
- [Implemented] Rörelsebanor
- [Implemented] Skulderbladens rörelse
- [Implemented] Höftposition
- [Implemented] Ryggradens position
- [Implemented] Kontaktpunkter
- [Implemented] Belastningens riktning
- [Implemented] Excentriska och koncentriska rörelsefaser
- [Implemented] Samtliga övningar ska vara trovärdiga även när animationerna granskas från sidan, bakifrån och ovanifrån.

## 8.4 Händer vid squats och liknande övningar
- [Implemented] Alla övningar där modellen håller armarna framför kroppen behöver ses över.
- [Implemented] Undvik den nuvarande positionen där händerna pekar framåt och snett in mot varandra.
- [Implemented] Använd istället naturliga positioner såsom sammanförda händer eller andra biomekaniskt rimliga alternativ.

# 9. SPECIFIKA ÖVNINGSKORRIGERINGAR
- [Implemented] Följande är en obligatorisk checklista. Kontrollera varje övning individuellt efter att de globala förbättringarna har genomförts.

## PULL-UPS OCH CHIN-UPS

### Pull-Up
- [Implemented] Åtgärda kamerarörelsen i toppläget.

### Strict Muscle-Up
- [Implemented] Gör kameran stationär.
- [Implemented] Säkerställ en naturlig övergång över stången.

### Neutral Grip Pull-Up
- [Implemented] Åtgärda kamerarörelsen.

### Assisted Pull-Up
- [Implemented] Åtgärda kamerarörelsen.
- [Implemented] Lägg till bläddringsbara varianter för bandplacering.
- [Implemented] Band under båda fötterna.
- [Blocked] Band bakom ryggen mellan handlederna där det är biomekaniskt lämpligt.
- [Implemented] Undersök ytterligare etablerade varianter.
- [Implemented] Säkerställ korrekt bandspänning och funktion.

### Weighted Pull-Up
- [Implemented] Åtgärda kamerarörelsen.
- [Implemented] Implementera personlig viktrepresentation.

### Chin-Up
- [Implemented] Åtgärda kamerarörelsen.

### Weighted Chin-Up
- [Implemented] Åtgärda kamerarörelsen.
- [Implemented] Implementera personlig viktrepresentation.

### Australian Pull-Up
- [Implemented] Åtgärda den oavsiktliga kroppsrörelsen i toppläget.

### Ring Row
- [Implemented] Åtgärda kamerarörelser från samtliga kameravinklar.

### Feet Elevated Row
- [Implemented] Förbättra utrustningens realism.
- [Implemented] Kontrollera kontakten mellan fötterna och underlaget.

## PUSH-UPS

### Wide Push-Up
- [Implemented] Ta bort den onaturliga benrörelsen efter den koncentriska fasen.
- [Implemented] Behåll en stabil underkropp genom hela repetitionen.

### Incline Push-Up
- [Implemented] Åtgärda samma problem med underkroppen.
- [Implemented] Kontrollera övergången mellan sista och första bildrutan.

### Pseudo Planche Push-Up
- [Implemented] Åtgärda benrörelsen.
- [Implemented] Kontrollera handplacering och framåtlutning.

### Archer Push-Up
- [Implemented] Åtgärda benrörelsen.
- [Implemented] Säkerställ naturlig viktförskjutning.

### Handstand Push-Up
- [Implemented] Åtgärda kamerarörelsen i toppläget.

### Decline Push-Up
- [Implemented] Åtgärda kamerarörelsen.

## DIPS

### Parallel Bar Dip
- [Implemented] Åtgärda kamerarörelsen i topp- och bottenläge.
- [Implemented] Vänd händerna till korrekt grepp.
- [Implemented] Fingrarna ska omsluta stängerna från utsidan och tummarna från insidan.

### Ring Dip
- [Implemented] Åtgärda kamerarörelsen.
- [Implemented] Korrigera greppet.
- [Implemented] Säkerställ naturlig rotation i ringarna.

### Straight Bar Dip
- [Implemented] Åtgärda kamerarörelsen.

### Weighted Dip
- [Implemented] Åtgärda kamerarörelsen.
- [Implemented] Korrigera greppet.
- [Implemented] Implementera realistiskt viktbälte och dynamiska viktskivor.

### Bench Dip
- [Implemented] Placera händerna korrekt på bänken.
- [Implemented] Gör bänken mer realistisk.
- [Implemented] Förbättra rörelsedjupet inom ett anatomiskt rimligt rörelseomfång.

### Chest Dip
- [Implemented] Korrigera greppet.
- [Implemented] Åtgärda kamerarörelsen.
- [Implemented] Kontrollera överkroppens framåtlutning.

## SQUATS OCH BENÖVNINGAR

### Squat (Bodyweight)
- [Implemented] Det finns två liknande kroppsviktsknäböj med olika namn.
- [Implemented] Ta bort den överflödiga övningen "Bodyweight Squat".
- [Verified] Behåll den andra varianten och säkerställ att den använder MOTION 4.2.2.
- [Implemented] Bevara kopplingar till träningshistorik.
- [Implemented] Förbättra handpositionen.
- [Implemented] Åtgärda lårmuskulaturens onaturliga genomlysning.
- [Implemented] Förbättra hip flexors geometri utan att ta bort muskeln.

### Squat (Barbell)
- [Implemented] Placera stången korrekt på övre ryggen över den muskulära stödytan.
- [Implemented] Kontrollera grepp, armbågar och handleder.
- [Implemented] Åtgärda kamerarörelsen.
- [Implemented] Implementera personlig lastning av stången.

### Sumo Squat
- [Implemented] Åtgärda kamerarörelsen.
- [Implemented] Förbättra handpositionen.

### Pistol Squat
- [Implemented] Åtgärda kamerarörelsen.

### Assisted Pistol Squat
- [Implemented] Vänd det felaktiga greppet.
- [Verified] Skapa en statisk kontaktpunkt mellan handen och stödet.
- [Implemented] Låt armen artikuleras naturligt genom rörelsen.
- [Implemented] Handen ska inte glida runt stången som en säkerhetsögla.

### Forward Lunge
- [Implemented] Gör rörelsen mjukare och mer naturlig.
- [Implemented] Förbättra viktförskjutning och fotplacering.

### Reverse Lunge
- [Implemented] Genomför motsvarande förbättringar som för Forward Lunge.

### Walking Lunge – NY ÖVNING
- [Verified] Skapa en sömlös animation där modellen alternerar mellan höger och vänster ben.
- [Implemented] Skapa en trovärdig illusion av framåtrörelse.
- [Implemented] Placera gärna en HYROX-inspirerad träningsmatta under modellen.
- [Implemented] Applicera H/FORM-logotypen med jämna mellanrum.
- [Implemented] Flytta mattan bakåt synkroniserat med stegen.
- [Implemented] Undvik att fötterna glider i förhållande till mattan.

### Standing Hip Abduction
- [Implemented] Placera händerna på midjan.
- [Implemented] Artikulera fingrarna runt midjan.
- [Implemented] Tummarna ska vara riktade framåt.
- [Implemented] Undvik att händerna klipper genom kroppen.

### Standing Calf Raise
- [Implemented] Artikulera fotleden tydligare.
- [Implemented] Förbättra rörelsen genom hela rörelseomfånget.
- [Implemented] Lägg till flera bläddringsbara varianter.
- [Implemented] Inkludera en variant med förhöjd framfot där hälen kan sänkas under neutralposition.
- [Implemented] Illustrera även delrörelsen från bottenläget till neutralposition.
- [Implemented] Inkludera full rörelse upp på tå.

### Glute Bridge
- [Implemented] Behåll den befintliga rörelsens övergripande kvalitet.
- [Implemented] Säkerställ att övre ryggen och skuldrorna är i konstant kontakt med golvet.
- [Implemented] Modellen ska inte lyfta kroppen med hjälp av armarna.

### Hip Thrust
- [Implemented] Placera händerna naturligt mot midjan med tummarna uppåt där det passar varianten.
- [Implemented] Säkerställ konstant kontakt mellan övre ryggen och stödet.
- [Implemented] Förbättra lådans eller bänkens material och geometri.

### Wall Sit
- [Implemented] Lägg till flera bläddringsbara armpositioner.
- [Implemented] Inkludera en variant där händerna placeras längs väggen bredvid kroppen.

## BRÖST, AXLAR OCH ARMAR

### Bench Press (Barbell)
- [Implemented] Skapa en mer realistisk skivstång.
- [Implemented] Förbättra viktskivorna och bänken.
- [Implemented] Implementera dynamisk lastning baserad på användarens PR eller senaste vikt.
- [Implemented] Kontrollera stångens rörelsebana och handplacering.

### Reverse Fly (Dumbbell)
- [Implemented] Flytta höften och kroppsmassan bakåt så att modellen är balanserad.
- [Implemented] Korrigera hantelgreppet.
- [Implemented] Bedöm underarmarnas muskelaktivering och placera dem i relevant kategori.

### Biceps Curl (Dumbbell)
- [Implemented] Granska armarnas rotation genom hela repetitionen.
- [Implemented] Behåll rotation endast om den är biomekaniskt korrekt.
- [Implemented] Korrigera greppet för vanliga biceps curls.
- [Implemented] Skapa en separat variant för Reverse Biceps Curl (Dumbbell).

### Biceps Curl (Cable)
- [Implemented] Korrigera greppet.
- [Implemented] Lägg till Reverse Biceps Curl (Cable) som separat variant.
- [Implemented] Förbättra kabeln, handtaget och viktstationen.
- [Implemented] Implementera realistiska material och ett fungerande viktmagasin.
- [Implemented] Visa användarens senaste vikt eller PR.

### Lateral Raise (Dumbbell)
- [Implemented] Korrigera hand- och hantelgreppet.
- [Implemented] Kontrollera handledens och överarmens rotation.

## CORE OCH CALISTHENICS

### Seated Knee Tuck
- [Implemented] Placera armarna naturligare.
- [Implemented] Undvik uppåtvända handflator.
- [Implemented] Åtgärda kamerarörelsen.

### Back Lever
- [Implemented] Åtgärda den felaktiga kroppsgeometrin.
- [Implemented] Kontrollera axlar, rygg och armar i den nya modellen.

### Full Planche
- [Implemented] Undersök korrekt teknik genom externa referenser.
- [Implemented] Flytta händerna närmare höftnivå där det krävs för balans.
- [Implemented] Illustrera en variant med bakåtriktade fingrar.
- [Implemented] Kontrollera tyngdpunkt och handledsvinklar.
- [Implemented] Säkerställ att positionen är fysiskt trovärdig.

### L-Sit
- [Implemented] Korrigera det felvända greppet.

### Hanging L-Sit
- [Implemented] Åtgärda exponerad geometri vid armhålor och rygg.

### Hollow Body Hold
- [Implemented] Gör armarna något rakare.
- [Implemented] Kontrollera nacke, bäcken och ländrygg.

### Lying Leg Raise
- [Implemented] Åtgärda kamerarörelsen.
- [Implemented] Korrigera de felvända armbågarna.

### Reverse Crunch
- [Implemented] Granska och förbättra hela animationen.
- [Implemented] Korrigera de bakåtvända armbågarna.
- [Implemented] Åtgärda kamerarörelsen i toppläget.
- [Implemented] Kontrollera bäckenets rörelse och ryggradens artikulation.

### Side Plank
- [Implemented] Granska hela modellens position.
- [Implemented] Kontrollera axel, armbåge, höft, fötter och kroppslinje.

### Sit-Up
- [Implemented] Korrigera armarnas och händernas position.
- [Implemented] Skapa flera bläddringsbara varianter.
- [Implemented] En variant med armarna korsade över bröstet.
- [Implemented] En variant med händerna bakom huvudet.
- [Implemented] Lägg till teknikråd för användare vars fötter lyfter från golvet.

### V-Up
- [Implemented] Åtgärda kamerarörelsen.
- [Implemented] Kontrollera synkroniseringen mellan över- och underkropp.

# 10. ENHETLIGA ÖVNINGSNAMN
- [Implemented] Exercise Name (Equipment)
- [Implemented] Bench Press (Barbell)
- [Implemented] Bench Press (Dumbbell)
- [Implemented] Biceps Curl (Dumbbell)
- [Implemented] Biceps Curl (Cable)
- [Implemented] Reverse Biceps Curl (Dumbbell)
- [Implemented] Squat (Bodyweight)
- [Implemented] Squat (Barbell)
- [Implemented] Lateral Raise (Dumbbell)
- [Implemented] Dip (Parallel Bars)
- [Implemented] Dip (Weighted)
- [Implemented] Pull-Up (Weighted)
- [Implemented] Pull-Up (Assisted)
- [Implemented] Använd konsekvent engelsk grammatik, stavning och kapitalisering.
- [Implemented] Gruppera relaterade övningar och varianter på ett logiskt sätt.
- [Implemented] Behåll befintliga interna ID:n, Hevy-kopplingar, historik och referenser.

# 11. FRAMTIDA UPPDATERING – MOTION 4.3
- [Verified] Följande funktioner ska dokumenteras i projektets roadmap, men ska ännu inte prioriteras för implementation.
- [Verified] Skapa gärna en ROADMAP.md eller uppdatera befintlig motsvarighet.

## Intelligent Rep Counter
- [Verified] Automatisk repetitionsräkning via kameran.
- [Verified] Övningsspecifik rörelseanalys.
- [Verified] Identifiering av excentriska och koncentriska faser.
- [Verified] Rörelseomfång.
- [Verified] Rörelsekvalitet.
- [Verified] Hantering av ofullständiga repetitioner.

## Intelligent Hold Timer
- [Verified] Starta ett set.
- [Verified] Filma utförandet.
- [Verified] Identifiera när korrekt position uppnås.
- [Verified] Mäta faktisk tid i position.
- [Verified] Identifiera när positionen tappas.
- [Verified] Avsluta och sammanfatta setet.

## Equipment-Aware Motion Analysis
- [Verified] Skivstänger
- [Verified] Hantlar
- [Verified] Pull-up bars
- [Verified] Dip bars
- [Verified] Gymnastikringar
- [Verified] Bänkar
- [Verified] Övrig relevant utrustning
- [Verified] Systemet ska förstå kroppens position i förhållande till utrustningen och kunna analysera relevanta vinklar.
- [Verified] Använd toleransintervall och graderad feedback istället för en överdrivet strikt bedömning.
- [Verified] Ta hänsyn till individuella anatomiska skillnader.

## Incorrect Form Demonstrations
- [Verified] Correct Form
- [Verified] Common Mistakes
- [Verified] Detta ska främst finnas för övningar där tekniska misstag är vanliga.
- [Verified] Användaren ska kunna se en tydlig jämförelse mellan korrekt och felaktigt utförande.
- [Verified] VÄNTA med implementationen av dessa funktioner.
- [Verified] Nuvarande prioritet är 3D-modellen, animationerna, anatomisk korrekthet och personlig viktrepresentation.

# 12. PRESTANDA OCH OPTIMERING
- [In progress] Den förbättrade modellen ska fungera effektivt även på mobiltelefoner.
- [In progress] Geometry reuse
- [In progress] Instancing
- [In progress] Material reuse
- [In progress] Texture optimization
- [In progress] Level of detail
- [In progress] Lazy loading
- [In progress] Animation caching
- [In progress] Shader optimization
- [In progress] Frustum culling
- [In progress] Korrekt hantering av GPU-resurser
- [In progress] Adaptiv grafikkvalitet
- [In progress] Eftersträva stabila 60 FPS på moderna enheter och en användbar upplevelse på svagare hårdvara.
- [In progress] Undvik att ladda samtliga högupplösta modeller och animationer samtidigt.
- [In progress] Mät prestandan där det är möjligt.

# 13. OBLIGATORISK KVALITETSSÄKRING
- [In progress] Du får inte betrakta uppdateringen som färdig enbart för att koden kompilerar.
- [In progress] Genomför både teknisk och visuell kvalitetssäkring.

## För varje övning
- [In progress] Startposition
- [In progress] Bottenläge
- [In progress] Toppläge
- [In progress] Mellanpositioner
- [In progress] Övergång mellan repetitioner
- [In progress] Kamerastabilitet
- [In progress] Anatomisk korrekthet
- [In progress] Handplacering
- [In progress] Fotplacering
- [In progress] Utrustningens kontaktpunkter
- [In progress] Muskelaktivering
- [In progress] Geometrisk deformation
- [In progress] Eventuell clipping
- [In progress] Tyngdpunkt och balans
- [In progress] Framifrån
- [In progress] Bakifrån
- [In progress] Från sidan
- [In progress] 45 grader
- [In progress] Ovanifrån där det är relevant
- [In progress] Använd webbläsartester, screenshots och automatiserade tester där verktygen tillåter det.
- [In progress] Granska flera kompletta repetitionscykler.
- [In progress] Förändringar i kamerans position.
- [In progress] Skillnader mellan animationens start- och slutposition.
- [In progress] Orimliga ledvinklar.
- [In progress] Förändrad benlängd eller armlängd.
- [In progress] Felaktig viktberäkning.
- [In progress] Saknad muskeldata.
- [In progress] Trasiga övningsreferenser.

## Regressionstester
- [In progress] Hevy-integration
- [In progress] Inloggning
- [In progress] Träningshistorik
- [In progress] Navigering
- [In progress] Befintliga coachfunktioner
- [In progress] Muskelinteraktioner
- [In progress] Mobilanpassning
- [In progress] Laddningstider
- [In progress] JavaScript-fel
- [In progress] Minnesläckor
- [In progress] Åtgärda upptäckta problem innan du avslutar arbetet.

# 14. SLUTLEVERANS
- [Not started] Nytt versionsnummer.
- [Not started] Genomförda förändringar.
- [Not started] Förbättringar av 3D-modellen.
- [Not started] Förbättringar av animationssystemet.
- [Not started] Samtliga korrigerade övningar.
- [Not started] Nya övningar och varianter.
- [Not started] Implementerad personlig viktrepresentation.
- [Not started] Använda vetenskapliga och anatomiska källor.
- [Not started] Genomförda tester.
- [Not started] Uppmätta prestandaförändringar.
- [Not started] Eventuella kvarstående begränsningar.
- [Not started] Dokumenterad roadmap för MOTION 4.3.
- [Not started] Skapa en checklista över samtliga krav i denna prompt och markera vilka som är genomförda, verifierade, delvis genomförda eller kvarstående.
- [Not started] Var transparent med vad som faktiskt har testats.
- [Not started] Leverera en komplett fungerande version enligt projektets befintliga arbetsflöde.

# ÖVERGRIPANDE DESIGNVISION
- [Not started] H/FORM ska kännas som en genomarbetad premiumprodukt med samma detaljfokus som de bästa moderna träningsapparna.
- [Not started] Hevys enkelhet och användarvänlighet.
- [Not started] Anatomisk detaljrikedom från professionella anatomiplattformar.
- [Not started] Mjuka och trovärdiga 3D-animationer.
- [Not started] Personlig datavisualisering.
- [Not started] Minimalistisk och sportig design.
- [Not started] Subtila och genomtänkta interaktioner.
- [Not started] Var uppfinningsrik med hur användarens träningsdata kan integreras i den visuella upplevelsen.
- [Not started] Varje detalj ska kännas avsiktlig.
- [Not started] Ta initiativ till förbättringar när du upptäcker problem som jag har missat, så länge de ligger inom uppdateringens omfattning.
- [Not started] Genomför arbetet grundligt och fortsätt tills samtliga genomförbara krav är implementerade och verifierade.
- [Not started] Börja nu med att analysera det aktuella projektet och genomför därefter uppdateringen.
