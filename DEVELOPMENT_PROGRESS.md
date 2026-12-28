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
- [In progress] Spara en återställningsbar version av befintligt arbete.
- [In progress] Följ projektets befintliga versionssystem.
- [In progress] Kvalitet prioriteras framför snabbhet.

# 2. BRANDING
- [In progress] Ersätt den befintliga logotypen överallt med den nya logotypen som jag bifogar separat.
- [In progress] Appikon
- [In progress] Favicon
- [In progress] Loading screen
- [In progress] Splash screen
- [In progress] Navigation
- [In progress] Headers
- [In progress] Inloggningssidor
- [In progress] PWA-manifest
- [In progress] Övriga förekomster av den tidigare logotypen
- [In progress] Branding på träningsutrustning
- [In progress] Använd de bifogade originalfilerna och bevara deras proportioner och utseende.

# 3. TOTAL FÖRBÄTTRING AV 3D-MODELLEN
- [In progress] Detta är uppdateringens absolut viktigaste del.
- [In progress] Den befintliga kroppsmodellen behöver genomgå en omfattande förbättring av geometri, anatomi, proportioner, material, deformation och muskeluppdelning.
- [In progress] Modellen ska kännas modern, atletisk, väldefinierad och professionellt framtagen.

## 3.1 Anatomisk korrekthet
- [In progress] Se över samtliga muskler och deras anatomiska placering.
- [Implemented] Triceps syns felaktigt på ryggen vid en geometrisk kapning.
- [Implemented] Teres major och teres minor har felplacerade delar på armen.
- [Implemented] Armbågarna ser ut som separata kulor.
- [In progress] Armhålorna får onaturlig geometri i vissa positioner.
- [In progress] Ryggen exponeras felaktigt vid vissa armrörelser.
- [In progress] Hip flexors bildar en skarp linje genom lårmuskulaturen.
- [In progress] Vissa muskler deformeras felaktigt vid rörelse.
- [In progress] Muskelgränser följer inte alltid kroppens anatomi.
- [In progress] Granska hela kroppen systematiskt, även områden som jag inte uttryckligen har nämnt.
- [In progress] Musklerna ska följa sina anatomiska ursprung, fästen och naturliga former så långt modellens detaljnivå tillåter.

## 3.2 Geometri och riggning
- [In progress] Bygg om modellens geometri och riggning där det behövs för att skapa sömlösa animationer.
- [In progress] Förbättrad mesh topology
- [In progress] Skeletal rigging
- [In progress] Weight painting
- [In progress] Inverse kinematics
- [In progress] Forward kinematics
- [In progress] Joint constraints
- [In progress] Corrective blend shapes
- [In progress] Pose-dependent deformation
- [In progress] Volume preservation
- [In progress] Collision detection
- [In progress] Kontaktpunkter för händer och fötter
- [In progress] Välj de tekniker som passar projektets befintliga arkitektur bäst.
- [In progress] Onaturlig stretching
- [In progress] Warping
- [In progress] Kollapsande geometri
- [In progress] Synliga skarvar
- [In progress] Kroppsdelar som klipper genom varandra
- [In progress] Kroppsdelar som klipper genom utrustning
- [In progress] Omöjliga ledvinklar
- [In progress] Plötsliga rotationer
- [In progress] Felvända armbågar och knän
- [In progress] Förlorad muskelvolym vid böjning
- [In progress] Glidande händer eller fötter
- [In progress] Anatomiskt orimliga positioner
- [In progress] Behåll ett naturligt rörelseomfång för samtliga leder.

## 3.3 Händer och fötter
- [In progress] Gör händerna och fötterna mer realistiska och detaljerade.
- [In progress] Händerna ska kunna anpassa sig efter olika typer av utrustning och grepp.
- [In progress] Pronated grip
- [In progress] Supinated grip
- [In progress] Neutral grip
- [In progress] Dumbbell grip
- [In progress] Barbell grip
- [In progress] Parallel bar grip
- [In progress] Ring grip
- [In progress] Flat palm support
- [In progress] Relaxed hands
- [In progress] Hands on hips
- [In progress] Clasped hands
- [In progress] Fingrarna ska omsluta utrustningen naturligt.
- [In progress] Tummarna ska placeras korrekt och handlederna ska följa armarnas rörelser utan onaturlig rotation.
- [In progress] Fötterna ska få en tydligare anatomisk form med fungerande fotleder, hälar, framfot och tår.

