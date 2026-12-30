# H-FORM — Revised Phase 2.1, Coach Enhancement & Animation Validation

Detta är en komplettering och revidering av den befintliga MASTER_PROMPT.md och utvecklingsplanen.

Den ersätter tidigare instruktioner för Phase 2.1 och kompletterar Phase 5 och Phase 6.

Läs befintlig projektdokumentation, kontrollera aktuell utvecklingsstatus och integrera dessa krav i utvecklingsplanen.

Bevara samtliga fungerande funktioner och förbättringar från tidigare faser.

---

# 1. REVISED DEVELOPMENT ORDER

Placera detta arbete vid lämpliga punkter i utvecklingsplanen.

Rekommenderad ordning:

1. Slutför Phase 3 – Mobile Experience & Performance.
2. Slutför Phase 4 – Recovery Intelligence.
3. Genomför Phase 5 – Coach Rebuild & Expansion inklusive de nya Coach-kraven i detta dokument.
4. Genomför Revised Phase 2.1 – Complete Anatomical Model Rebuild.
5. Genomför Phase 6 – Animation & Biomechanical Validation med den nya modellen.
6. Fortsätt enligt MASTER_PROMPT.md.

Undvik ytterligare kostsamma reparationer av den nuvarande kroppens grundgeometri eftersom den kommer att ersättas.

Om tekniska beroenden motiverar en förändrad ordning får du anpassa planen och dokumentera varför.

---

# 2. COMPLETE ANATOMICAL MODEL REBUILD

**Prioritet: Kritisk**

**Rekommenderad resonemangsnivå: Extra High**

Den tidigare bearbetningen av 3D-modellen har inte gett önskat resultat.

Problemen med stretching, warping, onaturliga proportioner och muskeldeformationer kvarstår i stor utsträckning.

Jag vill därför att du ersätter hela den befintliga kroppens grundgeometri med en helt ny modell.

Detta är ett uttryckligt krav.

Du ska bygga en ny modell från grunden med en genomtänkt och anatomiskt trovärdig grundkonstruktion.

Skapa även en ny rigg och ett nytt deformationssystem där det behövs för att säkerställa att tidigare problem inte följer med.

Du får återanvända relevanta data, muskel-ID:n, anatomiska referenser, grafiksystem och fungerande funktioner från den gamla implementationen.

Den tidigare modellens underliggande geometri ska däremot inte utgöra grunden för den nya kroppen.

Undvik ytterligare punktreparationer av den gamla modellen.

## 2.1 Förberedelser och referensmaterial

Innan du konstruerar den nya modellen ska du genomföra en noggrann förstudie av mänsklig anatomi, kroppsproportioner och lämpliga tekniker för anatomisk 3D-modellering.

Använd rikligt med tillförlitligt referensmaterial, exempelvis:

- Anatomiska illustrationer.
- Fotografier av människokroppen från olika vinklar.
- Anatomiska 3D-referenser.
- Medicinska anatomiska referenser.
- Referenser för realistiska kroppsproportioner.
- Referenser för musklers ursprung och infästningar.
- Referenser för människans leder och rörelsemönster.

Studera även Hevys befintliga anatomiska modell som inspiration för detaljnivå, proportioner, material, muskelvisualisering och visuell tydlighet.

H-FORM ska behålla sin egen visuella identitet och använda en självständig modell.

Skapa en teknisk plan för:

- Grundgeometri.
- Topologi.
- Skelettstruktur.
- Ledplacering.
- Rigging.
- Skinning.
- Muskelinfästningar.
- Muskeldeformation.
- Rörelsebegränsningar.
- Kollisionskontroll.
- Material.
- Rendering.
- Mobilprestanda.

Ta hänsyn till samtliga tidigare identifierade problem innan den första versionen av den nya modellen skapas.

Använd Extra High-resonemang för denna del.

---

# 3. REALISTISK KROPPSGEOMETRI

Lägg mycket stor vikt vid den visuella kvaliteten.

Modellen ska ha en naturlig atletisk kroppsbyggnad, realistiska proportioner och välutvecklade anatomiska konturer.

## 3.1 Huvud och ansikte

Det nuvarande huvudet och ansiktet behöver ersättas fullständigt.

Kända problem:

- Onaturligt stort huvud.
- För stor panna.
- Ojämn huvudform.
- Platt ansikte.
- Onaturliga ansiktsproportioner.
- Bristande tredimensionell struktur.
- Ett allmänt förenklat och anatomiskt otillfredsställande utseende.

Bygg ett nytt realistiskt huvud med:

- Naturlig skallform.
- Korrekt huvudstorlek relativt kroppen.
- Realistiska ansiktsproportioner.
- Naturligt formad panna.
- Tydligt definierade kindben.
- Realistiskt ögonparti.
- Väldefinierad näsa.
- Naturliga öron.
- Anatomiskt trovärdiga läppar, haka och käklinje.
- Naturlig övergång till nacke och hals.

Ansiktet ska se övertygande ut från fronten, sidan och diagonala vinklar.

Eftersträva ett neutralt, atletiskt och naturligt uttryck som passar H-FORMs moderna design.

Lägg särskilt mycket tid på detta moment.

## 3.2 Överkropp

Överkroppen är det område där flest problem återstår.

Bygg om:

- Axlar.
- Överarmar.
- Underarmar.
- Armbågar.
- Bröstkorg.
- Armhålor.
- Latissimus dorsi.
- Skulderblad.
- Nyckelben.
- Nacke.
- Serratus anterior.
- Midja och bål.

Skapa sammanhängande och anatomiskt trovärdiga övergångar mellan samtliga kroppsdelar.

Kroppsdelarna ska ha naturliga konturer även under stora ledrotationer.

## 3.3 Ben och bäcken

Benens nuvarande visuella kvalitet är generellt mycket bra.

Jag är särskilt nöjd med hip flexors och förbättringarna kring bäckenet.

Återskapa motsvarande anatomiska kvalitet i den nya geometrin.

Bevara de visuella egenskaper som redan fungerar väl, men integrera dem i den nya modellens gemensamma struktur.

## 3.4 Fötter och tår

Bygg om fötterna och tårnas geometri.

Tårna ska ha naturliga:

- Rundade ändar.
- Proportioner.
- Leder.
- Konturer.
- Separationer.
- Övergångar vid tåbaserna.

Undvik spetsiga eller överdrivet avsmalnande tår, onaturlig simhud och oproportionerliga former.

## 3.5 Underkläder

Skapa en modern, diskret och delvis transparent utformning av underklädesområdet.

Använd Hevys modell som visuell inspiration för hur detta kan integreras i en anatomisk träningsmodell.

Materialet ska harmonisera med kroppens övriga material och muskelvisualisering.

Resultatet ska vara professionellt och anatomiskt neutralt.

---

# 4. NEW RIGGING & DEFORMATION ARCHITECTURE

Den nya modellens tekniska konstruktion måste förhindra att tidigare problem uppstår på nytt.

Undersök och välj lämpliga tekniker såsom:

- Skeletal rigging.
- Anatomiska edge loops.
- Korrekt viktning av vertices.
- Dual quaternion skinning.
- Twist bones.
- Corrective blend shapes.
- Pose-space deformation.
- Quaternion interpolation.
- Anatomiska joint constraints.
- Inverse kinematics.
- Fysikbaserade rörelsebegränsningar.
- Kollisionsvolymer.

Välj tekniker utifrån faktisk kvalitet, skalbarhet och prestanda.

## 4.1 Underarmarnas rotation

Ett särskilt allvarligt problem uppstår när händerna roteras så att tummarna pekar inåt.

Då vrids de befintliga underarmsmusklerna på ett onaturligt sätt, ibland så kraftigt att musklerna ser ut att ha roterats ett helt varv.

Problemet syns exempelvis under Forearm Plank och andra övningar med pronerade händer.

Undersök särskilt:

- Lokal och global rotation.
- Bone orientation.
- Rotation order.
- Quaternion interpolation.
- Twist distribution.
- Handens rotation relativt underarmen.
- Underarmens anatomiska pronation och supination.
- Radius och ulna.
- Skinning.
- Muskelgeometriers förankring.

Underarmens rotation ska fördelas anatomiskt rimligt längs underarmen.

Handens rotation får inte automatiskt vrida hela underarmens muskelgeometri som en stel enhet.

## 4.2 Skeva över- och underarmar

I flera träningsanimationer böjs armarna utåt på ett onaturligt sätt.

De kan få en kraftigt bågformad geometri trots att den mänskliga armens benstruktur inte kan deformeras på det sättet.

Eliminera detta problem.

