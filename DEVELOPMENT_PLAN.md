# H/FORM · Produktionsplan

Baslinje 8be2026. Bevara fem flikar, befintlig design och logotyp, engelska i appen och lokal videoanalys. [Uppdraget](MASTER_PROMPT.md) definierar detaljkraven. [Status](PROGRESS.md) styr återstart.

| Ordning | Nivå | Leverans och godkännandekrav |
| --- | --- | --- |
| 0 | MEDIUM | Fastställ version, beroenden, AI, regler och risker. Kontrollera baslinjen innan appkod ändras. |
| 1 | HIGH | Reproducera första felet separat från returfelet. Testa förlorad state-cookie, behörighetsfel, exakt retry, timeout, tokenförnyelse och säker sessionslagring. Styr alla giltiga ingångar till /app. Verifiera i preview och med riktiga webbläsare före produktionsbeslut. |
| 2 | EXTRA HIGH | Reproducera hål, armhålor och penetration med låsta vinklar. Justera bindyta och deformation före muskler, händer, ansikte och utrustning. Jämför samma poser, alla rörelser och tidskostnad mot 4.3.23. |
| 3 | HIGH → MEDIUM | Mät laddning, tracking och touch på mobil. Prioritera träffytor, muskelmeny, gymflöde och isolerad användarcache med invalidering vid utloggning. |
| 4 | HIGH | Utgå från nuvarande failure- och notislogik. Validera belastningsförklaring, flerspråkiga negationer, avvikelse och användarens möjlighet att korrigera. Ingen medicinsk diagnos. |
| 3–4 uppföljning | HIGH | Säkerställ delad cache för Recent workouts och Body, isolerade sessioner och bakgrundskontroll. Förfina våg och muskelmeny. Behåll validerade funktioner i Recovery. |
| 5.1 | EXTRA HIGH | Reproducera räknarens nuläge med lokala tidsserier. Testa hela och partiella reps, uppstart, pauser, tappade bildrutor, låg säkerhet och återfångad person. Separera statisk tid från dynamiska repetitioner. |
| 5.2–5.4 | EXTRA HIGH | Övningsspecifik analys, täckning och osäkerhet. Koppla styrkor, prioriterad förbättring, konkret råd och tidsstämplat videobevis till uppmätta observationer. Avstå vid otillräcklig vinkel eller spårning. |
| 5 resultat och kamera | HIGH | Följ avsnitt 8–9 i tillägget. Visa originalvideo med tidslinje bredvid på stor skärm och kompakt under videon på mobil. Advanced, vinklar, faser och reps söker till relevant sekvens med paus och valbar loop. Kontrollera redan beviljad kamera vid öppning, frigör vid avslut och bevara linsval, byte, zoom och lampa. |
| 2.1 reviderad | EXTRA HIGH | Efter Coach. Anatomisk referensstudie och teknisk plan före modellering. Helt ny grundgeometri, topologi, rigg, rotationer, vävnad och muskelfästen. Ingen återanvändning av tidigare basnät. Bevara ID, data och interaktioner via ett separat gränssnitt. Kontroll A–C. |
| 6 | EXTRA HIGH | Kontroll D för samtliga övningar mot referenser med flera kameravinklar och hela cykler. Prioritera Chin-up, Forearm Plank och Hip Thrust. Kontroll E–F före modellbyte. |
| 7 | HIGH | PWA, offlinegränser, uppdatering och behörigheter. Verifiera kamera och återgång separat i iOS och Android, webbläsare och installerat läge. |
| 8 | MEDIUM / HIGH | Tillgänglighet, muskelmenyer, gestavbrott, felåterhämtning och laddningsflöden. |
| 8 utökning | EXTRA HIGH | Utöka Motion Coach först efter stabil kärna. Prioritera användarnytta, tillförlitlighet, popularitet, komplexitet och referenser. Behåll Basic Analysis tills varje profil har egna kriterier, kameravinkel och verifierad feedback. |
| 9 | HIGH | Genomför hela användarresan, prestanda- och AI-granskning. Kontrollera regler, åtkomst för jury, integritet och låst demoversion inför inlämning. |

Före varje fas läses motsvarande avsnitt i originalet. Spara avgränsade commits, uppdatera status, beslut och QA efter varje delmoment. Verifiera rätt SHA i Vercel Preview innan en produktionsändring. Vid betydande byte av resonemangsnivå används checkpointformatet i uppdraget.

Prioritera en demonstrerbar kedja från Hevy-pass via Body till begriplig teknikfeedback om tiden blir knapp. Skjut upp ofärdiga experiment. Inga ändringar av användarens rutiner eller nya kostnader utan godkännande.

## Styrande revidering

[Fullständig revidering](docs/REVISED_PHASE_2_1.md) ersätter den tidigare 2.1-instruktionen och kompletterar fas 5–6 samt kamera, start och synk. 4.3.28c är en jämförelsepunkt. Tidigare tester gäller bara den version de utfördes på. Före modellbyte krävs godkända kontroller A–F i QA_CHECKLIST.md. Vid avvikelse återupptas ansvarigt moment. Prototypen utvecklas isolerat från fungerande vyer.

