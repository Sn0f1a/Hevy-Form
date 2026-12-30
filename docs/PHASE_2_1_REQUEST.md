# H-FORM — Phase 2.1: Complete Anatomical Model Rebuild & Visual Refinement

Detta är ett kompletterande utvecklingsuppdrag till den befintliga MASTER_PROMPT.md och utvecklingsplanen.

Genomför detta som Phase 2.1 efter att Phase 3 har slutförts. Uppdatera utvecklingsplanen och fortsätt använda det befintliga systemet för checkpoints, dokumentation, kvalitetssäkring och rekommenderade resonemangsnivåer.

Alla fungerande förbättringar från tidigare faser ska bevaras.

# 1. Fullständig ombyggnad av människomodellen

**PRIORITET: KRITISK**

Den senaste modellen har fortfarande betydande problem med geometri, deformationer och anatomisk trovärdighet.

Jag vill därför att du bygger om den grundläggande människomodellen från grunden med en betydligt bättre teknisk och anatomisk arkitektur.

Lägg mycket stor vikt vid detta moment. Modellen är en central del av H-FORMs visuella identitet och funktionalitet.

## 1.1 Nuvarande problem

Följande problem är särskilt tydliga:

- Latsen stretchas onaturligt upp mot armhålorna när armarna höjs.
- Biceps och triceps deformeras felaktigt under hangs, pull-ups och andra rörelser.
- Kraftig warping uppstår vid armvecken.
- Muskler verkar glida längs kroppens yta under animationer.
- Muskelgeometrier följer inte alltid kroppens naturliga deformation.
- Armbågarna ser stundtals ut som klot.
- Området kring latsen har fortfarande onaturliga former och avkapningar.
- Ansiktet är ovalt, platt och för förenklat.
- Tårna har onaturligt spetsiga former.
- Kroppens konturer och vissa proportioner saknar mänsklig realism.

Området kring skrevet har däremot förbättrats avsevärt och dess nuvarande anatomiska kvalitet ska bevaras eller förbättras ytterligare.

Undersök grundorsakerna till samtliga problem innan den nya modellen konstrueras.

# 2. Planera modellens arkitektur innan implementation

Innan du börjar skapa geometrin ska du utforma en genomtänkt teknisk modellarkitektur som tar hänsyn till samtliga krav.

Undersök vilka delar av nuvarande implementation som orsakar problem med deformation, muskelplacering och rörelser.

Utvärdera lämpliga tekniker såsom:

- Sammanhängande mesh-topologi.
- Anatomiskt anpassade edge loops.
- Skeletal rigging.
- Skinning och individuella bone weights.
- Dual quaternion skinning.
- Inverse kinematics.
- Corrective blend shapes.
- Pose-dependent deformation.
- Anatomiska joint constraints.
- Muskelinfästningar och lokala koordinatsystem.
- Kollisionskontroll.
- Fysikbaserade rörelsebegränsningar.

Välj de tekniker som faktiskt passar H-FORMs befintliga grafikarkitektur och prestandakrav.

Undersök även om en lämplig fysikmotor eller ett lättviktigt system för biomekaniska begränsningar kan användas.

Målet är att skapa en återanvändbar anatomisk grundmodell som fungerar med samtliga befintliga och framtida animationer.

Gemensamma problem ska lösas på modell- och riggnivå så långt det är möjligt. Övningsspecifika korrigeringar ska endast behövas där rörelsen faktiskt kräver det.

# 3. Mänsklig realism och anatomisk detaljnivå

Den nya modellen ska ha verklighetstrogna proportioner, välutvecklade konturer och betydligt högre detaljnivå.

Använd tillförlitliga anatomiska referenser.

## 3.1 Ansikte och huvud

Bygg om ansiktet fullständigt.

Lägg särskild vikt vid:

- Realistisk skallform.
- Ansiktets tredimensionella djup.
- Ögonhålor och ögonparti.
- Ögonbrynsben.
- Näsa och näsborrar.
- Kindben.
- Käklinje.
- Haka.
- Läppar.
- Öronens verkliga anatomi.
- Panna och tinningar.
- Övergången mellan huvud och nacke.

Ansiktet ska ha en mänsklig och naturlig struktur från alla kameravinklar.

Ge modellen ett neutralt, atletiskt uttryck med personlighet och en modern estetik.

## 3.2 Överkropp

Förbättra anatomiska proportioner och konturer för:

- Axlar.
- Bröstkorg.
- Nyckelben.
- Skulderblad.
- Bröstmuskler.
- Latissimus dorsi.
- Nacke.
- Ryggrad.
- Midja.
- Bukregion.
- Serratus anterior.