Överarmsbenet och underarmens benstruktur ska behålla sina anatomiskt rimliga former och längder under hela rörelsen.

Deformation ska huvudsakligen ske genom lederna och lokala mjukvävnadsförändringar.

Undvik onaturlig böjning av hela kroppssegment.

## 4.3 Axlar och lats

När armarna höjs eller när modellen utför pull-ups och chin-ups uppstår onaturlig stretching kring latsen och armhålorna.

Axlarna kan dessutom svälla upp överdrivet under rörelsen.

Planera den nya geometrin och riggen för att hantera:

- Scapulohumeral rhythm.
- Skulderbladens rotation och translation.
- Axelns rotation.
- Bröstkorgens form.
- Latissimus dorsis ursprung och infästning.
- Naturlig muskelsträckning.
- Mjukvävnadsdeformation.
- Volymförändringar.

Ingen muskel eller kroppsdel ska uppleva visuellt orimlig stretching, warping, svullnad eller volymförlust.

---

# 5. REBUILD EXISTING MUSCLE GEOMETRY

Behåll samtliga befintliga muskelgrupper, muskel-ID:n, hierarkier och datakopplingar.

Skapa däremot nya eller förbättrade muskelgeometrier anpassade till den nya kroppen.

Lägg inte till nya muskelgrupper inom ramen för denna uppgift.

## 5.1 Anatomisk förankring

Varje muskel ska ha:

- Anatomiskt trovärdig placering.
- Korrekt form.
- Rimligt ursprung och infästning.
- Naturliga konturer.
- Korrekt relation till närliggande muskler.
- Trovärdig deformation vid rörelse.
- Stabil förankring i kroppen.

Muskler får inte glida över kroppens yta vid rörelse.

De får inte visuellt lossna från sina anatomiska infästningar.

## 5.2 Muskelglöd och felaktiga markeringar

Granska hela systemet för muskelglöd.

Ett konkret problem uppstår när Teres Minor markeras.

Små separata områden lyser på platser som inte tillhör muskeln, bland annat nedanför muskeln och ute på armen.

Detta gör visualiseringen anatomiskt felaktig och visuellt rörig.

Undersök för varje befintlig muskel:

- Muskel-ID och mappning.
- Tillhörande geometridelar.
- Materialgrupper.
- Vertex groups.
- Eventuella maskeringsfel.
- Shader-effekter.
- Oavsiktlig spridning av glow.
- Felaktigt inkluderade geometridelar.

Muskelglöden ska vara tydligt avgränsad till den avsedda muskelns geometri.

Separata lysande fragment får endast förekomma om de faktiskt motsvarar relevant anatomisk struktur.

## 5.3 Obliques och Serratus Anterior

När obliques markeras eller hovras syns en smal geometrisk strimma som skär igenom serratus anterior.

Undersök:

- Muskelplacering.
- Överlappning.
- Djupordning.
- Hover displacement.
- Mesh-intersektioner.
- Shader- och materialeffekter.

Bevara anatomiskt verkliga överlappningar där sådana förekommer.

Eliminera synliga och anatomiskt felaktiga genomskärningar.

## 5.4 Fullständig muskelgranskning

Genomför en systematisk granskning av varje befintlig muskel i biblioteket.

Ställ följande frågor under granskningen:

- Är muskelns form anatomiskt trovärdig?
- Är dess placering korrekt?
- Har den naturliga proportioner?
- Är infästningarna rimliga?
- Fungerar den i samtliga relevanta kroppsställningar?
- Ser den naturlig ut när muskeln markeras?
- Uppstår oavsiktliga lysande fragment?
- Skär den igenom andra muskler på ett felaktigt sätt?
- Följer den kroppen korrekt under rörelse?

Använd anatomiska referenser som grund för bedömningen.

---

# 6. PRESERVE ALL EXISTING MODEL FUNCTIONALITY

Jag är nöjd med den övergripande idén bakom H-FORMs Body-system.

Följande funktioner ska bevaras:

- Primary, Secondary och Involved muscle-markeringar.
- Muskelglöd.
- Hover-effekter.
- Klickbara muskler.
- Touch-interaktioner.
- Muskelhierarki.
- Muskelinformation.
- Anatomy.
- Activity.
- Recovery.
- Exercise Library.
- Weighted exercises.
- Befintliga datakopplingar.
- Kamera- och modellkontroller.
- Befintlig grafikoptimering.
- Mobilanpassning.