## 3.4 Nacke och huvud
- [In progress] Artikulera nacken så att huvudet kan röra sig naturligt och självständigt i förhållande till överkroppen.
- [In progress] Crunches
- [In progress] Reverse crunches
- [In progress] Knee tucks
- [In progress] Hollow body holds
- [In progress] Sit-ups
- [In progress] Planche
- [In progress] Pull-ups
- [In progress] Övriga övningar där nackpositionen påverkar tekniken
- [In progress] Undvik att huvudet ser fastlåst eller mekaniskt ut.

# 4. VISUELL MUSKELREPRESENTATION
- [In progress] Jag vill vidareutveckla modellens visuella identitet.
- [In progress] Testa ett koncept där kroppens yttre material är delvis genomskinligt och där musklernas former framträder genom subtila anatomiska konturer.
- [In progress] Translucent body material
- [In progress] Subtila outlines
- [In progress] Mjuk emission
- [In progress] Kontrollerad bloom
- [In progress] Fresnel-effekter
- [In progress] Ambient occlusion
- [In progress] Naturlig skuggning
- [In progress] Mjuka övergångar mellan muskelgrupper
- [In progress] Djupkänsla mellan kroppsyta och muskler
- [In progress] Musklerna ska upplevas som integrerade inuti kroppen.
- [In progress] Behåll möjligheten att markera och interagera med individuella muskler.
- [In progress] Aktiverade muskler ska kunna lysa upp mjukt och tydligt utan att övrig anatomi blir svår att urskilja.
- [In progress] Läsbarhet
- [In progress] Anatomisk tydlighet
- [In progress] Premiumkänsla
- [In progress] Prestanda
- [In progress] Visuell identitet
- [In progress] Undvik överdriven neon, plastiga material och visuellt brus.
- [Implemented] Åtgärda även problemet där lårmuskler lyser igenom modellens svarta träningskläder på ett onaturligt sätt.
- [Implemented] En framtida möjlighet är att låta aktiverade muskler kasta ett subtilt ljus över närliggande anatomiska konturer. Implementera detta om kostnaden för prestandan är rimlig.

# 5. MUSKELAKTIVERING – TRE NIVÅER
- [In progress] Utöka det befintliga systemet för Primary och Secondary Muscles med en tredje kategori.

## Primary Muscles – Röd
- [In progress] De huvudsakliga musklerna som ansvarar för rörelsen eller belastningen.

## Secondary Muscles – Gul
- [In progress] Muskler som bidrar betydligt till rörelsen och assisterar de primära musklerna.

## Involved Muscles – Tredje färg
- [In progress] Övriga relevanta muskler som bidrar till stabilisering, kroppskontroll, grepp eller rörelse.
- [In progress] Välj en tredje färg som passar H/FORM:s designspråk och som tydligt går att skilja från rött och gult.

### Funktionella krav
- [In progress] Färga musklerna på modellen efter deras respektive kategori.
- [In progress] Färga även de klickbara muskelknapparna med motsvarande färg.
- [In progress] Lägg till en liten och tydlig färgförklaring.
- [In progress] Förklara kortfattat vad varje kategori innebär.
- [In progress] Behåll möjligheten att interagera med individuella muskler.
- [In progress] Använd även text eller andra markörer för tillgänglighet.
- [In progress] Abs – Primary
- [In progress] Obliques – Secondary
- [In progress] Övriga relevanta stabiliserande muskler – Involved

### Vetenskaplig faktagranskning
- [In progress] Undersök varje enskild övning på nätet och fastställ vilka muskler som faktiskt används.
- [In progress] Biomekanik
- [In progress] Anatomi
- [In progress] Träningsfysiologi
- [In progress] Vetenskapliga publikationer
- [In progress] Etablerade träningsorganisationer
- [In progress] Relevanta EMG-studier
- [In progress] Faktagranska resultaten.
- [In progress] Ta hänsyn till att olika grepp, vinklar, utrustning och övningsvarianter kan förändra muskelaktiveringen.
- [In progress] Undvik att klassificera muskler utifrån gissningar eller att presentera påhittade aktiveringsprocent.
- [In progress] Dokumentera relevanta källor i projektet.

