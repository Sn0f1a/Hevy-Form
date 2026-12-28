# H/FORM 4.3.23 · Krav och kontroll

Not started = kvar. In progress = pågående eller delvis klart. Implemented = infört, återstår kontroll. Verified = kontrollerat inom dokumenterad omfattning. Blocked = konkret hinder. Se SESSION_RECOVERY.md för avgränsningar och bevis.

## Kontinuitet
- [Verified] Ordagrann prompt, detaljerad checklista, återupptagningsfil och separat gren.
- [Verified] Inventera senaste version, produktionsroute, rigg, UI, träningskoppling och återställningspunkt.
- [In progress] Uppdatera status vid delmål, committa lokalt och kontrollera före återupptagning.

## 1. ARBETSSÄTT OCH PRIORITERINGAR
- [Not started] Börja med att analysera hela det befintliga projektet, dess filstruktur, senaste version, animationssystem, 3D-modell, muskeluppdelning och Hevy-integration.
- [Not started] Utgå alltid från den senaste fungerande versionen i projektet.
- [Not started] Ny och förbättrad anatomisk 3D-modell.
- [Not started] Förbättrad riggning, geometri och biomekanik.
- [Not started] Korrigering av samtliga övningsanimationer.
- [Not started] Realistisk träningsutrustning.
- [Not started] Personlig viktrepresentation baserad på Hevy-data.
- [Not started] Förbättrad muskelvisualisering.
- [Not started] Visuell polish, branding och användarupplevelse.
- [Not started] Prestandaoptimering och kvalitetssäkring.
- [Not started] Arbeta självständigt och metodiskt. Dela gärna upp arbetet i interna utvecklingsfaser och använd parallella agenter där det är lämpligt.
- [Not started] Stanna inte efter att ha presenterat en plan. Genomför implementationen.

### Grundläggande krav
- [Not started] Bevara befintlig funktionalitet och integrationer.
- [Not started] Behåll projektets övergripande designspråk.
- [Not started] Gör inga onödiga omskrivningar av fungerande system.
- [Not started] Bygg återanvändbara komponenter och animationssystem.
- [Not started] Undvik individuella nödlösningar när grundproblemet kan lösas centralt.
- [Not started] Säkerställ kompatibilitet med mobil och desktop.
- [Not started] Använd riktiga data där dessa finns tillgängliga.
- [Not started] Undvik hårdkodad användardata och falska funktioner.
- [Not started] Faktagranska anatomiska och biomekaniska beslut mot trovärdiga externa källor.
- [Not started] Dokumentera större tekniska förändringar.
- [Not started] Spara en återställningsbar version av befintligt arbete.
- [Not started] Följ projektets befintliga versionssystem.
- [Not started] Kvalitet prioriteras framför snabbhet.

# 2. BRANDING
- [Not started] Ersätt den befintliga logotypen överallt med den nya logotypen som jag bifogar separat.
- [Not started] Appikon
- [Not started] Favicon
- [Not started] Loading screen
- [Not started] Splash screen
- [Not started] Navigation
- [Not started] Headers
- [Not started] Inloggningssidor
- [Not started] PWA-manifest
- [Not started] Övriga förekomster av den tidigare logotypen
- [Not started] Branding på träningsutrustning
- [Not started] Använd de bifogade originalfilerna och bevara deras proportioner och utseende.

# 3. TOTAL FÖRBÄTTRING AV 3D-MODELLEN
- [Not started] Detta är uppdateringens absolut viktigaste del.
- [Not started] Den befintliga kroppsmodellen behöver genomgå en omfattande förbättring av geometri, anatomi, proportioner, material, deformation och muskeluppdelning.
- [Not started] Modellen ska kännas modern, atletisk, väldefinierad och professionellt framtagen.

