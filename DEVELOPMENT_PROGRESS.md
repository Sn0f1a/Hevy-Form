# H/FORM 4.3.23 · Krav och kontroll

Not started = kvar. In progress = pågående eller delvis klart. Implemented = infört, återstår kontroll. Verified = kontrollerat inom dokumenterad omfattning. Blocked = konkret hinder. Se SESSION_RECOVERY.md för avgränsningar och bevis.


### Så läses resultatet

Gränser för verifiering och mätningar finns i [leveransrapporten](docs/V4.3.23.md). Checklistan återger kravtexten, även när texten beskriver ett fel som ska åtgärdas. Verified avser utförd kontroll inom angiven omfattning. Implemented avser tillgänglig funktion med kvarvarande kvalitativ eller praktisk bedömning.

- Avsnitt 3 och 4 beskriver även möjliga tekniker. Befintliga hudvikter, programmerad ledblandning, lokal skuggning och kantljus valdes. Ingen separat uppsättning handmålade vikter eller korrigerande morphmål, fristående bloom eller skärmbaserad ambient occlusion har lagts till. Punktvis ljus längs konturer är en lokal approximation. Ingen ny fristående Crunch ingår. Nackkontrollen gäller befintliga bålövningar.
- I avsnitt 5 gäller verifieringen källgranskning och överensstämmelse mellan [muskelmatrisen](docs/MUSCLE_ROLES.md) och modellen. Klassificeringen kombinerar forskning och närliggande teknikguider. Den mäter inga individuella aktiveringsgrader.
- I avsnitt 6 har API-format, övningskatalog, simulering och gränssnitt kontrollerats. Privat Hevy-session saknas i appens testmiljö. En egen medalj används i överkanten av förhandsvyn. Ingen tillåten separat Hevy-medalj fanns bland tillgångarna.
- I avsnitt 9 är bandet mellan handlederna blockerat som avlastning utan yttre lyftkraft. Båda förankrade varianterna finns. Övriga rörelsemarkeringar bygger på bildserier och stickprov i koden. Angränsande ytor, alla mellanlägen och alla kroppstyper täcks inte.
- Avsnitt 11 är **verifierad dokumentation** för framtida MOTION 4.3. Funktionerna är avsiktligt uppskjutna.
- I avsnitt 12 och 13 används adaptiv upplösning för att hålla nere arbetet under rörelse. Inga nya förenklade kroppsnät. Three.js sköter vanlig synlighetskontroll för utrustning. Kroppens dynamiska ytor har kvar avstängd gallring för att undvika att de försvinner. Kvar att mäta på fysisk mobil är bildfrekvens, långtidsminne och kamera med verklig rörelse.

## Kontinuitet
- [Verified] Ordagrann prompt, detaljerad checklista, återupptagningsfil och separat gren.
- [Verified] Inventera senaste version, produktionsroute, rigg, UI, träningskoppling och återställningspunkt.
- [Verified] Uppdatera status vid delmål, committa lokalt och kontrollera före återupptagning.

## 1. ARBETSSÄTT OCH PRIORITERINGAR
- [Verified] Börja med att analysera hela det befintliga projektet, dess filstruktur, senaste version, animationssystem, 3D-modell, muskeluppdelning och Hevy-integration.
- [Verified] Utgå alltid från den senaste fungerande versionen i projektet.
- [Implemented] Ny och förbättrad anatomisk 3D-modell.
- [Implemented] Förbättrad riggning, geometri och biomekanik.
- [Implemented] Korrigering av samtliga övningsanimationer.
- [Implemented] Realistisk träningsutrustning.
- [Implemented] Personlig viktrepresentation baserad på Hevy-data.
- [Implemented] Förbättrad muskelvisualisering.
- [Implemented] Visuell polish, branding och användarupplevelse.
- [Implemented] Prestandaoptimering och kvalitetssäkring.
- [Implemented] Arbeta självständigt och metodiskt. Dela gärna upp arbetet i interna utvecklingsfaser och använd parallella agenter där det är lämpligt.
- [Implemented] Stanna inte efter att ha presenterat en plan. Genomför implementationen.