# 6. PERSONLIG VIKTREPRESENTATION MED HEVY
- [In progress] Detta ska bli en av H/FORM:s mest genomarbetade funktioner.
- [In progress] Träningsutrustningen som visas i övningsanimationerna ska dynamiskt representera användarens verkliga träningshistorik från Hevy.

## 6.1 Viktlägen
- [In progress] Personal Record / PR
- [In progress] Last Lifted / Senast lyfta vikt
- [In progress] Använd som standard användarens tyngsta faktiskt loggade vikt för respektive övning.
- [In progress] Använd inte en beräknad 1RM som om den vore en faktiskt genomförd prestation.
- [In progress] Respektera skillnader mellan övningsvarianter och utrustning.

## 6.2 Dynamisk lastning av skivstänger
- [In progress] 2.5 kg
- [In progress] 5 kg
- [In progress] 10 kg
- [In progress] 15 kg
- [In progress] 20 kg
- [In progress] 25 kg
- [In progress] Dimensioner
- [In progress] Tjocklekar
- [In progress] Material
- [In progress] Konturer
- [In progress] Viktmarkeringar
- [In progress] Centrumhål
- [In progress] Metallringar
- [In progress] Ytdetaljer
- [In progress] Implementera en algoritm som automatiskt beräknar vilka viktskivor som ska placeras på stången.
- [In progress] Ta hänsyn till stångens egenvikt.
- [In progress] Fördela vikterna symmetriskt.
- [In progress] Placera större vikter längst in.
- [In progress] Använda rimliga kombinationer av viktskivor.
- [In progress] Undvika överlappande geometri.
- [In progress] Hantera stångens tillgängliga lastutrymme.
- [In progress] 20 kg stång + 2 × (20 kg + 20 kg)
- [In progress] 20 kg stång + 2 × (25 kg + 25 kg)
- [In progress] 20 kg stång + 2 × (25 kg + 25 kg + 5 kg + 2.5 kg)
- [In progress] Om den loggade vikten kräver mindre viktskivor, exempelvis 1.25 kg, ska systemet kunna hantera detta.
- [In progress] Visa aldrig en felaktig vikt som exakt överensstämmande med användarens prestation.

## 6.3 Övrig utrustning
- [In progress] Dumbbells
- [In progress] Weighted dips
- [In progress] Weighted pull-ups
- [In progress] Weighted chin-ups
- [In progress] Cable machines
- [In progress] Weight stacks
- [In progress] Smith machines
- [In progress] Övriga viktbelastade övningar
- [In progress] Ta hänsyn till hur Hevy registrerar vikten för respektive övning.
- [In progress] Vid viktade kroppsviktsövningar ska den externa belastningen representeras korrekt.
- [In progress] Vid hantelövningar ska vikten per hantel hanteras korrekt.

## 6.4 PR-medalj och träningshistorik
- [In progress] Placera en liten medaljindikator i ett hörn av övningspreviewen när ett personbästa visas.
- [In progress] Använd Hevys medaljsymbol om den finns tillgänglig genom projektets tillåtna resurser.
- [In progress] Vikt
- [In progress] Repetitioner
- [In progress] Datum
- [In progress] Träningspass
- [In progress] Övningsnamn
- [In progress] Länka till det aktuella Hevy-passet där det är möjligt.

## 6.5 Användare utan träningshistorik
- [In progress] Om användaren aldrig har genomfört övningen ska en generisk, väldesignad vikt visas.
- [In progress] Den ska ha samma detaljnivå som övriga viktskivor men med H/FORM-branding och den nya logotypen.
- [In progress] Visa ingen påhittad personlig prestation.

## 6.6 Enhetssystem
- [In progress] Växla automatiskt mellan kg och lbs utifrån användarens inställningar i Hevy när dessa är tillgängliga.
- [In progress] Om inställningen inte exponeras genom integrationen ska en lokal enhetsinställning erbjudas.
- [In progress] Använd relevanta viktskivor för respektive enhetssystem.
- [In progress] Undvik onödiga avrundningsfel och dubbla konverteringar.