## 3.1 Anatomisk korrekthet
- [Not started] Se över samtliga muskler och deras anatomiska placering.
- [Not started] Triceps syns felaktigt på ryggen vid en geometrisk kapning.
- [Not started] Teres major och teres minor har felplacerade delar på armen.
- [Not started] Armbågarna ser ut som separata kulor.
- [Not started] Armhålorna får onaturlig geometri i vissa positioner.
- [Not started] Ryggen exponeras felaktigt vid vissa armrörelser.
- [Not started] Hip flexors bildar en skarp linje genom lårmuskulaturen.
- [Not started] Vissa muskler deformeras felaktigt vid rörelse.
- [Not started] Muskelgränser följer inte alltid kroppens anatomi.
- [Not started] Granska hela kroppen systematiskt, även områden som jag inte uttryckligen har nämnt.
- [Not started] Musklerna ska följa sina anatomiska ursprung, fästen och naturliga former så långt modellens detaljnivå tillåter.

## 3.2 Geometri och riggning
- [Not started] Bygg om modellens geometri och riggning där det behövs för att skapa sömlösa animationer.
- [Not started] Förbättrad mesh topology
- [Not started] Skeletal rigging
- [Not started] Weight painting
- [Not started] Inverse kinematics
- [Not started] Forward kinematics
- [Not started] Joint constraints
- [Not started] Corrective blend shapes
- [Not started] Pose-dependent deformation
- [Not started] Volume preservation
- [Not started] Collision detection
- [Not started] Kontaktpunkter för händer och fötter
- [Not started] Välj de tekniker som passar projektets befintliga arkitektur bäst.
- [Not started] Onaturlig stretching
- [Not started] Warping
- [Not started] Kollapsande geometri
- [Not started] Synliga skarvar
- [Not started] Kroppsdelar som klipper genom varandra
- [Not started] Kroppsdelar som klipper genom utrustning
- [Not started] Omöjliga ledvinklar
- [Not started] Plötsliga rotationer
- [Not started] Felvända armbågar och knän
- [Not started] Förlorad muskelvolym vid böjning
- [Not started] Glidande händer eller fötter
- [Not started] Anatomiskt orimliga positioner
- [Not started] Behåll ett naturligt rörelseomfång för samtliga leder.

## 3.3 Händer och fötter
- [Not started] Gör händerna och fötterna mer realistiska och detaljerade.
- [Not started] Händerna ska kunna anpassa sig efter olika typer av utrustning och grepp.
- [Not started] Pronated grip
- [Not started] Supinated grip
- [Not started] Neutral grip
- [Not started] Dumbbell grip
- [Not started] Barbell grip
- [Not started] Parallel bar grip
- [Not started] Ring grip
- [Not started] Flat palm support
- [Not started] Relaxed hands
- [Not started] Hands on hips
- [Not started] Clasped hands
- [Not started] Fingrarna ska omsluta utrustningen naturligt.
- [Not started] Tummarna ska placeras korrekt och handlederna ska följa armarnas rörelser utan onaturlig rotation.
- [Not started] Fötterna ska få en tydligare anatomisk form med fungerande fotleder, hälar, framfot och tår.

## 3.4 Nacke och huvud
- [Not started] Artikulera nacken så att huvudet kan röra sig naturligt och självständigt i förhållande till överkroppen.
- [Not started] Crunches
- [Not started] Reverse crunches
- [Not started] Knee tucks
- [Not started] Hollow body holds
- [Not started] Sit-ups
- [Not started] Planche
- [Not started] Pull-ups
- [Not started] Övriga övningar där nackpositionen påverkar tekniken
- [Not started] Undvik att huvudet ser fastlåst eller mekaniskt ut.

# 4. VISUELL MUSKELREPRESENTATION
- [Not started] Jag vill vidareutveckla modellens visuella identitet.
- [Not started] Testa ett koncept där kroppens yttre material är delvis genomskinligt och där musklernas former framträder genom subtila anatomiska konturer.
- [Not started] Translucent body material
- [Not started] Subtila outlines
- [Not started] Mjuk emission
- [Not started] Kontrollerad bloom
- [Not started] Fresnel-effekter
- [Not started] Ambient occlusion
- [Not started] Naturlig skuggning
- [Not started] Mjuka övergångar mellan muskelgrupper
- [Not started] Djupkänsla mellan kroppsyta och muskler
- [Not started] Musklerna ska upplevas som integrerade inuti kroppen.
- [Not started] Behåll möjligheten att markera och interagera med individuella muskler.
- [Not started] Aktiverade muskler ska kunna lysa upp mjukt och tydligt utan att övrig anatomi blir svår att urskilja.
- [Not started] Läsbarhet
- [Not started] Anatomisk tydlighet
- [Not started] Premiumkänsla
- [Not started] Prestanda
- [Not started] Visuell identitet
- [Not started] Undvik överdriven neon, plastiga material och visuellt brus.
- [Not started] Åtgärda även problemet där lårmuskler lyser igenom modellens svarta träningskläder på ett onaturligt sätt.
- [Not started] En framtida möjlighet är att låta aktiverade muskler kasta ett subtilt ljus över närliggande anatomiska konturer. Implementera detta om kostnaden för prestandan är rimlig.