### Grundläggande krav
- [Implemented] Bevara befintlig funktionalitet och integrationer.
- [Implemented] Behåll projektets övergripande designspråk.
- [Implemented] Gör inga onödiga omskrivningar av fungerande system.
- [Implemented] Bygg återanvändbara komponenter och animationssystem.
- [Implemented] Undvik individuella nödlösningar när grundproblemet kan lösas centralt.
- [In progress] Säkerställ kompatibilitet med mobil och desktop.
- [Implemented] Använd riktiga data där dessa finns tillgängliga.
- [Implemented] Undvik hårdkodad användardata och falska funktioner.
- [Verified] Faktagranska anatomiska och biomekaniska beslut mot trovärdiga externa källor.
- [Implemented] Dokumentera större tekniska förändringar.
- [Verified] Spara en återställningsbar version av befintligt arbete.
- [Verified] Följ projektets befintliga versionssystem.
- [Implemented] Kvalitet prioriteras framför snabbhet.

# 2. BRANDING
- [Verified] Ersätt den befintliga logotypen överallt med den nya logotypen som jag bifogar separat.
- [Verified] Appikon
- [Verified] Favicon
- [Verified] Loading screen
- [Verified] Splash screen
- [Verified] Navigation
- [Verified] Headers
- [In progress] Inloggningssidor
- [Verified] PWA-manifest
- [Verified] Övriga förekomster av den tidigare logotypen
- [Verified] Branding på träningsutrustning
- [Implemented] Använd de bifogade originalfilerna och bevara deras proportioner och utseende.

# 3. TOTAL FÖRBÄTTRING AV 3D-MODELLEN
- [Implemented] Detta är uppdateringens absolut viktigaste del.
- [Implemented] Den befintliga kroppsmodellen behöver genomgå en omfattande förbättring av geometri, anatomi, proportioner, material, deformation och muskeluppdelning.
- [Implemented] Modellen ska kännas modern, atletisk, väldefinierad och professionellt framtagen.

## 3.1 Anatomisk korrekthet
- [Implemented] Se över samtliga muskler och deras anatomiska placering.
- [Implemented] Triceps syns felaktigt på ryggen vid en geometrisk kapning.
- [Implemented] Teres major och teres minor har felplacerade delar på armen.
- [Verified] Armbågarna ser ut som separata kulor.
- [Implemented] Armhålorna får onaturlig geometri i vissa positioner.
- [Implemented] Ryggen exponeras felaktigt vid vissa armrörelser.
- [Verified] Hip flexors bildar en skarp linje genom lårmuskulaturen.
- [Implemented] Vissa muskler deformeras felaktigt vid rörelse.
- [Implemented] Muskelgränser följer inte alltid kroppens anatomi.
- [Verified] Granska hela kroppen systematiskt, även områden som jag inte uttryckligen har nämnt.
- [Implemented] Musklerna ska följa sina anatomiska ursprung, fästen och naturliga former så långt modellens detaljnivå tillåter.

## 3.2 Geometri och riggning
- [Verified] Bygg om modellens geometri och riggning där det behövs för att skapa sömlösa animationer.
- [Verified] Förbättrad mesh topology
- [Verified] Skeletal rigging
- [In progress] Weight painting
- [Verified] Inverse kinematics
- [Verified] Forward kinematics
- [Verified] Joint constraints
- [In progress] Corrective blend shapes
- [Verified] Pose-dependent deformation
- [Verified] Volume preservation
- [Verified] Collision detection
- [Verified] Kontaktpunkter för händer och fötter
- [Verified] Välj de tekniker som passar projektets befintliga arkitektur bäst.
- [Verified] Onaturlig stretching
- [Verified] Warping
- [Verified] Kollapsande geometri
- [Verified] Synliga skarvar
- [Verified] Kroppsdelar som klipper genom varandra
- [Verified] Kroppsdelar som klipper genom utrustning
- [Verified] Omöjliga ledvinklar
- [Verified] Plötsliga rotationer
- [Verified] Felvända armbågar och knän
- [Implemented] Förlorad muskelvolym vid böjning
- [Verified] Glidande händer eller fötter
- [Verified] Anatomiskt orimliga positioner
- [Verified] Behåll ett naturligt rörelseomfång för samtliga leder.

## 3.3 Händer och fötter
- [Verified] Gör händerna och fötterna mer realistiska och detaljerade.
- [Implemented] Händerna ska kunna anpassa sig efter olika typer av utrustning och grepp.
- [Verified] Pronated grip
- [Verified] Supinated grip
- [Verified] Neutral grip
- [Verified] Dumbbell grip
- [Verified] Barbell grip
- [Verified] Parallel bar grip
- [Verified] Ring grip
- [Verified] Flat palm support
- [Verified] Relaxed hands
- [Verified] Hands on hips
- [Verified] Clasped hands
- [Implemented] Fingrarna ska omsluta utrustningen naturligt.
- [Implemented] Tummarna ska placeras korrekt och handlederna ska följa armarnas rörelser utan onaturlig rotation.
- [In progress] Fötterna ska få en tydligare anatomisk form med fungerande fotleder, hälar, framfot och tår.