# 7. REALISTISK TRÄNINGSUTRUSTNING
- [In progress] Se över all utrustning som används i animationssystemet.
- [In progress] Skivstänger
- [In progress] Hantlar
- [In progress] Viktskivor
- [In progress] Bänkar
- [In progress] Pull-up bars
- [In progress] Parallettes
- [In progress] Dip bars
- [In progress] Gymnastikringar
- [In progress] Kablar
- [In progress] Kabelmaskiner
- [In progress] Viktmagasin
- [In progress] Träningsband
- [In progress] Lådor
- [In progress] Plattformar
- [In progress] Träningsmattor
- [In progress] Viktbälten
- [In progress] Utrustningen ska ha realistiska proportioner, material, kontaktytor och funktioner.
- [In progress] Implementera detaljer som exempelvis räfflade greppytor, metalliska material, vaddering, sömmar och korrekta fästpunkter där det är relevant.
- [In progress] Kablar ska följa trissor och handtag korrekt.
- [In progress] Viktmagasin ska röra sig i förhållande till användarens rörelse.
- [In progress] Träningsband ska ha trovärdig spänning och deformation.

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
- [In progress] Samtliga repetitioner ska loopa sömlöst.
- [In progress] Kontrollera att start- och slutpositioner överensstämmer och att hastighet samt rörelseriktning övergår naturligt mellan repetitionerna.
- [In progress] Ryckningar
- [In progress] Plötsliga benrörelser
- [In progress] Positionshopp
- [In progress] Oavsiktliga rotationer
- [In progress] Glidande kontaktpunkter
- [In progress] Onaturlig acceleration

## 8.3 Biomekanik
- [In progress] Säkerställ att modellen följer rimliga fysiologiska och fysikaliska principer.
- [In progress] Tyngdpunkt
- [In progress] Balans
- [In progress] Understödsyta
- [In progress] Ledvinklar
- [In progress] Rörelsebanor
- [In progress] Skulderbladens rörelse
- [In progress] Höftposition
- [In progress] Ryggradens position
- [In progress] Kontaktpunkter
- [In progress] Belastningens riktning
- [In progress] Excentriska och koncentriska rörelsefaser
- [In progress] Samtliga övningar ska vara trovärdiga även när animationerna granskas från sidan, bakifrån och ovanifrån.

## 8.4 Händer vid squats och liknande övningar
- [In progress] Alla övningar där modellen håller armarna framför kroppen behöver ses över.
- [In progress] Undvik den nuvarande positionen där händerna pekar framåt och snett in mot varandra.
- [In progress] Använd istället naturliga positioner såsom sammanförda händer eller andra biomekaniskt rimliga alternativ.

# 9. SPECIFIKA ÖVNINGSKORRIGERINGAR
- [In progress] Följande är en obligatorisk checklista. Kontrollera varje övning individuellt efter att de globala förbättringarna har genomförts.

## PULL-UPS OCH CHIN-UPS

### Pull-Up
- [In progress] Åtgärda kamerarörelsen i toppläget.

### Strict Muscle-Up
- [In progress] Gör kameran stationär.
- [In progress] Säkerställ en naturlig övergång över stången.

### Neutral Grip Pull-Up
- [In progress] Åtgärda kamerarörelsen.

### Assisted Pull-Up
- [In progress] Åtgärda kamerarörelsen.
- [In progress] Lägg till bläddringsbara varianter för bandplacering.
- [In progress] Band under båda fötterna.
- [In progress] Band bakom ryggen mellan handlederna där det är biomekaniskt lämpligt.
- [In progress] Undersök ytterligare etablerade varianter.
- [In progress] Säkerställ korrekt bandspänning och funktion.

### Weighted Pull-Up
- [In progress] Åtgärda kamerarörelsen.
- [In progress] Implementera personlig viktrepresentation.

### Chin-Up
- [In progress] Åtgärda kamerarörelsen.

### Weighted Chin-Up
- [In progress] Åtgärda kamerarörelsen.
- [In progress] Implementera personlig viktrepresentation.