# 5. MUSKELAKTIVERING – TRE NIVÅER
- [Not started] Utöka det befintliga systemet för Primary och Secondary Muscles med en tredje kategori.

## Primary Muscles – Röd
- [Not started] De huvudsakliga musklerna som ansvarar för rörelsen eller belastningen.

## Secondary Muscles – Gul
- [Not started] Muskler som bidrar betydligt till rörelsen och assisterar de primära musklerna.

## Involved Muscles – Tredje färg
- [Not started] Övriga relevanta muskler som bidrar till stabilisering, kroppskontroll, grepp eller rörelse.
- [Not started] Välj en tredje färg som passar H/FORM:s designspråk och som tydligt går att skilja från rött och gult.

### Funktionella krav
- [Not started] Färga musklerna på modellen efter deras respektive kategori.
- [Not started] Färga även de klickbara muskelknapparna med motsvarande färg.
- [Not started] Lägg till en liten och tydlig färgförklaring.
- [Not started] Förklara kortfattat vad varje kategori innebär.
- [Not started] Behåll möjligheten att interagera med individuella muskler.
- [Not started] Använd även text eller andra markörer för tillgänglighet.
- [Not started] Abs – Primary
- [Not started] Obliques – Secondary
- [Not started] Övriga relevanta stabiliserande muskler – Involved

### Vetenskaplig faktagranskning
- [Not started] Undersök varje enskild övning på nätet och fastställ vilka muskler som faktiskt används.
- [Not started] Biomekanik
- [Not started] Anatomi
- [Not started] Träningsfysiologi
- [Not started] Vetenskapliga publikationer
- [Not started] Etablerade träningsorganisationer
- [Not started] Relevanta EMG-studier
- [Not started] Faktagranska resultaten.
- [Not started] Ta hänsyn till att olika grepp, vinklar, utrustning och övningsvarianter kan förändra muskelaktiveringen.
- [Not started] Undvik att klassificera muskler utifrån gissningar eller att presentera påhittade aktiveringsprocent.
- [Not started] Dokumentera relevanta källor i projektet.

# 6. PERSONLIG VIKTREPRESENTATION MED HEVY
- [Not started] Detta ska bli en av H/FORM:s mest genomarbetade funktioner.
- [Not started] Träningsutrustningen som visas i övningsanimationerna ska dynamiskt representera användarens verkliga träningshistorik från Hevy.

## 6.1 Viktlägen
- [Not started] Personal Record / PR
- [Not started] Last Lifted / Senast lyfta vikt
- [Not started] Använd som standard användarens tyngsta faktiskt loggade vikt för respektive övning.
- [Not started] Använd inte en beräknad 1RM som om den vore en faktiskt genomförd prestation.
- [Not started] Respektera skillnader mellan övningsvarianter och utrustning.

## 6.2 Dynamisk lastning av skivstänger
- [Not started] 2.5 kg
- [Not started] 5 kg
- [Not started] 10 kg
- [Not started] 15 kg
- [Not started] 20 kg
- [Not started] 25 kg
- [Not started] Dimensioner
- [Not started] Tjocklekar
- [Not started] Material
- [Not started] Konturer
- [Not started] Viktmarkeringar
- [Not started] Centrumhål
- [Not started] Metallringar
- [Not started] Ytdetaljer
- [Not started] Implementera en algoritm som automatiskt beräknar vilka viktskivor som ska placeras på stången.
- [Not started] Ta hänsyn till stångens egenvikt.
- [Not started] Fördela vikterna symmetriskt.
- [Not started] Placera större vikter längst in.
- [Not started] Använda rimliga kombinationer av viktskivor.
- [Not started] Undvika överlappande geometri.
- [Not started] Hantera stångens tillgängliga lastutrymme.
- [Not started] 20 kg stång + 2 × (20 kg + 20 kg)
- [Not started] 20 kg stång + 2 × (25 kg + 25 kg)
- [Not started] 20 kg stång + 2 × (25 kg + 25 kg + 5 kg + 2.5 kg)
- [Not started] Om den loggade vikten kräver mindre viktskivor, exempelvis 1.25 kg, ska systemet kunna hantera detta.
- [Not started] Visa aldrig en felaktig vikt som exakt överensstämmande med användarens prestation.