Samtliga relevanta vyer ska använda den nya anatomiska modellen.

Befintliga funktioner får inte försvinna eller förlora kvalitet i samband med ombyggnaden.

---

# 7. MUSCLE MENU TRANSITIONS

När användaren navigerar mellan muskelgrupper och undergrupper är övergångarna fortfarande otillräckliga.

Exempel:

1. Användaren väljer Upper Back.
2. Undergrupper såsom Mid Traps och Lower Traps visas.
3. Användaren väljer Mid Traps.
4. Innehållet uppdateras abrupt.

På mobil sker övergången i princip utan animation. På desktop finns en begränsad övergång som också behöver förbättras.

Skapa naturliga, mjuka övergångar mellan:

- Muskelgrupper.
- Undergrupper.
- Individuella muskler.
- Menyernas olika hierarkinivåer.
- Vald och avmarkerad muskel.
- Tillhörande informationspaneler.
- Modellens muskelmarkeringar.

Undersök hur position, opacity, färg, markeringsintensitet och eventuell storleksförändring kan animeras tillsammans.

Undvik plötsliga visuella hopp.

Övergångarna ska fungera konsekvent i Body, Anatomy, Activity och Recovery.

De ska kännas lika genomarbetade på mobil som på desktop.

Säkerställ att animationerna kan avbrytas vid snabb navigering och att de respekterar prefers-reduced-motion.

---

# 8. PHASE 5 ADDITION — FORM COACH FEEDBACK

**Rekommenderad resonemangsnivå: Extra High för analyslogiken och Medium/High för användargränssnittet.**

Utgå från fungerande delar av Coach v4.2.2 samt senare verifierade förbättringar.

Bevara tidigare fungerande kamera-, tracking-, rep counter-, playback- och analysfunktioner.

## 8.1 Utveckla en verklig Coach

Resultatsidan innehåller för mycket generell datasammanställning.

Om användaren exempelvis utför fyra repetitioner räcker det inte att huvudsakligen informera användaren om att fyra repetitioner registrerades.

Det tillför väldigt lite pedagogiskt värde.

Coach ska analysera vad användaren faktiskt gjorde och hjälpa användaren att förstå sitt utförande.

Prioritera:

- Vad användaren gjorde bra.
- Vilka delar av tekniken som kan förbättras.
- Hur rörelsen varierade mellan repetitioner.
- Varför en viss förbättring rekommenderas.
- Hur användaren konkret kan genomföra förbättringen.
- Vilka observationer som är mest betydelsefulla.

Skapa dynamisk och individuellt anpassad feedback baserad på tillgänglig videoanalys, pose tracking och övningsspecifika kriterier.

Undvik generiska standardtexter som visas oberoende av vad användaren faktiskt gjorde.

## 8.2 Utökad analys

Utnyttja tillgänglig information från:

- Originalvideon där lokal bildanalys är möjlig.
- Pose estimation.
- Analysens skelettmodell.
- Ledvinklar.
- Rörelsebanor.
- Rörelsefaser.
- Repetitionernas variation.
- Tempo.
- Stabilitet.
- Symmetri där kameravinkeln tillåter det.
- Kompensationsrörelser.
- Tracking confidence.

Bedöm vilka aspekter som faktiskt kan analyseras tillförlitligt för respektive övning och kameravinkel.

Markera tydligt när en observation är osäker.

Hitta inte på tekniska fel som analysen saknar tillräckligt underlag för.

Bevara den tidigare överenskomna riktningen med lokal analys och utan externa AI-kostnader.

## 8.3 Ny feedbackstruktur

Utforma resultatvyn kring följande struktur eller en bättre lösning som uppfyller samma syfte.

### Overall Assessment

En kort sammanfattning av användarens teknik med individuellt anpassade observationer.

### What Went Well

Beskriv konkreta aspekter av utförandet som såg bra ut.

Exempel kan vara konsekvent rörelsedjup, stabilt tempo eller god kroppslinjering, förutsatt att analysen faktiskt stödjer observationen.

### What to Improve

Identifiera de viktigaste förbättringsområdena.

Förklara vad som observerades och varför det kan vara relevant.

Prioritera de mest betydelsefulla observationerna.

### How to Improve

Ge konkreta och begripliga instruktioner för nästa försök.