### Australian Pull-Up
- [In progress] Åtgärda den oavsiktliga kroppsrörelsen i toppläget.

### Ring Row
- [In progress] Åtgärda kamerarörelser från samtliga kameravinklar.

### Feet Elevated Row
- [In progress] Förbättra utrustningens realism.
- [In progress] Kontrollera kontakten mellan fötterna och underlaget.

## PUSH-UPS

### Wide Push-Up
- [In progress] Ta bort den onaturliga benrörelsen efter den koncentriska fasen.
- [In progress] Behåll en stabil underkropp genom hela repetitionen.

### Incline Push-Up
- [In progress] Åtgärda samma problem med underkroppen.
- [In progress] Kontrollera övergången mellan sista och första bildrutan.

### Pseudo Planche Push-Up
- [In progress] Åtgärda benrörelsen.
- [In progress] Kontrollera handplacering och framåtlutning.

### Archer Push-Up
- [In progress] Åtgärda benrörelsen.
- [In progress] Säkerställ naturlig viktförskjutning.

### Handstand Push-Up
- [In progress] Åtgärda kamerarörelsen i toppläget.

### Decline Push-Up
- [In progress] Åtgärda kamerarörelsen.

## DIPS

### Parallel Bar Dip
- [In progress] Åtgärda kamerarörelsen i topp- och bottenläge.
- [In progress] Vänd händerna till korrekt grepp.
- [In progress] Fingrarna ska omsluta stängerna från utsidan och tummarna från insidan.

### Ring Dip
- [In progress] Åtgärda kamerarörelsen.
- [In progress] Korrigera greppet.
- [In progress] Säkerställ naturlig rotation i ringarna.

### Straight Bar Dip
- [In progress] Åtgärda kamerarörelsen.

### Weighted Dip
- [In progress] Åtgärda kamerarörelsen.
- [In progress] Korrigera greppet.
- [In progress] Implementera realistiskt viktbälte och dynamiska viktskivor.

### Bench Dip
- [In progress] Placera händerna korrekt på bänken.
- [In progress] Gör bänken mer realistisk.
- [In progress] Förbättra rörelsedjupet inom ett anatomiskt rimligt rörelseomfång.

### Chest Dip
- [In progress] Korrigera greppet.
- [In progress] Åtgärda kamerarörelsen.
- [In progress] Kontrollera överkroppens framåtlutning.

## SQUATS OCH BENÖVNINGAR

### Squat (Bodyweight)
- [In progress] Det finns två liknande kroppsviktsknäböj med olika namn.
- [In progress] Ta bort den överflödiga övningen "Bodyweight Squat".
- [In progress] Behåll den andra varianten och säkerställ att den använder MOTION 4.2.2.
- [In progress] Bevara kopplingar till träningshistorik.
- [In progress] Förbättra handpositionen.
- [In progress] Åtgärda lårmuskulaturens onaturliga genomlysning.
- [In progress] Förbättra hip flexors geometri utan att ta bort muskeln.

### Squat (Barbell)
- [In progress] Placera stången korrekt på övre ryggen över den muskulära stödytan.
- [In progress] Kontrollera grepp, armbågar och handleder.
- [In progress] Åtgärda kamerarörelsen.
- [In progress] Implementera personlig lastning av stången.

### Sumo Squat
- [In progress] Åtgärda kamerarörelsen.
- [In progress] Förbättra handpositionen.

### Pistol Squat
- [In progress] Åtgärda kamerarörelsen.

### Assisted Pistol Squat
- [In progress] Vänd det felaktiga greppet.
- [In progress] Skapa en statisk kontaktpunkt mellan handen och stödet.
- [In progress] Låt armen artikuleras naturligt genom rörelsen.
- [In progress] Handen ska inte glida runt stången som en säkerhetsögla.

### Forward Lunge
- [In progress] Gör rörelsen mjukare och mer naturlig.
- [In progress] Förbättra viktförskjutning och fotplacering.

### Reverse Lunge
- [In progress] Genomför motsvarande förbättringar som för Forward Lunge.