## 6.3 Övrig utrustning
- [Not started] Dumbbells
- [Not started] Weighted dips
- [Not started] Weighted pull-ups
- [Not started] Weighted chin-ups
- [Not started] Cable machines
- [Not started] Weight stacks
- [Not started] Smith machines
- [Not started] Övriga viktbelastade övningar
- [Not started] Ta hänsyn till hur Hevy registrerar vikten för respektive övning.
- [Not started] Vid viktade kroppsviktsövningar ska den externa belastningen representeras korrekt.
- [Not started] Vid hantelövningar ska vikten per hantel hanteras korrekt.

## 6.4 PR-medalj och träningshistorik
- [Not started] Placera en liten medaljindikator i ett hörn av övningspreviewen när ett personbästa visas.
- [Not started] Använd Hevys medaljsymbol om den finns tillgänglig genom projektets tillåtna resurser.
- [Not started] Vikt
- [Not started] Repetitioner
- [Not started] Datum
- [Not started] Träningspass
- [Not started] Övningsnamn
- [Not started] Länka till det aktuella Hevy-passet där det är möjligt.

## 6.5 Användare utan träningshistorik
- [Not started] Om användaren aldrig har genomfört övningen ska en generisk, väldesignad vikt visas.
- [Not started] Den ska ha samma detaljnivå som övriga viktskivor men med H/FORM-branding och den nya logotypen.
- [Not started] Visa ingen påhittad personlig prestation.

## 6.6 Enhetssystem
- [Not started] Växla automatiskt mellan kg och lbs utifrån användarens inställningar i Hevy när dessa är tillgängliga.
- [Not started] Om inställningen inte exponeras genom integrationen ska en lokal enhetsinställning erbjudas.
- [Not started] Använd relevanta viktskivor för respektive enhetssystem.
- [Not started] Undvik onödiga avrundningsfel och dubbla konverteringar.

# 7. REALISTISK TRÄNINGSUTRUSTNING
- [Not started] Se över all utrustning som används i animationssystemet.
- [Not started] Skivstänger
- [Not started] Hantlar
- [Not started] Viktskivor
- [Not started] Bänkar
- [Not started] Pull-up bars
- [Not started] Parallettes
- [Not started] Dip bars
- [Not started] Gymnastikringar
- [Not started] Kablar
- [Not started] Kabelmaskiner
- [Not started] Viktmagasin
- [Not started] Träningsband
- [Not started] Lådor
- [Not started] Plattformar
- [Not started] Träningsmattor
- [Not started] Viktbälten
- [Not started] Utrustningen ska ha realistiska proportioner, material, kontaktytor och funktioner.
- [Not started] Implementera detaljer som exempelvis räfflade greppytor, metalliska material, vaddering, sömmar och korrekta fästpunkter där det är relevant.
- [Not started] Kablar ska följa trissor och handtag korrekt.
- [Not started] Viktmagasin ska röra sig i förhållande till användarens rörelse.
- [Not started] Träningsband ska ha trovärdig spänning och deformation.

# 8. GLOBALA ANIMATIONSKORRIGERINGAR

## 8.1 Kamera
- [Not started] Kameran ska som standard vara stationär under hela repetitionen.
- [Not started] Detta gäller alla övningar och samtliga kameravinklar.
- [Not started] Följa huvudets rörelse.
- [Not started] Flyttas i toppläget.
- [Not started] Flyttas i bottenläget.
- [Not started] Zooma automatiskt under repetitionen.
- [Not started] Ändra sitt rotationscentrum medan modellen rör sig.
- [Not started] Beräkna istället lämplig kamerainramning utifrån hela övningens rörelseomfång innan animationen startar.
- [Not started] Behåll manuell rotation och zoom.