Använd så långt möjligt övningsspecifika, handlingsbara råd som användaren kan omsätta direkt.

### Review This Moment

Koppla relevanta observationer till videons exakta tidpunkt eller rörelsefas.

Användaren ska kunna se det moment som feedbacken gäller.

### Detailed Metrics

Presentera kompletterande information om repetitioner, tider, vinklar, tracking och andra mätvärden längre ner i resultatvyn.

Behåll detaljerad statistik för användare som vill granska analysen mer ingående.

## 8.4 Feedbackens kvalitet

Feedbacken ska vara:

- Individuellt anpassad.
- Pedagogisk.
- Konkret.
- Övningsspecifik.
- Vetenskapligt grundad.
- Lätt att förstå.
- Proportionerlig till analysens tillförlitlighet.

En användare ska kunna förstå vad som behöver förbättras utan omfattande förkunskaper inom biomekanik.

Samtidigt ska avancerade användare kunna granska underliggande teknisk information.

Undvik falsk precision och medicinska diagnoser.

---

# 9. INTERACTIVE VIDEO REVIEW & TIMELINE

Den nuvarande placeringen av Timeline behöver förbättras.

Användaren ska kunna navigera mellan analysens olika tidpunkter samtidigt som originalvideon är synlig.

## 9.1 Desktop

Undersök möjligheten att placera videon tillsammans med Timeline i en gemensam responsiv layout.

Exempelvis:

- Video på ena sidan.
- Timeline och observationer på den andra.
- Gemensamma playback controls.
- Tydlig markering av aktiv tidpunkt.

Användaren ska kunna välja en observation och omedelbart se det tillhörande videomomentet.

Undvik att användaren behöver scrolla fram och tillbaka mellan video och analytiska resultat.

## 9.2 Mobil

Skapa en motsvarande funktion anpassad för mindre skärmar.

Undersök exempelvis:

- Kompakt Timeline.
- Horisontellt scrollbar tidslinje.
- Observationer direkt under videon.
- En videospelare som förblir tillgänglig när relevanta analysmoment granskas.
- Touch-anpassade playback controls.

Välj den layout som ger bäst användbarhet med begränsat skärmutrymme.

## 9.3 Advanced Analysis

Säkerställ att även information under Advanced kan kopplas till videospelaren.

Detta gäller exempelvis:

- Enskilda repetitioner.
- Turnaround angles.
- Ledvinklar.
- Avvikande rörelsemoment.
- Identifierade rörelsefaser.

När användaren trycker på en sådan observation ska videon automatiskt hoppa till rätt tidpunkt och börja spela upp det relevanta momentet.

Överväg automatisk loopning av korta relevanta rörelsesekvenser.

Ge användaren kontroll över loopning, pausning och återgång till normal uppspelning.

---

# 10. PHASE 6 — REBUILD AND VALIDATE EXERCISE ANIMATIONS

**Rekommenderad resonemangsnivå: Extra High för biomekanik och gemensam rörelselogik.**

När den nya människomodellen är färdig ska du granska samtliga befintliga individuella träningsanimationer.

Varje animation ska granskas utifrån verkliga referenser för hur övningen utförs.

Använd lämpliga och tillförlitliga instruktionsvideor, anatomiska referenser, rörelsedata och biomekaniska källor.

Dokumentera relevanta referenser.

## 10.1 Övningsspecifik granskning

För varje befintlig animerad övning ska du kontrollera:

- Startposition.
- Grepp.
- Handplacering.
- Fotplacering.
- Kroppslinjering.
- Ledvinklar.
- Rörelsefaser.
- Rörelsebana.
- Koncentrisk fas.
- Excentrisk fas.
- Stabilisering.
- Ytterlägen.
- Kontakt med träningsutrustning.
- Kroppens tyngdpunkt.
- Fysisk rimlighet.
- Anatomisk deformation.
- Muskelplacering under rörelse.
- Synlig clipping.

Jämför hela animationen med ett trovärdigt verkligt exempel.

Ta hänsyn till att korrekt övningsteknik kan ha flera anatomiskt och biomekaniskt rimliga variationer.

Skapa självständiga animationer grundade på den observerade övningstekniken.

## 10.2 Chin-up

Granska särskilt Chin-up.

I den nuvarande animationen ser armarna relativt normala ut i bottenläget men böjs onaturligt utåt under rörelsen.