### Walking Lunge – NY ÖVNING
- [In progress] Skapa en sömlös animation där modellen alternerar mellan höger och vänster ben.
- [In progress] Skapa en trovärdig illusion av framåtrörelse.
- [In progress] Placera gärna en HYROX-inspirerad träningsmatta under modellen.
- [In progress] Applicera H/FORM-logotypen med jämna mellanrum.
- [In progress] Flytta mattan bakåt synkroniserat med stegen.
- [In progress] Undvik att fötterna glider i förhållande till mattan.

### Standing Hip Abduction
- [In progress] Placera händerna på midjan.
- [In progress] Artikulera fingrarna runt midjan.
- [In progress] Tummarna ska vara riktade framåt.
- [In progress] Undvik att händerna klipper genom kroppen.

### Standing Calf Raise
- [In progress] Artikulera fotleden tydligare.
- [In progress] Förbättra rörelsen genom hela rörelseomfånget.
- [In progress] Lägg till flera bläddringsbara varianter.
- [In progress] Inkludera en variant med förhöjd framfot där hälen kan sänkas under neutralposition.
- [In progress] Illustrera även delrörelsen från bottenläget till neutralposition.
- [In progress] Inkludera full rörelse upp på tå.

### Glute Bridge
- [In progress] Behåll den befintliga rörelsens övergripande kvalitet.
- [In progress] Säkerställ att övre ryggen och skuldrorna är i konstant kontakt med golvet.
- [In progress] Modellen ska inte lyfta kroppen med hjälp av armarna.

### Hip Thrust
- [In progress] Placera händerna naturligt mot midjan med tummarna uppåt där det passar varianten.
- [In progress] Säkerställ konstant kontakt mellan övre ryggen och stödet.
- [In progress] Förbättra lådans eller bänkens material och geometri.

### Wall Sit
- [In progress] Lägg till flera bläddringsbara armpositioner.
- [In progress] Inkludera en variant där händerna placeras längs väggen bredvid kroppen.

## BRÖST, AXLAR OCH ARMAR

### Bench Press (Barbell)
- [In progress] Skapa en mer realistisk skivstång.
- [In progress] Förbättra viktskivorna och bänken.
- [In progress] Implementera dynamisk lastning baserad på användarens PR eller senaste vikt.
- [In progress] Kontrollera stångens rörelsebana och handplacering.

### Reverse Fly (Dumbbell)
- [In progress] Flytta höften och kroppsmassan bakåt så att modellen är balanserad.
- [In progress] Korrigera hantelgreppet.
- [In progress] Bedöm underarmarnas muskelaktivering och placera dem i relevant kategori.

### Biceps Curl (Dumbbell)
- [In progress] Granska armarnas rotation genom hela repetitionen.
- [In progress] Behåll rotation endast om den är biomekaniskt korrekt.
- [In progress] Korrigera greppet för vanliga biceps curls.
- [In progress] Skapa en separat variant för Reverse Biceps Curl (Dumbbell).

### Biceps Curl (Cable)
- [In progress] Korrigera greppet.
- [In progress] Lägg till Reverse Biceps Curl (Cable) som separat variant.
- [In progress] Förbättra kabeln, handtaget och viktstationen.
- [In progress] Implementera realistiska material och ett fungerande viktmagasin.
- [In progress] Visa användarens senaste vikt eller PR.

### Lateral Raise (Dumbbell)
- [In progress] Korrigera hand- och hantelgreppet.
- [In progress] Kontrollera handledens och överarmens rotation.

## CORE OCH CALISTHENICS

### Seated Knee Tuck
- [In progress] Placera armarna naturligare.
- [In progress] Undvik uppåtvända handflator.
- [In progress] Åtgärda kamerarörelsen.

### Back Lever
- [In progress] Åtgärda den felaktiga kroppsgeometrin.
- [In progress] Kontrollera axlar, rygg och armar i den nya modellen.

### Full Planche
- [In progress] Undersök korrekt teknik genom externa referenser.
- [In progress] Flytta händerna närmare höftnivå där det krävs för balans.
- [In progress] Illustrera en variant med bakåtriktade fingrar.
- [In progress] Kontrollera tyngdpunkt och handledsvinklar.
- [In progress] Säkerställ att positionen är fysiskt trovärdig.

### L-Sit
- [In progress] Korrigera det felvända greppet.