## 3.4 Nacke och huvud
- [Implemented] Artikulera nacken så att huvudet kan röra sig naturligt och självständigt i förhållande till överkroppen.
- [In progress] Crunches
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
- [Verified] Translucent body material
- [Implemented] Subtila outlines
- [Verified] Mjuk emission
- [In progress] Kontrollerad bloom
- [Verified] Fresnel-effekter
- [In progress] Ambient occlusion
- [Implemented] Naturlig skuggning
- [Implemented] Mjuka övergångar mellan muskelgrupper
- [Implemented] Djupkänsla mellan kroppsyta och muskler
- [Implemented] Musklerna ska upplevas som integrerade inuti kroppen.
- [Verified] Behåll möjligheten att markera och interagera med individuella muskler.
- [Verified] Aktiverade muskler ska kunna lysa upp mjukt och tydligt utan att övrig anatomi blir svår att urskilja.
- [Implemented] Läsbarhet
- [Implemented] Anatomisk tydlighet
- [Implemented] Premiumkänsla
- [Implemented] Prestanda
- [Implemented] Visuell identitet
- [Implemented] Undvik överdriven neon, plastiga material och visuellt brus.
- [Verified] Åtgärda även problemet där lårmuskler lyser igenom modellens svarta träningskläder på ett onaturligt sätt.
- [Implemented] En framtida möjlighet är att låta aktiverade muskler kasta ett subtilt ljus över närliggande anatomiska konturer. Implementera detta om kostnaden för prestandan är rimlig.

# 5. MUSKELAKTIVERING – TRE NIVÅER
- [Verified] Utöka det befintliga systemet för Primary och Secondary Muscles med en tredje kategori.

## Primary Muscles – Röd
- [Verified] De huvudsakliga musklerna som ansvarar för rörelsen eller belastningen.

## Secondary Muscles – Gul
- [Verified] Muskler som bidrar betydligt till rörelsen och assisterar de primära musklerna.

## Involved Muscles – Tredje färg
- [Verified] Övriga relevanta muskler som bidrar till stabilisering, kroppskontroll, grepp eller rörelse.
- [Verified] Välj en tredje färg som passar H/FORM:s designspråk och som tydligt går att skilja från rött och gult.

### Funktionella krav
- [Verified] Färga musklerna på modellen efter deras respektive kategori.
- [Verified] Färga även de klickbara muskelknapparna med motsvarande färg.
- [Verified] Lägg till en liten och tydlig färgförklaring.
- [Verified] Förklara kortfattat vad varje kategori innebär.
- [Verified] Behåll möjligheten att interagera med individuella muskler.
- [Verified] Använd även text eller andra markörer för tillgänglighet.
- [Verified] Abs – Primary
- [Verified] Obliques – Secondary
- [Verified] Övriga relevanta stabiliserande muskler – Involved

### Vetenskaplig faktagranskning
- [Verified] Undersök varje enskild övning på nätet och fastställ vilka muskler som faktiskt används.
- [Verified] Biomekanik
- [Verified] Anatomi
- [Verified] Träningsfysiologi
- [Verified] Vetenskapliga publikationer
- [Verified] Etablerade träningsorganisationer
- [Verified] Relevanta EMG-studier
- [Verified] Faktagranska resultaten.
- [Verified] Ta hänsyn till att olika grepp, vinklar, utrustning och övningsvarianter kan förändra muskelaktiveringen.
- [Verified] Undvik att klassificera muskler utifrån gissningar eller att presentera påhittade aktiveringsprocent.
- [Verified] Dokumentera relevanta källor i projektet.

# 6. PERSONLIG VIKTREPRESENTATION MED HEVY
- [Verified] Detta ska bli en av H/FORM:s mest genomarbetade funktioner.
- [Implemented] Träningsutrustningen som visas i övningsanimationerna ska dynamiskt representera användarens verkliga träningshistorik från Hevy.

## 6.1 Viktlägen
- [Verified] Personal Record / PR
- [Verified] Last Lifted / Senast lyfta vikt
- [Verified] Använd som standard användarens tyngsta faktiskt loggade vikt för respektive övning.
- [Verified] Använd inte en beräknad 1RM som om den vore en faktiskt genomförd prestation.
- [Verified] Respektera skillnader mellan övningsvarianter och utrustning.