Axlarna kan också svälla upp kraftigt.

Kontrollera hela rörelsen med särskild uppmärksamhet på:

- Armbågens rörelse.
- Överarmens position.
- Skulderbladens rörelse.
- Axelns rotation.
- Handens förankring vid stången.
- Muskeldeformation.
- Naturlig rörelsebana.

Identifiera om problemet kommer från modellens rigg, rörelselogik eller en kombination av dessa.

## 10.3 Forearm Plank

Granska:

- Underarmarnas rotation.
- Armbågarnas placering.
- Axelposition.
- Kroppslinjering.
- Handplacering.
- Muskeldeformation.
- Kontakt med underlaget.

Eliminera den extrema vridningen av underarmsmusklerna.

## 10.4 Hip Thrust

Förbättra modellens handplacering under Hip Thrust.

Kontrollera att händerna, armarna och greppet är naturligt placerade i förhållande till kroppen och träningsutrustningen.

Granska hela rörelsen utifrån realistiska referenser.

## 10.5 Gemensamt valideringssystem

Skapa återanvändbara kontroller för:

- Ledvinklar.
- Benlängder.
- Rotationer.
- Muskelinfästningar.
- Oavsiktlig mesh-stretching.
- Kollisioner.
- Kontaktpunkter.
- Balans.
- Onaturliga volymförändringar.
- Geometrisk stabilitet.

Använd automatiserade kontroller där det är möjligt.

Komplettera alltid med visuell granskning från flera vinklar.

Verifiera hela animationens tidslinje, inklusive mellanlägen och övergångar.

Skapa en dokumenterad valideringsmatris där varje befintlig animation har individuell status och referensunderlag.

---

# 11. GRAPHICS & PERFORMANCE

Integrera den nya modellen med de optimeringar som genomförts under Phase 3.

Bevara eller förbättra:

- Modellens laddningstid.
- Mobilens renderingsprestanda.
- Muskelinteraktionernas respons.
- Cachelagring.
- Förladdning.
- Återanvändning av modellresurser.
- Adaptiv grafikkvalitet.
- Minneshantering.
- GPU-prestanda.

Undersök komprimerade modellformat, optimerad topologi och lämpliga LOD-nivåer.

Prioritera en hög visuell grundkvalitet och en stabil användarupplevelse.

Modellen ska kunna förberedas i bakgrunden och visas med minimal väntetid när användaren öppnar en relevant vy.

Undvik onödig rendering när modellen inte visas.

---

# 12. QUALITY GATES

Den nya modellen ska genomgå flera tydliga kvalitetskontroller innan den gamla modellen ersätts.

## Gate A — Static Anatomy

Verifiera:

- Kroppsproportioner.
- Huvud och ansikte.
- Kroppskonturer.
- Händer och fötter.
- Sammanhängande geometri.

Granska från samtliga relevanta kameravinklar.

## Gate B — Rigging & Extreme Poses

Stress-testa modellen i:

- Fullt utsträckta armar.
- Full armbågsflexion.
- Överarmsrotation.
- Pronation och supination.
- Hangs.
- Djupa knäböj.
- Planche.
- Handstand.
- Forearm plank.
- Övriga relevanta ytterlägen.

Verifiera att kroppen behåller anatomiskt rimliga former.

## Gate C — Muscle Geometry

Kontrollera varje muskelgrupp individuellt.

Verifiera:

- Placering.
- Form.
- Infästningar.
- Deformation.
- Markering.
- Glow.
- Hover.
- Touch.

## Gate D — Animation Validation

Granska varje befintlig animation mot verkligt referensmaterial.

Verifiera tekniskt och visuellt att övningen fungerar genom hela rörelsen.

## Gate E — Application Integration

Verifiera:

- Body.
- Anatomy.
- Activity.
- Recovery.
- Exercise Library.
- Muskelmenyer.
- Mobilinteraktioner.
- Desktopinteraktioner.

## Gate F — Performance

Mät relevanta prestandavärden och kontrollera att den nya modellen fungerar stabilt på representativa mobilenheter och desktop så långt tillgängliga testverktyg tillåter.

Om ett kvalitetskrav inte uppfylls ska du identifiera grundorsaken och gå tillbaka till den relevanta utvecklingsdelen.

Dokumentera begränsningar som inte kunnat verifieras.

---

# 13. RESOURCE MANAGEMENT