## Fas 5 · Efter den lokala analysen

Mätning och återkoppling för 5.1–5.3 finns som testbar grund i [fasrapporten](docs/PHASE_5.md). Behåll de experimentella beteckningarna. Nästa moment på HIGH är spelarens samordning med tidslinje och avancerad analys på dator och telefon enligt revideringens avsnitt 9. Behåll fungerande filimport och manuell kamera. Hantera behörigheter, återgång och frigöring tillsammans med spelarens livscykel.

Samla därefter profilmetadata och valideringsstatus enligt 5.4 utan att utöka Motion-märkning på syntetiskt underlag. Pröva räknare och råd på manuellt märkta filmer när de finns. Återgå till EXTRA HIGH för ändringar i analysregler eller biomekanik. Prioritera den reviderade anatomiska förstudien efter Coach. Den breda biblioteksutökningen ligger kvar sent före slutkontrollen.

## Övergång från Coach till reviderad 2.1

Resultatvy, tidslinje, övningsregister och behörighetsflöde är implementerade i förhandsversionen. Se [fas 5](docs/PHASE_5.md). Behåll separat verifiering av verkliga filmer och fysisk hårdvara öppen. Kontrollera återgång i installerat läge i fas 7. Ge inga fler övningar Motion-status före den senare individuella valideringen.

Nästa utvecklingsmoment är den anatomiska förstudien enligt [revideringen](docs/REVISED_PHASE_2_1.md) avsnitt 2–5, på EXTRA HIGH. Inventera källor och användningsrätt, kroppsproportioner, ledaxlar, rörlighet och muskelinfästningar. Beskriv topologi, ledplacering, hudvikter, rotation, kollisionskontroll, material, mobilbudget och verifiering A–F innan första prototypen. Behåll existerande 3D som funktionell referens under arbetet.

### Reviderad 2.1 · Genomförande

[Förstudie och teknisk plan](docs/ANATOMY_REBUILD.md) föregår första ytan på feature/anatomy-rebuild. Fortsätt med A fristående, därefter B–C och fas 6 enligt D–F. Behåll befintlig app under utprovningen.

### Reviderad 2.1 · Jämförelse av ansikten

Jämför de två alternativen i /anatomy-lab/#face. Behåll exakt samma kroppsform som i 5750aab. Efter den visuella granskningen av A följer separat rörelseprov för B. Börja med lokala ledaxlar, räckvidd, pronation och armbågsflexion. De nya ansiktsvarianterna får samma huvudben. Ingen växling i appen innan A–F är godkända.

Senaste alternativ i A är Sculpted och Soft med tydligare käklinje. Den ansiktslösa varianten finns i b9909a9. Använd fortsättningsvis Soft som den mjukare varianten.

Kontrollera fortsättningsvis haka, övre hals och okbåge även i profil med huvudrotation och nackflexion. De nya formvarianterna använder HFF2 och en separat övergång till halsen.

### Reviderad 2.1 · Fortsättning av B

Efter provet för hals, armbåge och underarm i /anatomy-lab/#motion följer skuldergördeln. Kalibrera först nyckelben, skulderbladets bana och överarmsrotation vid ensidigt och dubbelsidigt armlyft. Mät armhålans deformation och avstånd mellan hand och stång vid övergång till häng. Följ upp med handled och grepp, bäcken, ryggrad och ben samt sammansatta ytterlägen enligt docs/ANATOMY_REBUILD.md. Låt befintlig app ligga kvar under granskningen.

### Filmåterkoppling under B

Proven för hals, armbåge och underarm har reviderats efter 5fa7e87 med Hevys filmer som visuell referens. Bevara mätningarna av skuldrans förflyttning vid ren huvudrörelse och underarmens tvärsnitt. Vid nästa steg med armlyft ska skulderbladet få egen rörelse. Kontrollera då även kombinerad nackrörelse och axellyft. För första hängprovet behövs båda händerna synliga, mätning av grepp mot stång och kontroll från sidan, framifrån och bakifrån. Stegen för handled, fingrar, ben och hela övningar kvarstår.

### Reviderad 2.1 · Efter Natural

Jämför ansiktet med Realistic i samma vy. Bevara alla fyra versionerna under granskningen. Nästa separata moment är en första avgränsad muskelmarkering i labbet. Använd befintliga ID:n i tools/anatomy-next/muscles.json och kontrollera att markeringen följer huden i vila och rörelse samt kan väljas från rätt sida. Börja med överarmen som redan har ett rörelseprov. Fortsätt med resterande markeringar och skuldergördeln enligt B. Behåll den aktiva appen tills hela valideringen är klar.

### Efter Studio

Behåll Studio och de tidigare fyra alternativen till den visuella granskningen. Kontrollera att muskelval följer hudytan i båda geometrierna genom armbågsböjningen. Skuldergördel, fler muskler och fullständiga övningar kvarstår i labbet.