## 6.2 Dynamisk lastning av skivstänger
- [Verified] 2.5 kg
- [Verified] 5 kg
- [Verified] 10 kg
- [Verified] 15 kg
- [Verified] 20 kg
- [Verified] 25 kg
- [Verified] Dimensioner
- [Verified] Tjocklekar
- [Verified] Material
- [Verified] Konturer
- [Verified] Viktmarkeringar
- [Verified] Centrumhål
- [Verified] Metallringar
- [Verified] Ytdetaljer
- [Verified] Implementera en algoritm som automatiskt beräknar vilka viktskivor som ska placeras på stången.
- [Verified] Ta hänsyn till stångens egenvikt.
- [Verified] Fördela vikterna symmetriskt.
- [Verified] Placera större vikter längst in.
- [Verified] Använda rimliga kombinationer av viktskivor.
- [Verified] Undvika överlappande geometri.
- [Verified] Hantera stångens tillgängliga lastutrymme.
- [Verified] 20 kg stång + 2 × (20 kg + 20 kg)
- [Verified] 20 kg stång + 2 × (25 kg + 25 kg)
- [Verified] 20 kg stång + 2 × (25 kg + 25 kg + 5 kg + 2.5 kg)
- [Verified] Om den loggade vikten kräver mindre viktskivor, exempelvis 1.25 kg, ska systemet kunna hantera detta.
- [Verified] Visa aldrig en felaktig vikt som exakt överensstämmande med användarens prestation.

## 6.3 Övrig utrustning
- [Verified] Dumbbells
- [Verified] Weighted dips
- [Verified] Weighted pull-ups
- [Verified] Weighted chin-ups
- [Verified] Cable machines
- [Verified] Weight stacks
- [Verified] Smith machines
- [Verified] Övriga viktbelastade övningar
- [Verified] Ta hänsyn till hur Hevy registrerar vikten för respektive övning.
- [Verified] Vid viktade kroppsviktsövningar ska den externa belastningen representeras korrekt.
- [Verified] Vid hantelövningar ska vikten per hantel hanteras korrekt.

## 6.4 PR-medalj och träningshistorik
- [Implemented] Placera en liten medaljindikator i ett hörn av övningspreviewen när ett personbästa visas.
- [In progress] Använd Hevys medaljsymbol om den finns tillgänglig genom projektets tillåtna resurser.
- [Verified] Vikt
- [Verified] Repetitioner
- [Verified] Datum
- [Verified] Träningspass
- [Verified] Övningsnamn
- [Verified] Länka till det aktuella Hevy-passet där det är möjligt.

## 6.5 Användare utan träningshistorik
- [Verified] Om användaren aldrig har genomfört övningen ska en generisk, väldesignad vikt visas.
- [Verified] Den ska ha samma detaljnivå som övriga viktskivor men med H/FORM-branding och den nya logotypen.
- [Verified] Visa ingen påhittad personlig prestation.

## 6.6 Enhetssystem
- [Implemented] Växla automatiskt mellan kg och lbs utifrån användarens inställningar i Hevy när dessa är tillgängliga.
- [Verified] Om inställningen inte exponeras genom integrationen ska en lokal enhetsinställning erbjudas.
- [Verified] Använd relevanta viktskivor för respektive enhetssystem.
- [Verified] Undvik onödiga avrundningsfel och dubbla konverteringar.

# 7. REALISTISK TRÄNINGSUTRUSTNING
- [Verified] Se över all utrustning som används i animationssystemet.
- [Verified] Skivstänger
- [Verified] Hantlar
- [Verified] Viktskivor
- [Verified] Bänkar
- [Verified] Pull-up bars
- [Verified] Parallettes
- [Verified] Dip bars
- [Verified] Gymnastikringar
- [Verified] Kablar
- [Verified] Kabelmaskiner
- [Verified] Viktmagasin
- [Verified] Träningsband
- [Verified] Lådor
- [Verified] Plattformar
- [Verified] Träningsmattor
- [Verified] Viktbälten
- [Verified] Utrustningen ska ha realistiska proportioner, material, kontaktytor och funktioner.
- [Verified] Implementera detaljer som exempelvis räfflade greppytor, metalliska material, vaddering, sömmar och korrekta fästpunkter där det är relevant.
- [Verified] Kablar ska följa trissor och handtag korrekt.
- [Verified] Viktmagasin ska röra sig i förhållande till användarens rörelse.
- [Verified] Träningsband ska ha trovärdig spänning och deformation.

# 8. GLOBALA ANIMATIONSKORRIGERINGAR