Var särskilt noggrann med övergången mellan överarm, armhåla, bröst och rygg.

Modellen ska ha en sammanhängande och trovärdig anatomisk struktur även när armarna befinner sig ovanför huvudet.

## 3.3 Armar och leder

Skapa realistiska övergångar mellan:

- Axlar och överarmar.
- Biceps och triceps.
- Överarmar och armbågar.
- Armbågar och underarmar.
- Underarmar och handleder.

Armbågarna ska ha anatomiskt korrekta benstrukturer, naturliga konturer och trovärdiga deformationer vid böjning.

Undvik sfäriska leder, överdriven stretching och synliga avkapningar.

## 3.4 Händer och fötter

Förfina händerna, fingrarna, knogarna och deras rörelser.

Bygg om fötterna där det behövs.

Tårna ska ha:

- Naturligt rundade ändar.
- Realistiska individuella proportioner.
- Korrekt separation.
- Anatomiskt rimliga leder.
- Naturliga övergångar vid tåbaserna.

Undvik spetsiga tår, synlig simhud och onaturliga former.

# 4. Anatomiskt korrekt deformation och muskelrörelse

Detta är en av de viktigaste delarna av hela uppdraget.

Musklerna ska vara anatomiskt förankrade i kroppen och följa skelettets rörelser på ett trovärdigt sätt.

De får inte visuellt glida över kroppen när en led roteras eller böjs.

Undersök hur muskelgeometrier kan knytas till:

- Anatomiska ursprung.
- Anatomiska infästningar.
- Relevanta skelettsegment.
- Lokala koordinatsystem.
- Ledvinklar.
- Muskelns förändrade längd.
- Muskelns naturliga formförändring.

När exempelvis en biceps kontraheras ska dess form förändras på ett anatomiskt rimligt sätt. Naturlig muskelförlängning och förkortning ska kunna visualiseras.

Eliminera onaturlig stretching, warping, glidning, överdriven kompression och oavsiktlig volymförlust.

Kontrollera särskilt:

- Dead hang.
- Pull-up.
- Chin-up.
- Bicep curl.
- Dip.
- Front lever.
- Back lever.
- Planche.
- Handstand.
- Overhead press.
- Övningar med kraftig axelrotation.
- Övningar med flexion och extension av armbågen.

Musklerna ska behålla sitt anatomiska samband med kroppen genom hela rörelsen.

Synkronisera och förbättra befintliga muskelgeometrier där det behövs.

Lägg inte till nya muskelgrupper i detta uppdrag. Fokusera på kvaliteten hos de befintliga.

# 5. Gemensamt system för rörelsebegränsningar och kollisionskontroll

Skapa eller förbättra ett gemensamt system för anatomiska rörelsebegränsningar som kan återanvändas mellan animationer.

Undersök möjligheten att definiera:

- Min- och maxvinklar för leder.
- Anatomiskt möjliga rotationsaxlar.
- Begränsningar för rotation och translation.
- Kopplade rörelser mellan axel och skulderblad.
- Kontaktpunkter.
- Kollisionsvolymer för kroppsdelar.
- Kollisionskontroll mellan kropp och träningsutrustning.
- Inverse kinematics för händer och fötter.
- Tyngdpunkts- och balanskriterier där det är relevant.

Använd fysikbaserade lösningar där de ger ett faktiskt bättre resultat.

Undvik att introducera en tung fysiksimulering som försämrar mobilprestandan utan motsvarande visuell eller biomekanisk nytta.

Modellen ska kunna genomföra anatomiskt naturliga rörelser med minimalt behov av manuella korrigeringar i varje enskild animation.

# 6. Modern och futuristisk visuell identitet

Den nya modellen ska kännas som en integrerad del av H-FORMs designspråk.

Jag vill ha en atletisk, mänsklig, modern och subtilt futuristisk modell.

Undersök möjligheten att använda:

- Delvis transparenta material.
- Subtilt grönaktiga detaljer som harmoniserar med H-FORMs färgtema.
- Genomtänkta materialövergångar.
- Diskreta ljuseffekter.
- Naturlig skuggning.
- Konturljus.
- Subtila materialdetaljer.
- Förbättrad belysning och djupkänsla.

De futuristiska detaljerna ska förstärka kroppens anatomi och göra modellen visuellt intressant utan att distrahera från träningsinformationen.

## 6.1 Kalsonger och bäckenregion

Utvärdera hur den nuvarande underklädesgeometrin kan förbättras.

Överväg exempelvis en integrerad, delvis transparent eller materialbaserad övergång som passar den anatomiska modellen.

Resultatet ska vara neutralt, professionellt, diskret och visuellt sammanhängande.