Fortsätt använda det befintliga systemet för kontinuitet, checkpoints och sparad utvecklingsstatus.

Rekommenderade resonemangsnivåer:

- Anatomisk förstudie och modellarkitektur: Extra High.
- Ny grundgeometri: Extra High.
- Rigging och muskeldeformation: Extra High.
- Anatomisk muskelgranskning: Extra High.
- Coachens avancerade analyslogik: Extra High.
- Återintegration av befintliga funktioner: High.
- Grafikoptimering: High.
- Menyövergångar och enklare UI-arbete: Medium.
- Resultatvyns visuella implementation: Medium/High.
- Biomekanisk animationsvalidering: Extra High.

Pausa vid motiverade byten av resonemangsnivå.

Innan en paus:

1. Spara arbetet.
2. Uppdatera utvecklingsdokumentationen.
3. Dokumentera genomförda tester.
4. Beskriv nästa delmoment.
5. Rekommendera resonemangsnivå.
6. Invänta att jag ändrar inställningen och ber dig fortsätta.

Undvik onödiga pauser mellan uppgifter som kan genomföras effektivt på samma resonemangsnivå.

---

# FINAL OBJECTIVE

Jag vill att du lägger betydande tid och omsorg på den nya modellen.

Hela konstruktionen ska planeras med framtida animationer, anatomisk trovärdighet, naturliga deformationer och mobilprestanda i åtanke.

Ta inga genvägar som återintroducerar de tidigare problemen.

Granska resultatet självkritiskt från en användares perspektiv.

Om en kroppsdel, muskel, rörelse eller deformation ser uppenbart onaturlig ut ska du undersöka orsaken och korrigera den innan arbetet betraktas som färdigt.

Behåll H-FORMs etablerade funktionalitet och visuella identitet.

Målet är en ny, anatomiskt trovärdig, tekniskt robust och visuellt exceptionell modell tillsammans med en Coach som ger användaren meningsfull och praktiskt användbar teknikfeedback.

Uppdatera den befintliga utvecklingsplanen med detta uppdrag och genomför arbetet i den mest lämpliga fasordningen.
Det finns fortfarande ett problem med upprepad synkronisering av Hevy Activity.

Problemet uppstår exempelvis när jag:
1. Öppnar Body.
2. Navigerar till Recent Workouts.
3. Går tillbaka till H-FORM.
4. Öppnar Body igen.
Då behöver Hevy Activity synkroniseras på nytt, trots att informationen redan har laddats in.

Undersök grundorsaken till detta och korrigera den.

Kontrollera särskilt om navigeringen orsakar:
- Återinitialisering av applikationen.
- Förlust av gemensamt applikationstillstånd.
- Onödig tömning av cache.
- Upprepade API-anrop.
- Upprepad bearbetning av träningshistoriken.
- Återinitialisering av Body, Activity eller Recovery.
Skapa en gemensam och konsekvent datakälla för samtliga vyer som använder Hevys träningsdata.

Redan hämtad information ska finnas kvar när användaren navigerar mellan exempelvis Home, Recent Workouts, Body, Activity, Recovery och Coach.

Om användaren tillfälligt lämnar H-FORM och sedan återvänder ska tidigare hämtad information kunna visas direkt där det är möjligt.

Uppdatera informationen i bakgrunden när nya träningspass eller förändringar upptäcks.

En fullständig omsynkronisering ska endast göras när det faktiskt behövs.

Säkerställ att cache separeras mellan användare, att utloggning hanteras säkert och att informationen fortfarande hålls aktuell.

Målet är att navigeringen ska kännas omedelbar genom hela applikationen.
Justera tidigare instruktioner för H-FORMs laddningsanimation.

Jag vill att den initiala laddningsupplevelsen ska kännas genomarbetad och vara en del av H-FORMs visuella identitet.

Vid en fullständig kallstart får laddningsskärmen medvetet visas under en kort stund så att användaren hinner uppleva animationen.

Använd den tidigare beskrivna våggrafiken från Movement Understood som grund för upplevelsen.

Skapa en sekvens där:
1. H-FORMs laddningsskärm visas.
2. Våggrafiken animeras på ett dynamiskt och modernt sätt.
3. Applikationens resurser förbereds i bakgrunden.
4. Laddningsskärmen övergår mjukt till Home.
5. Våggrafiken visuellt integreras med Movement Understood-elementet.
Undersök en avsiktlig minsta visningstid på ungefär 1,5–2 sekunder och finjustera den utifrån hur animationen upplevs.