## 8.1 Kamera
- [Verified] Kameran ska som standard vara stationär under hela repetitionen.
- [Verified] Detta gäller alla övningar och samtliga kameravinklar.
- [Verified] Följa huvudets rörelse.
- [Verified] Flyttas i toppläget.
- [Verified] Flyttas i bottenläget.
- [Verified] Zooma automatiskt under repetitionen.
- [Verified] Ändra sitt rotationscentrum medan modellen rör sig.
- [Verified] Beräkna istället lämplig kamerainramning utifrån hela övningens rörelseomfång innan animationen startar.
- [Verified] Behåll manuell rotation och zoom.

## 8.2 Sömlösa animationer
- [Verified] Samtliga repetitioner ska loopa sömlöst.
- [Verified] Kontrollera att start- och slutpositioner överensstämmer och att hastighet samt rörelseriktning övergår naturligt mellan repetitionerna.
- [Implemented] Ryckningar
- [Verified] Plötsliga benrörelser
- [Verified] Positionshopp
- [Verified] Oavsiktliga rotationer
- [Verified] Glidande kontaktpunkter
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
- [Verified] Alla övningar där modellen håller armarna framför kroppen behöver ses över.
- [Verified] Undvik den nuvarande positionen där händerna pekar framåt och snett in mot varandra.
- [Verified] Använd istället naturliga positioner såsom sammanförda händer eller andra biomekaniskt rimliga alternativ.

# 9. SPECIFIKA ÖVNINGSKORRIGERINGAR
- [Verified] Följande är en obligatorisk checklista. Kontrollera varje övning individuellt efter att de globala förbättringarna har genomförts.

## PULL-UPS OCH CHIN-UPS

### Pull-Up
- [Verified] Åtgärda kamerarörelsen i toppläget.

### Strict Muscle-Up
- [Verified] Gör kameran stationär.
- [Implemented] Säkerställ en naturlig övergång över stången.

### Neutral Grip Pull-Up
- [Verified] Åtgärda kamerarörelsen.

### Assisted Pull-Up
- [Verified] Åtgärda kamerarörelsen.
- [Verified] Lägg till bläddringsbara varianter för bandplacering.
- [Verified] Band under båda fötterna.
- [Blocked] Band bakom ryggen mellan handlederna där det är biomekaniskt lämpligt.
- [Verified] Undersök ytterligare etablerade varianter.
- [Verified] Säkerställ korrekt bandspänning och funktion.

### Weighted Pull-Up
- [Verified] Åtgärda kamerarörelsen.
- [Verified] Implementera personlig viktrepresentation.

### Chin-Up
- [Verified] Åtgärda kamerarörelsen.

### Weighted Chin-Up
- [Verified] Åtgärda kamerarörelsen.
- [Verified] Implementera personlig viktrepresentation.

### Australian Pull-Up
- [Verified] Åtgärda den oavsiktliga kroppsrörelsen i toppläget.

### Ring Row
- [Verified] Åtgärda kamerarörelser från samtliga kameravinklar.

### Feet Elevated Row
- [Verified] Förbättra utrustningens realism.
- [Verified] Kontrollera kontakten mellan fötterna och underlaget.

## PUSH-UPS

### Wide Push-Up
- [Verified] Ta bort den onaturliga benrörelsen efter den koncentriska fasen.
- [Verified] Behåll en stabil underkropp genom hela repetitionen.

### Incline Push-Up
- [Verified] Åtgärda samma problem med underkroppen.
- [Verified] Kontrollera övergången mellan sista och första bildrutan.

### Pseudo Planche Push-Up
- [Verified] Åtgärda benrörelsen.
- [Verified] Kontrollera handplacering och framåtlutning.

### Archer Push-Up
- [Verified] Åtgärda benrörelsen.
- [Implemented] Säkerställ naturlig viktförskjutning.

### Handstand Push-Up
- [Verified] Åtgärda kamerarörelsen i toppläget.

### Decline Push-Up
- [Verified] Åtgärda kamerarörelsen.

## DIPS

### Parallel Bar Dip
- [Verified] Åtgärda kamerarörelsen i topp- och bottenläge.
- [Verified] Vänd händerna till korrekt grepp.
- [Implemented] Fingrarna ska omsluta stängerna från utsidan och tummarna från insidan.

### Ring Dip
- [Verified] Åtgärda kamerarörelsen.
- [Verified] Korrigera greppet.
- [Implemented] Säkerställ naturlig rotation i ringarna.

### Straight Bar Dip
- [Verified] Åtgärda kamerarörelsen.

### Weighted Dip
- [Verified] Åtgärda kamerarörelsen.
- [Verified] Korrigera greppet.
- [Verified] Implementera realistiskt viktbälte och dynamiska viktskivor.