## 8.2 Sömlösa animationer
- [Not started] Samtliga repetitioner ska loopa sömlöst.
- [Not started] Kontrollera att start- och slutpositioner överensstämmer och att hastighet samt rörelseriktning övergår naturligt mellan repetitionerna.
- [Not started] Ryckningar
- [Not started] Plötsliga benrörelser
- [Not started] Positionshopp
- [Not started] Oavsiktliga rotationer
- [Not started] Glidande kontaktpunkter
- [Not started] Onaturlig acceleration

## 8.3 Biomekanik
- [Not started] Säkerställ att modellen följer rimliga fysiologiska och fysikaliska principer.
- [Not started] Tyngdpunkt
- [Not started] Balans
- [Not started] Understödsyta
- [Not started] Ledvinklar
- [Not started] Rörelsebanor
- [Not started] Skulderbladens rörelse
- [Not started] Höftposition
- [Not started] Ryggradens position
- [Not started] Kontaktpunkter
- [Not started] Belastningens riktning
- [Not started] Excentriska och koncentriska rörelsefaser
- [Not started] Samtliga övningar ska vara trovärdiga även när animationerna granskas från sidan, bakifrån och ovanifrån.

## 8.4 Händer vid squats och liknande övningar
- [Not started] Alla övningar där modellen håller armarna framför kroppen behöver ses över.
- [Not started] Undvik den nuvarande positionen där händerna pekar framåt och snett in mot varandra.
- [Not started] Använd istället naturliga positioner såsom sammanförda händer eller andra biomekaniskt rimliga alternativ.

# 9. SPECIFIKA ÖVNINGSKORRIGERINGAR
- [Not started] Följande är en obligatorisk checklista. Kontrollera varje övning individuellt efter att de globala förbättringarna har genomförts.

## PULL-UPS OCH CHIN-UPS

### Pull-Up
- [Not started] Åtgärda kamerarörelsen i toppläget.

### Strict Muscle-Up
- [Not started] Gör kameran stationär.
- [Not started] Säkerställ en naturlig övergång över stången.

### Neutral Grip Pull-Up
- [Not started] Åtgärda kamerarörelsen.

### Assisted Pull-Up
- [Not started] Åtgärda kamerarörelsen.
- [Not started] Lägg till bläddringsbara varianter för bandplacering.
- [Not started] Band under båda fötterna.
- [Not started] Band bakom ryggen mellan handlederna där det är biomekaniskt lämpligt.
- [Not started] Undersök ytterligare etablerade varianter.
- [Not started] Säkerställ korrekt bandspänning och funktion.

### Weighted Pull-Up
- [Not started] Åtgärda kamerarörelsen.
- [Not started] Implementera personlig viktrepresentation.

### Chin-Up
- [Not started] Åtgärda kamerarörelsen.

### Weighted Chin-Up
- [Not started] Åtgärda kamerarörelsen.
- [Not started] Implementera personlig viktrepresentation.

### Australian Pull-Up
- [Not started] Åtgärda den oavsiktliga kroppsrörelsen i toppläget.

### Ring Row
- [Not started] Åtgärda kamerarörelser från samtliga kameravinklar.

### Feet Elevated Row
- [Not started] Förbättra utrustningens realism.
- [Not started] Kontrollera kontakten mellan fötterna och underlaget.

## PUSH-UPS

### Wide Push-Up
- [Not started] Ta bort den onaturliga benrörelsen efter den koncentriska fasen.
- [Not started] Behåll en stabil underkropp genom hela repetitionen.

### Incline Push-Up
- [Not started] Åtgärda samma problem med underkroppen.
- [Not started] Kontrollera övergången mellan sista och första bildrutan.

### Pseudo Planche Push-Up
- [Not started] Åtgärda benrörelsen.
- [Not started] Kontrollera handplacering och framåtlutning.

### Archer Push-Up
- [Not started] Åtgärda benrörelsen.
- [Not started] Säkerställ naturlig viktförskjutning.