Denna förlängda introduktion ska huvudsakligen visas när användaren:
- Öppnar applikationen på nytt efter att den har stängts.
- Startar den installerade webbappen från ett helt avslutat tillstånd.
- Genomför en fullständig ny inladdning.
Den ska inte visas vid:
- Vanlig navigering mellan sidor.
- Byte mellan Body, Recovery, Activity och Coach.
- Kortvarigt byte mellan Hevy och H-FORM.
- Återgång till en redan aktiv appsession.
Undvik duplicerade introduktionsanimationer vid OAuth-omdirigeringar och interna sidbyten.

Respektera användarens inställningar för reducerad rörelse.
När H-FORM har utvecklats till en installerbar PWA vill jag att kameraupplevelsen ska kännas så lik en vanlig mobilapp som möjligt.

Önskat användarflöde:
1. Användaren väljer en övning.
2. Användaren trycker på Open Coach.
3. Coach öppnas.
4. Kamerans livebild visas automatiskt när användaren redan har beviljat kamerabehörighet.
5. Tillgängliga kamerakontroller och analysalternativ visas.
Användaren ska så långt plattformen tillåter slippa bevilja kamerabehörighet vid varje ny analys.

Undersök och implementera lämplig hantering av:
- MediaDevices API.
- Permissions API där det stöds.
- Bestående kamerabehörigheter.
- Kamerainitialisering.
- Installerad PWA på iOS och Android.
- Återgång från bakgrundsläge.
- Växling mellan fram- och bakkamera.
- Tidigare kameraval.
- Tillgängliga kameralinser.
- Zoom och flashlight.
- Nekade eller återkallade behörigheter.
Kameran ska aktiveras när användaren öppnar Coach och frigöras när den inte längre behövs.

Bevara tidigare fungerande kamerakontroller från Coach v4.2.2 och senare versioner.

Om operativsystemet eller webbläsaren kräver att användaren godkänner kameran på nytt ska detta hanteras naturligt och med så få extra steg som möjligt.

Kringgå aldrig plattformens säkerhets- eller integritetsmekanismer.

Verifiera funktionen separat i vanlig mobilwebbläsare och i installerat PWA-läge.
Prioritet: Sen utvecklingsfas, före slutlig kvalitetssäkring.

Jag vill att betydligt fler övningar ska få fullständigt Motion Coach-stöd, utöver de övningar som endast erbjuder Basic Analysis.

När Coachens grundarkitektur, repetitionsräkning, statiska tidtagning och avancerade feedbacksystem fungerar ska du successivt utöka Motion Coach-biblioteket.

Prioritera övningar utifrån:
- Popularitet.
- Teknisk komplexitet.
- Användarnytta.
- Vanliga teknikfel.
- Tillförlitlighet vid kamerabaserad analys.
- Tillgång till trovärdigt referensmaterial.
Utöka stödet för exempelvis:
- Styrketräning med skivstång.
- Hantelövningar.
- Kabelövningar.
- Kroppsviktsövningar.
- Calisthenics.
- Statiska hållövningar.
- Utvalda maskinövningar där rörelsen kan analyseras tillförlitligt.
Varje övning med fullständigt Motion Coach-stöd ska ha relevanta övningsspecifika analyskriterier, tydlig feedback, rekommenderad kameravinkel och individuell validering.

Återanvänd gemensam analyslogik för närbesläktade övningar där det är tekniskt lämpligt.

Behåll Basic Analysis för övningar som ännu saknar tillräckligt verifierat Motion Coach-stöd.

Genomför denna expansion efter att kärnsystemen fungerar stabilt och innan den slutliga kvalitetssäkringen inför Hevy Labs.
Integrera dessa kompletteringar i den befintliga utvecklingsplanen.

Prioritera cachingproblemet vid nästa lämpliga tillfälle.

Integrera laddningsanimationen med det tidigare uppdraget för Movement Understood.

Implementera kameraförbättringarna i samband med Coach-utvecklingen och PWA-anpassningen.

Placera den omfattande expansionen av Motion Coach-biblioteket sent i utvecklingsplanen.

Fortsätt använda tidigare etablerade checkpoints, kvalitetskrav och rekommendationer för resonemangsnivå.