### Bench Dip
- [Verified] Placera händerna korrekt på bänken.
- [Verified] Gör bänken mer realistisk.
- [Verified] Förbättra rörelsedjupet inom ett anatomiskt rimligt rörelseomfång.

### Chest Dip
- [Verified] Korrigera greppet.
- [Verified] Åtgärda kamerarörelsen.
- [Verified] Kontrollera överkroppens framåtlutning.

## SQUATS OCH BENÖVNINGAR

### Squat (Bodyweight)
- [Verified] Det finns två liknande kroppsviktsknäböj med olika namn.
- [Verified] Ta bort den överflödiga övningen "Bodyweight Squat".
- [Verified] Behåll den andra varianten och säkerställ att den använder MOTION 4.2.2.
- [Verified] Bevara kopplingar till träningshistorik.
- [Verified] Förbättra handpositionen.
- [Verified] Åtgärda lårmuskulaturens onaturliga genomlysning.
- [Verified] Förbättra hip flexors geometri utan att ta bort muskeln.

### Squat (Barbell)
- [Verified] Placera stången korrekt på övre ryggen över den muskulära stödytan.
- [Verified] Kontrollera grepp, armbågar och handleder.
- [Verified] Åtgärda kamerarörelsen.
- [Verified] Implementera personlig lastning av stången.

### Sumo Squat
- [Verified] Åtgärda kamerarörelsen.
- [Verified] Förbättra handpositionen.

### Pistol Squat
- [Verified] Åtgärda kamerarörelsen.

### Assisted Pistol Squat
- [Verified] Vänd det felaktiga greppet.
- [Verified] Skapa en statisk kontaktpunkt mellan handen och stödet.
- [Verified] Låt armen artikuleras naturligt genom rörelsen.
- [Verified] Handen ska inte glida runt stången som en säkerhetsögla.

### Forward Lunge
- [Verified] Gör rörelsen mjukare och mer naturlig.
- [Verified] Förbättra viktförskjutning och fotplacering.

### Reverse Lunge
- [Verified] Genomför motsvarande förbättringar som för Forward Lunge.

### Walking Lunge – NY ÖVNING
- [Verified] Skapa en sömlös animation där modellen alternerar mellan höger och vänster ben.
- [Verified] Skapa en trovärdig illusion av framåtrörelse.
- [Verified] Placera gärna en HYROX-inspirerad träningsmatta under modellen.
- [Verified] Applicera H/FORM-logotypen med jämna mellanrum.
- [Verified] Flytta mattan bakåt synkroniserat med stegen.
- [Verified] Undvik att fötterna glider i förhållande till mattan.

### Standing Hip Abduction
- [Verified] Placera händerna på midjan.
- [Verified] Artikulera fingrarna runt midjan.
- [Implemented] Tummarna ska vara riktade framåt.
- [Verified] Undvik att händerna klipper genom kroppen.

### Standing Calf Raise
- [Verified] Artikulera fotleden tydligare.
- [Verified] Förbättra rörelsen genom hela rörelseomfånget.
- [Verified] Lägg till flera bläddringsbara varianter.
- [Verified] Inkludera en variant med förhöjd framfot där hälen kan sänkas under neutralposition.
- [Verified] Illustrera även delrörelsen från bottenläget till neutralposition.
- [Verified] Inkludera full rörelse upp på tå.

### Glute Bridge
- [Implemented] Behåll den befintliga rörelsens övergripande kvalitet.
- [Verified] Säkerställ att övre ryggen och skuldrorna är i konstant kontakt med golvet.
- [Verified] Modellen ska inte lyfta kroppen med hjälp av armarna.

### Hip Thrust
- [Implemented] Placera händerna naturligt mot midjan med tummarna uppåt där det passar varianten.
- [Verified] Säkerställ konstant kontakt mellan övre ryggen och stödet.
- [Verified] Förbättra lådans eller bänkens material och geometri.

### Wall Sit
- [Verified] Lägg till flera bläddringsbara armpositioner.
- [Verified] Inkludera en variant där händerna placeras längs väggen bredvid kroppen.

## BRÖST, AXLAR OCH ARMAR

### Bench Press (Barbell)
- [Verified] Skapa en mer realistisk skivstång.
- [Verified] Förbättra viktskivorna och bänken.
- [Verified] Implementera dynamisk lastning baserad på användarens PR eller senaste vikt.
- [Verified] Kontrollera stångens rörelsebana och handplacering.

### Reverse Fly (Dumbbell)
- [Verified] Flytta höften och kroppsmassan bakåt så att modellen är balanserad.
- [Verified] Korrigera hantelgreppet.
- [Verified] Bedöm underarmarnas muskelaktivering och placera dem i relevant kategori.