### Handstand Push-Up
- [Not started] Åtgärda kamerarörelsen i toppläget.

### Decline Push-Up
- [Not started] Åtgärda kamerarörelsen.

## DIPS

### Parallel Bar Dip
- [Not started] Åtgärda kamerarörelsen i topp- och bottenläge.
- [Not started] Vänd händerna till korrekt grepp.
- [Not started] Fingrarna ska omsluta stängerna från utsidan och tummarna från insidan.

### Ring Dip
- [Not started] Åtgärda kamerarörelsen.
- [Not started] Korrigera greppet.
- [Not started] Säkerställ naturlig rotation i ringarna.

### Straight Bar Dip
- [Not started] Åtgärda kamerarörelsen.

### Weighted Dip
- [Not started] Åtgärda kamerarörelsen.
- [Not started] Korrigera greppet.
- [Not started] Implementera realistiskt viktbälte och dynamiska viktskivor.

### Bench Dip
- [Not started] Placera händerna korrekt på bänken.
- [Not started] Gör bänken mer realistisk.
- [Not started] Förbättra rörelsedjupet inom ett anatomiskt rimligt rörelseomfång.

### Chest Dip
- [Not started] Korrigera greppet.
- [Not started] Åtgärda kamerarörelsen.
- [Not started] Kontrollera överkroppens framåtlutning.

## SQUATS OCH BENÖVNINGAR

### Squat (Bodyweight)
- [Not started] Det finns två liknande kroppsviktsknäböj med olika namn.
- [Not started] Ta bort den överflödiga övningen "Bodyweight Squat".
- [Not started] Behåll den andra varianten och säkerställ att den använder MOTION 4.2.2.
- [Not started] Bevara kopplingar till träningshistorik.
- [Not started] Förbättra handpositionen.
- [Not started] Åtgärda lårmuskulaturens onaturliga genomlysning.
- [Not started] Förbättra hip flexors geometri utan att ta bort muskeln.

### Squat (Barbell)
- [Not started] Placera stången korrekt på övre ryggen över den muskulära stödytan.
- [Not started] Kontrollera grepp, armbågar och handleder.
- [Not started] Åtgärda kamerarörelsen.
- [Not started] Implementera personlig lastning av stången.

### Sumo Squat
- [Not started] Åtgärda kamerarörelsen.
- [Not started] Förbättra handpositionen.

### Pistol Squat
- [Not started] Åtgärda kamerarörelsen.

### Assisted Pistol Squat
- [Not started] Vänd det felaktiga greppet.
- [Not started] Skapa en statisk kontaktpunkt mellan handen och stödet.
- [Not started] Låt armen artikuleras naturligt genom rörelsen.
- [Not started] Handen ska inte glida runt stången som en säkerhetsögla.

### Forward Lunge
- [Not started] Gör rörelsen mjukare och mer naturlig.
- [Not started] Förbättra viktförskjutning och fotplacering.

### Reverse Lunge
- [Not started] Genomför motsvarande förbättringar som för Forward Lunge.

### Walking Lunge – NY ÖVNING
- [Not started] Skapa en sömlös animation där modellen alternerar mellan höger och vänster ben.
- [Not started] Skapa en trovärdig illusion av framåtrörelse.
- [Not started] Placera gärna en HYROX-inspirerad träningsmatta under modellen.
- [Not started] Applicera H/FORM-logotypen med jämna mellanrum.
- [Not started] Flytta mattan bakåt synkroniserat med stegen.
- [Not started] Undvik att fötterna glider i förhållande till mattan.

### Standing Hip Abduction
- [Not started] Placera händerna på midjan.
- [Not started] Artikulera fingrarna runt midjan.
- [Not started] Tummarna ska vara riktade framåt.
- [Not started] Undvik att händerna klipper genom kroppen.

### Standing Calf Raise
- [Not started] Artikulera fotleden tydligare.
- [Not started] Förbättra rörelsen genom hela rörelseomfånget.
- [Not started] Lägg till flera bläddringsbara varianter.
- [Not started] Inkludera en variant med förhöjd framfot där hälen kan sänkas under neutralposition.
- [Not started] Illustrera även delrörelsen från bottenläget till neutralposition.
- [Not started] Inkludera full rörelse upp på tå.