### Efter första muskelprovet

Fortsätt i labbet med triceps och gränsen mot deltoideus. Pröva synligheten från baksidan och verifiera att en skymd muskel inte går att välja genom armen. Hantera brachialis som en djup struktur. Jämför först med användarens visuella återkoppling på Studio. Återstående 56 muskelidentiteter, skulderrörelser och överföringen till produktion kvarstår.

### Efter axel och överarm

Nästa separata moment på EXTRA HIGH är underarmens böjare, sträckare och brachioradialis (11–13). Börja i neutralt läge. Följ tum- och lillfingersidan genom pronation och supination i båda geometrierna. Kontrollera armbågsvecket mot biceps och triceps, låt färggränser följa de fysiska konturerna och jämför samma rörelse med färg av och på. Kontrollera både markeringens utkant och träffytan från flera vinklar. Bevara Studio, armarnas längd och föregående rörelseomfång. Därefter återstår övriga muskel-ID:n, skuldergördelns rörelser, fullständiga övningar, fysisk enhet och separat integrationsgranskning.

### Efter underarmens översikt

Nästa moment på EXTRA HIGH är att pröva underarmens individuella delar i katalogen, ID 50–54. Börja med pronator teres och dess sneda förlopp från insidan av armbågen mot strålbenet. Granska sedan handledens radiella och ulnara böjare och sträckare på båda armarna. Behåll översikten 11–13 som standard och kontrollera att detaljvalen inte ger överlappande träffytor eller dubbelräkning. Samordnad skulderrörelse, övriga muskel-ID:n, fullständiga övningar och fysisk telefon återstår.

### Efter underarmens detaljval

Pröva bröstets två synliga delar och pectoralis minor som separat djup projektion. Låt bröstkonturen följa den befintliga geometrin. Kontrollera bröstbenets mittlinje och kanten mot främre deltoideus. Granska från flera vinklar och behåll det tidigare valet på armen.

### Efter bröstet

Fortsätt på EXTRA HIGH med övergången från bröstkorg till bål. Utgå från nuvarande bröstgräns vid kartläggning av rectus abdominis (14), yttre sneda bukmuskeln (15) och serratus anterior (44). Visa inre sneda bukmuskeln (16) och transversus abdominis (17) som aktiva djupval. Använd samma kontroller av överlappning, silhuett, val och rörelse från flera vinklar. Skulderbladets samordnade rörelse och prov i fullständiga övningar är fortsatt separata uppgifter.

### Efter regionerna

Visa ytornas placering tillsammans i en separat helkroppsvy med länk till varje detaljval. Behåll Body som neutral ingång. Undvik att rita översikt och detaljer på samma yta. Behåll de individuella musklerna och djupvalen åtkomliga via tangentbord.

### Efter helkroppskartan

Nästa steg på EXTRA HIGH är att pröva skulderbladets samordning med överarmen. Mät kontakten med bröstkorgen och följ markeringarna från vila till lyft i flera vinklar. Bevara den nuvarande viloposen och armarnas befintliga rörelsetester som referens. Kontrollera därefter fullständiga övningar med utrustning och prestanda på fysisk mobil före eventuell överföring till Body.

### Efter sidolyftet

Fortsätt på EXTRA HIGH med ett rörelseplan i taget. Börja med en press där armbågen kan böjas under samtidig höjning av överarmen. Låt handled och grepp följa samma kedja. Kontrollera rörelsen utan vikt före redskap, och mät kontakten mot huvudet, axeln och händerna genom hela cykeln. Sidolyftets vinklar gäller enbart det befintliga plan som testats. Behåll det nya labbet skilt från träningsappens övningsbibliotek tills övergången har validerats.

### Efter axelpressen

Nästa steg på EXTRA HIGH är att pröva samma greppmodell i curl med vridning. Mät frigång mot axel, bål och underarm med båda vikterna. Verifiera därefter övergången till övningsbiblioteket och prestanda på fysisk enhet innan någon produktionsändring.

### Efter curlvarianterna

Pröva en isolerad koppling mellan övningsbiblioteket och labbet för de två validerade greppen. Kontrollera exakta övnings-ID:n och återgång till samma filter och rulläge. Behåll befintlig visning för övriga övningar. Mät laddtid och bildfrekvens på fysisk mobil före produktionsbyte.

### Efter förhandsprovet i Exercises

Prova stående och liggande läge på fysisk telefon. Mät tid till första användbara bild, bildfrekvens och minne vid upprepade öppningar. Verifiera även en inloggad Hevy-synk, favoriter och viktval. Behåll provet separat under tiden.

### Efter övningsspelaren

Kontrollera telefonens WebGL-minne och uppspelning vid upprepade öppningar. Behåll opt-in tills ordinarie viktvisning, historik och favoritflöde är verifierade. Nästa rörelsearbete är kontroll D för Chin-up, Forearm Plank och Hip Thrust. Behåll labbets utvecklingskontroller utanför appen.