En medicinsk och anatomisk visualiseringsstil med subtilt avgränsade material är en möjlig riktning.

Välj den lösning som bäst harmoniserar med modellens helhet och H-FORMs premiumkänsla.

# 7. Bevara samtliga befintliga funktioner

Ombyggnaden får inte försämra fungerande funktionalitet.

Bevara och integrera:

- Muskelglöd.
- Primary, Secondary och Involved muscle-färger.
- Individuell muskelmarkering.
- Klickbara muskler.
- Hover-interaktioner.
- Touch-interaktioner.
- Muskelns visuella framhävning vid interaktion.
- Befintlig muskelhierarki.
- Muskelinformation.
- Befintliga träningsanimationer.
- Weighted exercise-visualisering.
- Body-vyer.
- Activity-integration.
- Recovery-integration.
- Befintliga mobilanpassningar.
- Kamera- och modellkontroller.
- Befintliga data- och synkroniseringsfunktioner.

Bevara befintliga muscle IDs och datamappningar där det är möjligt.

Den nya modellen ska kunna användas konsekvent i hela applikationen utan att separata, oförenliga människomodeller behöver underhållas.

# 8. Grafikprestanda, komprimering och förladdning

Den nya modellen kommer sannolikt att kräva högre geometrisk detaljnivå och större mängder grafikdata.

Integrera den därför med grafik- och prestandaarkitekturen som utvecklades i Phase 3.

Undersök lämpliga tekniker såsom:

- Komprimerade modellformat.
- glTF eller GLB.
- Meshopt.
- Draco compression.
- KTX2-texturer.
- Level of detail.
- Geometry reuse.
- Material reuse.
- Adaptiv renderingskvalitet.
- Optimerade shaders.
- Förladdning.
- Lazy initialization.
- Cachelagring av modellresurser.
- Återanvändning av redan avkodad geometri.
- Återanvändning av GPU-resurser.

Använd endast tekniker som är relevanta för den valda modellarkitekturen.

## 8.1 Önskad laddningsstrategi

När användaren öppnar H-FORM ska den centrala applikationen bli användbar så snabbt som möjligt.

Modellresurserna ska därefter kunna laddas eller förberedas i bakgrunden utan att blockera inloggning, navigering eller huvudinnehåll.

När användaren öppnar Body eller en träningsanimation ska modellen vara tillgänglig med minimal väntetid.

Efter att modellen har laddats ska upprepade sidbyten inte kräva att alla resurser hämtas och avkodas på nytt.

Säkerställ samtidigt att:

- Minnesanvändningen förblir rimlig.
- Modellen inte renderas i onödan när den är dold.
- GPU-resurser hanteras korrekt.
- Svagare mobila enheter inte belastas orimligt mycket.
- Bakgrundsladdning kan anpassas efter nätverk och enhet.
- Gamla modellversioner inte fastnar i cache.
- Den befintliga Hevy-datacachen fortsätter fungera.

Mät laddningstid, renderingsprestanda och minnesanvändning före och efter förändringen där det är möjligt.

Målet är att modellen ska kännas omedelbart tillgänglig och följsam på både mobil och desktop.

# 9. Animationer och visuella mikrointeraktioner

Integrera genomtänkta visuella detaljer och animationer redan i den nya modellarkitekturen.

Förfina exempelvis:

- Modellens introduktion.
- Övergångar mellan kroppsvyer.
- Muskelmarkeringar.
- Muskelglöd.
- Kameraövergångar.
- Val och avmarkering av muskler.
- Övergångar mellan statiska poser och animationer.
- Visuella förändringar i Activity och Recovery.

Alla animationer ska vara mjuka, responsiva och konsekventa med applikationens visuella identitet.

De ska även fungera på touchskärmar och respektera användarens inställningar för reducerad rörelse.

# 10. Movement Understood — dynamisk grafik

Jag är nöjd med den övriga sidan, men vill förfina den interaktiva våggrafiken vid Movement Understood på startsidan.

Den befintliga grafiken som reagerar på muspekaren ska utvecklas ytterligare.

Undersök möjligheten att:

- Göra vågens rörelser mer dynamiska och organiska.
- Skapa mjukare respons på muspekaren.
- Anpassa interaktionen naturligt till mobil.
- Animera grafiken när användaren öppnar startsidan.
- Integrera grafiken i sidövergångar.
- Låta grafiken följa med eller visuellt övergå i nästa vy där det känns naturligt.

Grafiken ska kännas som ett karakteristiskt visuellt element för H-FORM.

Undvik onödigt tunga effekter som skapar lagg eller distraherar användaren.