### Glute Bridge
- [Not started] Behåll den befintliga rörelsens övergripande kvalitet.
- [Not started] Säkerställ att övre ryggen och skuldrorna är i konstant kontakt med golvet.
- [Not started] Modellen ska inte lyfta kroppen med hjälp av armarna.

### Hip Thrust
- [Not started] Placera händerna naturligt mot midjan med tummarna uppåt där det passar varianten.
- [Not started] Säkerställ konstant kontakt mellan övre ryggen och stödet.
- [Not started] Förbättra lådans eller bänkens material och geometri.

### Wall Sit
- [Not started] Lägg till flera bläddringsbara armpositioner.
- [Not started] Inkludera en variant där händerna placeras längs väggen bredvid kroppen.

## BRÖST, AXLAR OCH ARMAR

### Bench Press (Barbell)
- [Not started] Skapa en mer realistisk skivstång.
- [Not started] Förbättra viktskivorna och bänken.
- [Not started] Implementera dynamisk lastning baserad på användarens PR eller senaste vikt.
- [Not started] Kontrollera stångens rörelsebana och handplacering.

### Reverse Fly (Dumbbell)
- [Not started] Flytta höften och kroppsmassan bakåt så att modellen är balanserad.
- [Not started] Korrigera hantelgreppet.
- [Not started] Bedöm underarmarnas muskelaktivering och placera dem i relevant kategori.

### Biceps Curl (Dumbbell)
- [Not started] Granska armarnas rotation genom hela repetitionen.
- [Not started] Behåll rotation endast om den är biomekaniskt korrekt.
- [Not started] Korrigera greppet för vanliga biceps curls.
- [Not started] Skapa en separat variant för Reverse Biceps Curl (Dumbbell).

### Biceps Curl (Cable)
- [Not started] Korrigera greppet.
- [Not started] Lägg till Reverse Biceps Curl (Cable) som separat variant.
- [Not started] Förbättra kabeln, handtaget och viktstationen.
- [Not started] Implementera realistiska material och ett fungerande viktmagasin.
- [Not started] Visa användarens senaste vikt eller PR.

### Lateral Raise (Dumbbell)
- [Not started] Korrigera hand- och hantelgreppet.
- [Not started] Kontrollera handledens och överarmens rotation.

## CORE OCH CALISTHENICS

### Seated Knee Tuck
- [Not started] Placera armarna naturligare.
- [Not started] Undvik uppåtvända handflator.
- [Not started] Åtgärda kamerarörelsen.

### Back Lever
- [Not started] Åtgärda den felaktiga kroppsgeometrin.
- [Not started] Kontrollera axlar, rygg och armar i den nya modellen.

### Full Planche
- [Not started] Undersök korrekt teknik genom externa referenser.
- [Not started] Flytta händerna närmare höftnivå där det krävs för balans.
- [Not started] Illustrera en variant med bakåtriktade fingrar.
- [Not started] Kontrollera tyngdpunkt och handledsvinklar.
- [Not started] Säkerställ att positionen är fysiskt trovärdig.

### L-Sit
- [Not started] Korrigera det felvända greppet.

### Hanging L-Sit
- [Not started] Åtgärda exponerad geometri vid armhålor och rygg.

### Hollow Body Hold
- [Not started] Gör armarna något rakare.
- [Not started] Kontrollera nacke, bäcken och ländrygg.

### Lying Leg Raise
- [Not started] Åtgärda kamerarörelsen.
- [Not started] Korrigera de felvända armbågarna.

### Reverse Crunch
- [Not started] Granska och förbättra hela animationen.
- [Not started] Korrigera de bakåtvända armbågarna.
- [Not started] Åtgärda kamerarörelsen i toppläget.
- [Not started] Kontrollera bäckenets rörelse och ryggradens artikulation.

### Side Plank
- [Not started] Granska hela modellens position.
- [Not started] Kontrollera axel, armbåge, höft, fötter och kroppslinje.