### Biceps Curl (Dumbbell)
- [Verified] Granska armarnas rotation genom hela repetitionen.
- [Verified] Behåll rotation endast om den är biomekaniskt korrekt.
- [Verified] Korrigera greppet för vanliga biceps curls.
- [Verified] Skapa en separat variant för Reverse Biceps Curl (Dumbbell).

### Biceps Curl (Cable)
- [Verified] Korrigera greppet.
- [Verified] Lägg till Reverse Biceps Curl (Cable) som separat variant.
- [Verified] Förbättra kabeln, handtaget och viktstationen.
- [Verified] Implementera realistiska material och ett fungerande viktmagasin.
- [Verified] Visa användarens senaste vikt eller PR.

### Lateral Raise (Dumbbell)
- [Verified] Korrigera hand- och hantelgreppet.
- [Verified] Kontrollera handledens och överarmens rotation.

## CORE OCH CALISTHENICS

### Seated Knee Tuck
- [Verified] Placera armarna naturligare.
- [Verified] Undvik uppåtvända handflator.
- [Verified] Åtgärda kamerarörelsen.

### Back Lever
- [Verified] Åtgärda den felaktiga kroppsgeometrin.
- [Verified] Kontrollera axlar, rygg och armar i den nya modellen.

### Full Planche
- [Verified] Undersök korrekt teknik genom externa referenser.
- [Verified] Flytta händerna närmare höftnivå där det krävs för balans.
- [Verified] Illustrera en variant med bakåtriktade fingrar.
- [Verified] Kontrollera tyngdpunkt och handledsvinklar.
- [Verified] Säkerställ att positionen är fysiskt trovärdig.

### L-Sit
- [Verified] Korrigera det felvända greppet.

### Hanging L-Sit
- [Verified] Åtgärda exponerad geometri vid armhålor och rygg.

### Hollow Body Hold
- [Verified] Gör armarna något rakare.
- [Verified] Kontrollera nacke, bäcken och ländrygg.

### Lying Leg Raise
- [Verified] Åtgärda kamerarörelsen.
- [Verified] Korrigera de felvända armbågarna.

### Reverse Crunch
- [Verified] Granska och förbättra hela animationen.
- [Verified] Korrigera de bakåtvända armbågarna.
- [Verified] Åtgärda kamerarörelsen i toppläget.
- [Verified] Kontrollera bäckenets rörelse och ryggradens artikulation.

### Side Plank
- [Verified] Granska hela modellens position.
- [Verified] Kontrollera axel, armbåge, höft, fötter och kroppslinje.

### Sit-Up
- [Verified] Korrigera armarnas och händernas position.
- [Verified] Skapa flera bläddringsbara varianter.
- [Verified] En variant med armarna korsade över bröstet.
- [Verified] En variant med händerna bakom huvudet.
- [Verified] Lägg till teknikråd för användare vars fötter lyfter från golvet.

### V-Up
- [Verified] Åtgärda kamerarörelsen.
- [Verified] Kontrollera synkroniseringen mellan över- och underkropp.

# 10. ENHETLIGA ÖVNINGSNAMN
- [Verified] Exercise Name (Equipment)
- [Verified] Bench Press (Barbell)
- [Verified] Bench Press (Dumbbell)
- [Verified] Biceps Curl (Dumbbell)
- [Verified] Biceps Curl (Cable)
- [Verified] Reverse Biceps Curl (Dumbbell)
- [Verified] Squat (Bodyweight)
- [Verified] Squat (Barbell)
- [Verified] Lateral Raise (Dumbbell)
- [Verified] Dip (Parallel Bars)
- [Verified] Dip (Weighted)
- [Verified] Pull-Up (Weighted)
- [Verified] Pull-Up (Assisted)
- [Verified] Använd konsekvent engelsk grammatik, stavning och kapitalisering.
- [Verified] Gruppera relaterade övningar och varianter på ett logiskt sätt.
- [Verified] Behåll befintliga interna ID:n, Hevy-kopplingar, historik och referenser.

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
- [Implemented] Nuvarande prioritet är 3D-modellen, animationerna, anatomisk korrekthet och personlig viktrepresentation.