# 11. Ny sammanhängande laddningsupplevelse

Förbättra laddningsskärmen som visas när användaren öppnar H-FORM.

Jag vill skapa en visuell koppling mellan laddningsskärmen och Movement Understood-grafiken.

Ett möjligt koncept är att den befintliga våggrafiken visas under den verkliga initiala laddningen.

När applikationen är redo ska vågen mjukt övergå till startsidan och visuellt förenas med Movement Understood-elementet.

Undersök exempelvis:

- Shared element transitions.
- FLIP-animationer.
- View Transition API med lämplig fallback.
- Kontinuerlig våganimation.
- Mjuka övergångar i position, storlek och opacity.

Anpassa implementationen efter befintlig frontendarkitektur.

Vågen ska upplevas som samma visuella element genom hela övergången.

Lägg särskild vikt vid:

- Sömlösa övergångar.
- Mobilanpassning.
- Visuell kontinuitet.
- Stabil prestanda.
- Snabb tillgång till användbart innehåll.

Introducera ingen artificiell väntetid enbart för att visa animationen. Övergången ska följa applikationens verkliga laddningstillstånd.

# 12. Omfattande anatomisk och teknisk kvalitetssäkring

Granska den nya modellen extremt noggrant innan den ersätter den befintliga modellen.

Använd tidigare etablerade valideringsmetoder från utvecklingsplanen.

Kontrollera modellen från samtliga relevanta kameravinklar:

- Front.
- Back.
- Left.
- Right.
- Top.
- Bottom.
- Diagonala vinklar.
- Närbilder av särskilt problematiska områden.

Genomför kontroller i neutral position samt genom hela rörelseomfånget i befintliga animationer.

Skapa automatiserade kontroller där det är tekniskt möjligt för:

- Oavsiktliga hål.
- Deformationer.
- Muskelglidning.
- Onaturlig stretching.
- Clipping.
- Självintersektioner.
- Felaktiga ledvinklar.
- Onaturliga volymförändringar.
- Flytande geometrier.
- Muskelinfästningar.
- Kollisioner med träningsutrustning.

Komplettera med visuell granskning av screenshots och animationer.

Lägg särskild vikt vid latsen, armhålorna, armbågarna, biceps och triceps under rörelser med armarna ovanför huvudet.

Granska också modellens användbarhet, prestanda och visuella kvalitet på mobil.

Dokumentera vilka kontroller som har genomförts och vilka begränsningar som eventuellt återstår.

# 13. Arbetsmetod och prioritering

Genomför arbetet i följande ordning:

1. Granska den befintliga modellen och identifiera grundorsakerna till problemen.
2. Utvärdera modellarkitektur, rigging, deformationsteknik och prestandakrav.
3. Planera hela den nya anatomiska grundmodellen.
4. Bygg den nya kroppens geometri.
5. Implementera rigging och anatomiska rörelsebegränsningar.
6. Integrera och korrigera befintliga muskelgeometrier.
7. Återintegrera befintliga funktioner och animationer.
8. Optimera grafik, laddning och mobilprestanda.
9. Förfina Movement Understood och laddningsövergången.
10. Genomför omfattande tester och slutlig visuell validering.

Gör den nya modellarkitekturen isolerat från den fungerande modellen tills den är redo att integreras. Bevara möjligheten att återgå till den tidigare versionen.

Använd Extra High för komplicerade geometriska, anatomiska och biomekaniska problem. Följ det befintliga systemet för checkpoints och rekommendera lägre resonemangsnivå när återstående arbetsmoment kan genomföras effektivt med den.

# Slutlig målsättning

Människomodellen ska vara en av H-FORMs främsta konkurrensfördelar.

Den ska:

- Se mänsklig och anatomiskt trovärdig ut.
- Ha hög detaljnivå och realistiska proportioner.
- Utföra naturliga rörelser.
- Ha stabilt förankrade muskler.
- Bevara muskelglöd och interaktivitet.
- Kännas modern, futuristisk och professionell.
- Vara sömlöst integrerad med Body, Activity och Recovery.
- Fungera snabbt och stabilt på mobil och desktop.
- Utgöra en skalbar grund för framtida träningsanimationer.

Lägg stor vikt vid den tekniska grundkonstruktionen. Jag vill minimera behovet av ytterligare omfattande modellreparationer i framtiden.

Var extremt noggrann och självkritisk. Granska resultatet ur en verklig användares perspektiv.

Påbörja arbetet och stanna endast vid motiverade checkpoints enligt den befintliga utvecklingsplanen.

När detta uppdrag är slutfört och verifierat ska du återgå till nästa ofärdiga fas i MASTER_PROMPT.md.