### Sit-Up
- [Not started] Korrigera armarnas och händernas position.
- [Not started] Skapa flera bläddringsbara varianter.
- [Not started] En variant med armarna korsade över bröstet.
- [Not started] En variant med händerna bakom huvudet.
- [Not started] Lägg till teknikråd för användare vars fötter lyfter från golvet.

### V-Up
- [Not started] Åtgärda kamerarörelsen.
- [Not started] Kontrollera synkroniseringen mellan över- och underkropp.

# 10. ENHETLIGA ÖVNINGSNAMN
- [Not started] Exercise Name (Equipment)
- [Not started] Bench Press (Barbell)
- [Not started] Bench Press (Dumbbell)
- [Not started] Biceps Curl (Dumbbell)
- [Not started] Biceps Curl (Cable)
- [Not started] Reverse Biceps Curl (Dumbbell)
- [Not started] Squat (Bodyweight)
- [Not started] Squat (Barbell)
- [Not started] Lateral Raise (Dumbbell)
- [Not started] Dip (Parallel Bars)
- [Not started] Dip (Weighted)
- [Not started] Pull-Up (Weighted)
- [Not started] Pull-Up (Assisted)
- [Not started] Använd konsekvent engelsk grammatik, stavning och kapitalisering.
- [Not started] Gruppera relaterade övningar och varianter på ett logiskt sätt.
- [Not started] Behåll befintliga interna ID:n, Hevy-kopplingar, historik och referenser.

# 11. FRAMTIDA UPPDATERING – MOTION 4.3
- [Not started] Följande funktioner ska dokumenteras i projektets roadmap, men ska ännu inte prioriteras för implementation.
- [Not started] Skapa gärna en ROADMAP.md eller uppdatera befintlig motsvarighet.

## Intelligent Rep Counter
- [Not started] Automatisk repetitionsräkning via kameran.
- [Not started] Övningsspecifik rörelseanalys.
- [Not started] Identifiering av excentriska och koncentriska faser.
- [Not started] Rörelseomfång.
- [Not started] Rörelsekvalitet.
- [Not started] Hantering av ofullständiga repetitioner.

## Intelligent Hold Timer
- [Not started] Starta ett set.
- [Not started] Filma utförandet.
- [Not started] Identifiera när korrekt position uppnås.
- [Not started] Mäta faktisk tid i position.
- [Not started] Identifiera när positionen tappas.
- [Not started] Avsluta och sammanfatta setet.

## Equipment-Aware Motion Analysis
- [Not started] Skivstänger
- [Not started] Hantlar
- [Not started] Pull-up bars
- [Not started] Dip bars
- [Not started] Gymnastikringar
- [Not started] Bänkar
- [Not started] Övrig relevant utrustning
- [Not started] Systemet ska förstå kroppens position i förhållande till utrustningen och kunna analysera relevanta vinklar.
- [Not started] Använd toleransintervall och graderad feedback istället för en överdrivet strikt bedömning.
- [Not started] Ta hänsyn till individuella anatomiska skillnader.

## Incorrect Form Demonstrations
- [Not started] Correct Form
- [Not started] Common Mistakes
- [Not started] Detta ska främst finnas för övningar där tekniska misstag är vanliga.
- [Not started] Användaren ska kunna se en tydlig jämförelse mellan korrekt och felaktigt utförande.
- [Not started] VÄNTA med implementationen av dessa funktioner.
- [Not started] Nuvarande prioritet är 3D-modellen, animationerna, anatomisk korrekthet och personlig viktrepresentation.

# 12. PRESTANDA OCH OPTIMERING
- [Not started] Den förbättrade modellen ska fungera effektivt även på mobiltelefoner.
- [Not started] Geometry reuse
- [Not started] Instancing
- [Not started] Material reuse
- [Not started] Texture optimization
- [Not started] Level of detail
- [Not started] Lazy loading
- [Not started] Animation caching
- [Not started] Shader optimization
- [Not started] Frustum culling
- [Not started] Korrekt hantering av GPU-resurser
- [Not started] Adaptiv grafikkvalitet
- [Not started] Eftersträva stabila 60 FPS på moderna enheter och en användbar upplevelse på svagare hårdvara.
- [Not started] Undvik att ladda samtliga högupplösta modeller och animationer samtidigt.
- [Not started] Mät prestandan där det är möjligt.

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