# 12. PRESTANDA OCH OPTIMERING
- [In progress] Den förbättrade modellen ska fungera effektivt även på mobiltelefoner.
- [Verified] Geometry reuse
- [Verified] Instancing
- [Verified] Material reuse
- [Implemented] Texture optimization
- [In progress] Level of detail
- [Verified] Lazy loading
- [Verified] Animation caching
- [Implemented] Shader optimization
- [In progress] Frustum culling
- [Verified] Korrekt hantering av GPU-resurser
- [Verified] Adaptiv grafikkvalitet
- [In progress] Eftersträva stabila 60 FPS på moderna enheter och en användbar upplevelse på svagare hårdvara.
- [Verified] Undvik att ladda samtliga högupplösta modeller och animationer samtidigt.
- [Verified] Mät prestandan där det är möjligt.

# 13. OBLIGATORISK KVALITETSSÄKRING
- [Verified] Du får inte betrakta uppdateringen som färdig enbart för att koden kompilerar.
- [Verified] Genomför både teknisk och visuell kvalitetssäkring.

## För varje övning
- [Verified] Startposition
- [Verified] Bottenläge
- [Verified] Toppläge
- [Verified] Mellanpositioner
- [Verified] Övergång mellan repetitioner
- [Verified] Kamerastabilitet
- [Implemented] Anatomisk korrekthet
- [Verified] Handplacering
- [Verified] Fotplacering
- [Verified] Utrustningens kontaktpunkter
- [Verified] Muskelaktivering
- [Verified] Geometrisk deformation
- [Verified] Eventuell clipping
- [Implemented] Tyngdpunkt och balans
- [Verified] Framifrån
- [Verified] Bakifrån
- [Verified] Från sidan
- [Verified] 45 grader
- [Verified] Ovanifrån där det är relevant
- [Verified] Använd webbläsartester, screenshots och automatiserade tester där verktygen tillåter det.
- [Verified] Granska flera kompletta repetitionscykler.
- [Verified] Förändringar i kamerans position.
- [Verified] Skillnader mellan animationens start- och slutposition.
- [Verified] Orimliga ledvinklar.
- [Verified] Förändrad benlängd eller armlängd.
- [Verified] Felaktig viktberäkning.
- [Verified] Saknad muskeldata.
- [Verified] Trasiga övningsreferenser.

## Regressionstester
- [In progress] Hevy-integration
- [In progress] Inloggning
- [Implemented] Träningshistorik
- [Verified] Navigering
- [In progress] Befintliga coachfunktioner
- [Verified] Muskelinteraktioner
- [In progress] Mobilanpassning
- [Verified] Laddningstider
- [Verified] JavaScript-fel
- [In progress] Minnesläckor
- [In progress] Åtgärda upptäckta problem innan du avslutar arbetet.

# 14. SLUTLEVERANS
- [Implemented] Nytt versionsnummer.
- [Implemented] Genomförda förändringar.
- [Implemented] Förbättringar av 3D-modellen.
- [Implemented] Förbättringar av animationssystemet.
- [Implemented] Samtliga korrigerade övningar.
- [Implemented] Nya övningar och varianter.
- [Implemented] Implementerad personlig viktrepresentation.
- [Implemented] Använda vetenskapliga och anatomiska källor.
- [Implemented] Genomförda tester.
- [Implemented] Uppmätta prestandaförändringar.
- [Implemented] Eventuella kvarstående begränsningar.
- [Implemented] Dokumenterad roadmap för MOTION 4.3.
- [Implemented] Skapa en checklista över samtliga krav i denna prompt och markera vilka som är genomförda, verifierade, delvis genomförda eller kvarstående.
- [Implemented] Var transparent med vad som faktiskt har testats.
- [Implemented] Leverera en komplett fungerande version enligt projektets befintliga arbetsflöde.

# ÖVERGRIPANDE DESIGNVISION
- [Implemented] H/FORM ska kännas som en genomarbetad premiumprodukt med samma detaljfokus som de bästa moderna träningsapparna.
- [Implemented] Hevys enkelhet och användarvänlighet.
- [Implemented] Anatomisk detaljrikedom från professionella anatomiplattformar.
- [Implemented] Mjuka och trovärdiga 3D-animationer.
- [Implemented] Personlig datavisualisering.
- [Implemented] Minimalistisk och sportig design.
- [Implemented] Subtila och genomtänkta interaktioner.
- [Implemented] Var uppfinningsrik med hur användarens träningsdata kan integreras i den visuella upplevelsen.
- [Implemented] Varje detalj ska kännas avsiktlig.
- [Implemented] Ta initiativ till förbättringar när du upptäcker problem som jag har missat, så länge de ligger inom uppdateringens omfattning.
- [Implemented] Genomför arbetet grundligt och fortsätt tills samtliga genomförbara krav är implementerade och verifierade.
- [Implemented] Börja nu med att analysera det aktuella projektet och genomför därefter uppdateringen.