### Hanging L-Sit
- [In progress] Åtgärda exponerad geometri vid armhålor och rygg.

### Hollow Body Hold
- [In progress] Gör armarna något rakare.
- [In progress] Kontrollera nacke, bäcken och ländrygg.

### Lying Leg Raise
- [In progress] Åtgärda kamerarörelsen.
- [In progress] Korrigera de felvända armbågarna.

### Reverse Crunch
- [In progress] Granska och förbättra hela animationen.
- [In progress] Korrigera de bakåtvända armbågarna.
- [In progress] Åtgärda kamerarörelsen i toppläget.
- [In progress] Kontrollera bäckenets rörelse och ryggradens artikulation.

### Side Plank
- [In progress] Granska hela modellens position.
- [In progress] Kontrollera axel, armbåge, höft, fötter och kroppslinje.

### Sit-Up
- [In progress] Korrigera armarnas och händernas position.
- [In progress] Skapa flera bläddringsbara varianter.
- [In progress] En variant med armarna korsade över bröstet.
- [In progress] En variant med händerna bakom huvudet.
- [In progress] Lägg till teknikråd för användare vars fötter lyfter från golvet.

### V-Up
- [In progress] Åtgärda kamerarörelsen.
- [In progress] Kontrollera synkroniseringen mellan över- och underkropp.

# 10. ENHETLIGA ÖVNINGSNAMN
- [In progress] Exercise Name (Equipment)
- [In progress] Bench Press (Barbell)
- [In progress] Bench Press (Dumbbell)
- [In progress] Biceps Curl (Dumbbell)
- [In progress] Biceps Curl (Cable)
- [In progress] Reverse Biceps Curl (Dumbbell)
- [In progress] Squat (Bodyweight)
- [In progress] Squat (Barbell)
- [In progress] Lateral Raise (Dumbbell)
- [In progress] Dip (Parallel Bars)
- [In progress] Dip (Weighted)
- [In progress] Pull-Up (Weighted)
- [In progress] Pull-Up (Assisted)
- [In progress] Använd konsekvent engelsk grammatik, stavning och kapitalisering.
- [In progress] Gruppera relaterade övningar och varianter på ett logiskt sätt.
- [In progress] Behåll befintliga interna ID:n, Hevy-kopplingar, historik och referenser.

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
- [Not started] Du får inte betrakta uppdateringen som färdig enbart för att koden kompilerar.
- [Not started] Genomför både teknisk och visuell kvalitetssäkring.

## För varje övning
- [Not started] Startposition
- [Not started] Bottenläge
- [Not started] Toppläge
- [Not started] Mellanpositioner
- [Not started] Övergång mellan repetitioner
- [Not started] Kamerastabilitet
- [Not started] Anatomisk korrekthet
- [Not started] Handplacering
- [Not started] Fotplacering
- [Not started] Utrustningens kontaktpunkter
- [Not started] Muskelaktivering
- [Not started] Geometrisk deformation
- [Not started] Eventuell clipping
- [Not started] Tyngdpunkt och balans
- [Not started] Framifrån
- [Not started] Bakifrån
- [Not started] Från sidan
- [Not started] 45 grader
- [Not started] Ovanifrån där det är relevant
- [Not started] Använd webbläsartester, screenshots och automatiserade tester där verktygen tillåter det.
- [Not started] Granska flera kompletta repetitionscykler.
- [Not started] Förändringar i kamerans position.
- [Not started] Skillnader mellan animationens start- och slutposition.
- [Not started] Orimliga ledvinklar.
- [Not started] Förändrad benlängd eller armlängd.
- [Not started] Felaktig viktberäkning.
- [Not started] Saknad muskeldata.
- [Not started] Trasiga övningsreferenser.

## Regressionstester
- [Not started] Hevy-integration
- [Not started] Inloggning
- [Not started] Träningshistorik
- [Not started] Navigering
- [Not started] Befintliga coachfunktioner
- [Not started] Muskelinteraktioner
- [Not started] Mobilanpassning
- [Not started] Laddningstider
- [Not started] JavaScript-fel
- [Not started] Minnesläckor
- [Not started] Åtgärda upptäckta problem innan du avslutar arbetet.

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
