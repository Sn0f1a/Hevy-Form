# QA · H/FORM

## Fas 0

- [x] Tested · GitHub main och Vercel production READY överensstämmer. /app svarade 200 med 4.3.23.
- [x] Tested · node --test tests/*.test.mjs gav 51 av 51 godkända. Felaktig äldre standardretur ingår i testförväntningarna.
- [x] Tested · lokal retry-reproduktion med simulerade externa svar enligt docs/PHASE_0.md. Originalprompt och arkiv kontrollerade med cmp.
- [ ] Pending validation · verkligt första mobilfel, autentiserad retur, fysisk enhet, nätavbrott och enhetsmätningar. Ingen ny visuell ändring eller Device verified i fas 0.

För varje kontroll ska bevis, datum, version och miljö skrivas intill status. Implemented, Tested, Visually verified och Device verified redovisas separat. En tom ruta betyder Pending validation för det nya uppdraget.


# PHASE 1 — AUTHENTICATION, OAUTH & VERSION CONSISTENCY


**2026-12-29 · 4.3.24 · Implemented och Tested i angiven miljö.** [Granskning och reproduktion](docs/PHASE_1.md). Avprickning för 1.1 avser återskapat beteende på 8be2026 och verifierad rättning med simulerade svar. Övriga kryss avser granskad kod, testmiljö eller publik HTTP-kontroll. Inget Device verified.

- [x] Tested · Node på Linux, 59 av 59 godkända inklusive nio authfall och två routingtester. Ingen riktig tokenväxling.
- [x] Tested · Vercel Preview 9d0620f gav 4.3.24 på /app och äldre ingångar, separat /app/history, private, no-store samt kontrollerat 400-svar på tom callback. Login överlämnades till den registrerade produktionsvärden.
- [x] Tested · Chromium och WebKit på Linux, isolerade kontexter 390 och 1366 px, lokal HTTPS, simulerad leverantör och databas. Avslag, ny anslutning, sessionscookie, omladdning, utloggning i två flikar, saknad cookie, utgången session, 503 och ny synk. Chromium 390 testade även återgång till Recovery och simulerad återaktivering av annan flik.
- [x] Visually verified · Granskat skärmbilder av Profile och felsida med simulerad data. UI och viktflöden testade separat med tools/ui-smoke.py och tools/lift-smoke.py vid båda bredderna.
- [ ] Pending validation · Exakt första fel på telefonen. Riktig Hevy-auktorisering och synk mot privat konto, verklig appväxling, långsam mobilanslutning och operativsystemen i 1.5 återstår. Miljövariabler kontrollerades genom kod och publik omdirigering. Hemliga värden lästes aldrig.

- [x] Tested · Slutlig appkod 4416170 i Vercel Preview var READY. / och /coach-v42.html visade 4.3.24, äldre Motion och Feedback visade aktuella sidor. /api/exercises gav 401 utan session. Tom callback gav 400 med Connection reference. Preview skickade Recovery till rätt produktionsvärd innan en cookie sattes.
- [x] Tested · Chromium 390 verifierade serverns 303 med bodyView=Recovery, valt läge Recovery, laddad aktivitet med simulerad historik och rensad parameter i adressfältet. Den andra fliken kunde återuppta samma vy.
- [ ] Pending validation · WebKit 1366 rapporterade sporadiska åtkomstfel vid upprepade sidbyten. Efter skyddet för bakgrundsladdning passerade inloggningssviten och fem cykler med ny sida och omladdning efter att Sign in syntes. Ett separat stresstest med omedelbar navigering innan första synken var färdig gav fortfarande avbrutna hämtningar av modell och övningar. Sista sidan laddade modellen. Kontrollera kall cache och snabb navigering i Safari i fas 2.13. Orsaken på webbläsarnivå är inte säkerställd.

## 1.1 Nuvarande problem

- [x] Jag öppnar H-FORM.
- [x] Jag loggar in med Hevy.
- [x] Jag kommer till en felsida som säger att något har gått fel.
- [x] Jag trycker på "Försök igen".
- [x] Jag loggar in med Hevy igen.
- [x] Inloggningen lyckas, men jag omdirigeras till en äldre version av H-FORM.
- [ ] Varför första inloggningsförsöket misslyckas.
- [x] Varför det andra försöket leder till en äldre version.

## 1.2 Fullständig autentiseringsgranskning

- [x] Hevy OAuth-flödet.
- [x] Redirect URIs.
- [x] OAuth callback.
- [x] Authorization code exchange.
- [x] State validation.
- [x] PKCE, om det stöds eller används.
- [x] Token expiration.
- [x] Token refresh, om det stöds.
- [x] Session persistence.
- [x] Cookies.
- [x] SameSite-inställningar.
- [x] Secure cookie attributes.
- [x] Browser storage.
- [x] Cross-origin requests.
- [x] Vercel deployment-konfiguration.
- [x] Environment variables.
- [x] Production URLs.
- [x] Preview deployment URLs.
- [x] Äldre versionsspecifika HTML-filer.
- [x] Hardcoded redirects.
- [x] Routing.
- [x] Cache headers.
- [x] Service workers, om sådana redan finns.
- [ ] Safari och Chrome på mobil.
- [ ] Hantering av externa webbläsare och återgång från Hevy.

## 1.3 Enhetlig produktionsversion

- [x] Inloggning leder till rätt aktuell produktionsversion.
- [x] Retry-flödet inte leder till en äldre version.
- [x] Gamla länkar hanteras på ett kontrollerat sätt.
- [x] Utvecklings- och previewmiljöer inte blandas ihop med produktion.
- [x] Befintliga användarsessioner hanteras korrekt.
- [x] Framtida uppdateringar inte återintroducerar samma problem.

## 1.4 Sömlös inloggning

- [x] Användaren trycker på "Continue with Hevy".
- [x] Användaren autentiserar sig.
- [x] Användaren återvänder till rätt H-FORM-version.
- [x] Relevant data synkroniseras.
- [x] Applikationen blir användbar utan ytterligare manuella steg.
- [x] Första inloggning.
- [x] Återkommande användare.
- [x] Utloggning.
- [x] Utgångna sessioner.
- [x] Avbruten autentisering.
- [x] Nekad behörighet.
- [x] Tillfälliga nätverksfel.
- [x] Upprepade inloggningsförsök.
- [ ] Återgång från externa appar.
- [x] Öppning i ny flik.
- [x] Uppdatering av sidan.

## 1.5 Testmatris

- [ ] iOS Safari.
- [ ] iOS Chrome.
- [ ] Android Chrome.
- [ ] Windows Chrome.
- [ ] Windows Edge.
- [ ] Desktop Safari där det är tillgängligt.
- [x] Privat webbläsarsession.
- [x] Ny användarsession.
- [x] Befintlig användarsession.
- [x] Utgången session.
- [ ] Långsam nätverksanslutning.
- [x] Återgång efter OAuth.
- [ ] Installerad PWA när den senare implementerats.

# PHASE 2 — BODY & 3D MODEL FINALIZATION


**2026-12-29 · feature/body-surface · del 2a.** Före och efter med tools/motion-audit/detail.py, Chromium med programvarurenderad WebGL. Kontrollerat häng, drag och toppläge från sex vinklar. tests/surface.test.mjs kontrollerar kantantal och riktning samt alla UV-sömmar i sex rörelser vid 13 tidpunkter. Riktade triangeltester i elva lägen av tio profiler vid sammanlagt 99 tidpunkter efter korrigering av underarmsstöd. Ingen träff i testade par. Separat undersökning av överarmens egna veck visar att en sluten yta fortfarande kan vika sig vid maximal böjning, bland annat i Commando pull-up. Fysisk telefon återstår.

## 2.1 Hål i överarmarna

- [x] Mesh topology.
- [x] Vertex connectivity.
- [x] Skinning.
- [x] Bone weights.
- [x] Saknade faces.
- [x] Inverterade normals.
- [x] Felaktiga deformationer.
- [x] Separation mellan geometrier.
- [x] Backface culling.

## 2.2 Geometrin under armhålorna

- [x] Sammanhängande geometri.
- [x] Naturliga anatomiska övergångar.
- [ ] Korrekt deformation.
- [x] Mjuka övergångar mellan bröstkorg, axlar, rygg och överarmar.
- [ ] Inga synliga hål eller skarvar.

## 2.3 Armar som penetrerar torson

- [x] Axelns rotationscentrum.
- [x] Ledplacering.
- [ ] Scapulohumeral rörelse.
- [ ] Skulderbladens rörelse.
- [x] Skinning.
- [x] Deformation.
- [x] Överarmens position relativt bröstkorgen.

## 2.4 Fullständig geometrisk kvalitetskontroll

- [x] Hål.
- [x] Oavsiktliga öppna kanter.
- [ ] Överlappande ytor.
- [ ] Z-fighting.
- [ ] Inverterade normals.
- [ ] Onaturliga skarvar.
- [ ] Synliga avkapningar.
- [ ] Flytande geometrier.
- [ ] Felaktiga deformationer.
- [ ] Oavsiktlig clipping.
- [ ] Muskelgeometrier som penetrerar huden felaktigt.

## 2.5 Serratus anterior

- [x] Form.
- [x] Fiberorientering.
- [ ] Anatomiska infästningar.
- [x] Övergångar mot bröstmusklerna.
- [x] Relation till revbenen.
- [x] Integration med kroppens övriga geometri.

## 2.6 Serratus anterior och biceps short head

- [x] Kontrollerat den gemensamma hudytan och separata muskeletiketter mot OpenStax 11.5. Vyn från sidan visar att serratus följer revbenen och tonas bort vid armens gräns. Se referenser i docs/PHASE_2.md.


## 2.7 Gracilis och insida lår

- [ ] Anatomiskt rimliga infästningar.
- [x] Naturlig avsmalning.
- [x] Organiska övergångar.
- [ ] Korrekt relation till bäckenet.
- [x] Sammanhängande geometri.

## 2.8 Ansikte

- [x] Näsa.
- [x] Öron.
- [x] Käklinje.
- [x] Haka.
- [x] Kindben.
- [x] Ögonhålor.
- [x] Ögonbrynsregion.
- [x] Läppar.
- [x] Panna.
- [x] Övergång mellan huvud och nacke.

## 2.9 Händer och fingrar

- [x] Knogar.
- [x] Fingerleder.
- [x] Fingerproportioner.
- [x] Tummens anatomi.
- [ ] Handflatans form.
- [x] Fingrarnas naturliga böjning.
- [x] Grepp runt träningsredskap.

## 2.10 Fötter och tår

- [x] Separation mellan tårna.
- [x] Individuella tåformer.
- [x] Tåleder.
- [x] Fotvalv.
- [x] Häl.
- [x] Kontakt med underlaget.
- [ ] Övergång mellan fot och underben.

## 2.11 Bicep curl — träningsutrustning

- [x] Vänd eller omplacera weight selector pin så att den sitter på sidan mot personen som tränar och inte penetrerar ställningen.
- [x] Skapa realistiska övre infästningar för viktmagasinets guide rods.
- [x] Centrera viktmagasinet mellan maskinens stolpar.
- [x] Eliminera kollisionen mellan styrstång och pulley.
- [x] Kontrollera kabeldragning, trissor, viktplattornas rörelse och mekanisk frigång.

Tested och Visually verified · 2026-12-29, feature/body-surface, Chromium och Node. 25 faser för två varianter och tre simulerade belastningar. Testerna omfattar centrering, infästning, pinne, hål, frigång, tangenter och kabellängd. Tre detaljvyer inspekterade i WebGL.

## 2.12 Bevara befintliga kvaliteter

- [x] Primary muscle-färger.
- [x] Secondary muscle-färger.
- [x] Involved muscle-färger.
- [x] Weighted exercise-visualisering.
- [x] Hip flexors.
- [x] Modellens övergripande visuella identitet.

## 2.13 Modellprestanda

- [ ] LOD.
- [x] Optimerad geometri.
- [ ] Normal maps.
- [x] Draw calls.
- [ ] GPU-belastning.
- [ ] Minnesanvändning.
- [ ] Animationsprestanda.


### 4.3.25 · 2026-12-29 · Linux

Kryss i 2.2–2.13 avser ändring eller granskning av modellen i angiven miljö. De är inte en klinisk bedömning.

- [x] Tested · 63 av 63 Node-tester. audit.mjs 8 gav 791 prov över 81 profiler med 87 varianter utan kollisioner i testade par efter höjt underarmsstöd. Vid sista lokala justering av Commando pull-up kördes även den övningen och båda plankorna i 75 prov. digits.mjs kontrollerade 1 144 poser utan fingerkollision.
- [x] Tested · Båda armarnas egna veck granskades separat. Push-up gav inga träffar i 13 prov. Vid tätare undersökning kvarstår lokala skärningar i två av 61 prov i Commando pull-up. Se docs/PHASE_2.md.
- [x] Visually verified · Låsta WebGL-vyer av överarm, armhåla, rygg, serratus, lår, ansikte, fot, hand, grepp och kabelmaskin. Jämförelseverktyg med 16 par och fyra detaljvyer testat i Chromium vid 390 och 1 280 px.
- [ ] Pending validation · Exakt mjukdelskontakt i alla mellanlägen och vinklar. Mäta kallstart, GPU, minne och bildtider på fysisk iPhone och Android. Ny autentiserad Hevy-retur från telefon återstår från fas 1.

# PHASE 3 — MOBILE-FIRST EXPERIENCE & PERFORMANCE


## 3.1 Touch-optimerad 3D-modell

- [ ] Rotation med ett finger.
- [ ] Pinch-to-zoom.
- [ ] Panorering med två fingrar där det är lämpligt.
- [ ] Naturlig rotationshastighet.
- [ ] Mjuk inertia.
- [ ] Rimliga zoomgränser.
- [ ] Återställning av kameran.
- [ ] Snabbt byte mellan fram- och baksida.
- [ ] Tillförlitlig markering av individuella muskler.

## 3.2 Muskelinteraktion på mobil

- [ ] Markeras tydligt.
- [ ] Kunna framhävas visuellt.
- [ ] Visa relevant information.
- [ ] Vara enkel att avmarkera.
- [ ] Inte orsaka oavsiktliga kamerarörelser.

## 3.3 Responsiv layout

- [ ] Home.
- [ ] Body.
- [ ] Activity.
- [ ] Recovery.
- [ ] Coach.
- [ ] Exercise Library.
- [ ] Settings.
- [ ] Authentication.
- [ ] Små mobilskärmar.
- [ ] Stora mobilskärmar.
- [ ] Tablets.
- [ ] Desktop.
- [ ] Portrait.
- [ ] Landscape.
- [ ] Safe areas.
- [ ] Dynamic viewport height.
- [ ] Mobilens adressfält.
- [ ] Tangentbordets påverkan på layouten.
- [ ] Textstorlekar.
- [ ] Touch targets.
- [ ] Scrollning.
- [ ] Menyplacering.
- [ ] Modaler.
- [ ] Bottom sheets.

## 3.4 Muscles-menyn

- [ ] Glida in från en naturlig riktning.
- [ ] Ha subtil opacity-transition.
- [ ] Använda välbalanserad easing.
- [ ] Glida tillbaka vid stängning.
- [ ] Fungera konsekvent i alla Body-vyer.
- [ ] Fungera på mobil och desktop.
- [ ] Respektera prefers-reduced-motion.
- [ ] Kunna avbrytas utan visuella hopp.

## 3.5 Coach på gymmet

- [ ] Tydlig repetitionsräkning.
- [ ] Stor och läsbar tidtagning.
- [ ] Tydliga tracking-indikatorer.
- [ ] Enkel start och stopp.
- [ ] Läsbar formfeedback på avstånd.
- [ ] Enkel kameraväxling.
- [ ] Front- och rear-camera support.
- [ ] Korrekt hantering av spegelvänd kamera.
- [ ] Portrait- och landscape-läge.
- [ ] Tydliga kamerabehörigheter.
- [ ] Hantering av förlorad tracking.
- [ ] Enkel återgång till pågående analys.

## 3.6 Mobilens 3D- och trackingprestanda

- [ ] Adaptiv renderingsupplösning.
- [ ] Begränsning av device pixel ratio.
- [ ] Dynamisk kvalitetsnivå.
- [ ] Lazy loading.
- [ ] GPU-belastning.
- [ ] Minnesanvändning.
- [ ] Batteriförbrukning.
- [ ] Onödiga animation loops.
- [ ] WebGL context loss.
- [ ] Resursfrigöring.
- [ ] Tracking inference rate.
- [ ] Onödiga re-renders.

## 3.7 Hevy caching och omedelbar navigering

- [ ] Ladda nödvändig data.
- [ ] Bearbeta och lagra resultatet.
- [ ] Visa redan inläst data omedelbart.
- [ ] Behåll relevanta beräkningar och tillstånd.
- [ ] Undvik upprepade blockerande API-anrop.
- [ ] Uppdatera data i bakgrunden.
- [ ] Identifiera förändringen så snart Hevy API:s möjligheter tillåter.
- [ ] Hämta uppdaterad information.
- [ ] Uppdatera berörda värden och visualiseringar.
- [ ] Undvik fullständig omladdning.
- [ ] Shared application state.
- [ ] In-memory caching.
- [ ] Stale-while-revalidate.
- [ ] Request deduplication.
- [ ] Cache invalidation.
- [ ] Timestamp-baserad synkronisering.
- [ ] Incremental updates.
- [ ] Memoization.
- [ ] Uppdatering vid återgång till aktiv flik.
- [ ] Manuell refresh.

## 3.8 Mobile QA

- [ ] Inloggning.
- [ ] Navigering.
- [ ] Muskelval.
- [ ] Rotation.
- [ ] Zoom.
- [ ] Menyer.
- [ ] Recovery.
- [ ] Kamera.
- [ ] Formanalys.
- [ ] Byte mellan Hevy och H-FORM.

# PHASE 4 — RECOVERY INTELLIGENCE


## 4.1 Belastningsindikering

- [ ] Normal belastning.
- [ ] Förhöjd belastning.
- [ ] Hög belastning.
- [ ] Rapporterade besvär.
- [ ] Otillräcklig information.

## 4.2 Klickbar muskelinformation

- [ ] Senaste träningspass.
- [ ] Senast tränad tidpunkt.
- [ ] Aktuell träningsvolym.
- [ ] Individuell referensvolym.
- [ ] Avvikelse från referensvolym.
- [ ] Relevanta övningar.
- [ ] Belastningstrend.
- [ ] Rapporterade besvär.
- [ ] Förklaring till aktuell markering.
- [ ] Praktiska förslag på nästa steg.

## 4.3 Interaktiv Recovery Assistant

- [ ] Fully recovered.
- [ ] Mild muscle soreness.
- [ ] Significant muscle soreness.
- [ ] Unusual fatigue.
- [ ] Discomfort during movement.
- [ ] Sharp or unusual pain.
- [ ] Reduced range of motion.
- [ ] Unsure.
- [ ] Anpassning av träningsvolym.
- [ ] Anpassning av intensitet.
- [ ] Extra återhämtning.
- [ ] Alternativa övningar.
- [ ] Uppföljning av symtom.
- [ ] När användaren bör avstå från en provocerande rörelse.
- [ ] När professionell bedömning kan vara lämplig.

## 4.4 Vetenskaplig grund

- [ ] Systematiska översikter.
- [ ] Metaanalyser.
- [ ] Peer-reviewed forskning.
- [ ] Etablerade idrottsmedicinska organisationer.
- [ ] Officiella medicinska riktlinjer.

## 4.5 Avvikande träningsprestationer

- [ ] Reps.
- [ ] Vikt.
- [ ] Tidigare set.
- [ ] Historisk prestation.
- [ ] Övningstyp.
- [ ] Settyp.
- [ ] RPE/RIR.
- [ ] Vilotid.
- [ ] Anteckningar.
- [ ] Dropsets.
- [ ] Uppvärmningsset.
- [ ] Rest-pause.
- [ ] Avsiktliga förändringar.
- [ ] Failure.
- [ ] Avbrutna set.
- [ ] Felregistrerad data.
- [ ] Normal trötthet.
- [ ] Intentional.
- [ ] Fatigue.
- [ ] Pain or discomfort.
- [ ] Possible injury.
- [ ] Interrupted set.
- [ ] Logging mistake.
- [ ] Other.
- [ ] Dismiss.

## 4.6 Flerspråkig analys av Hevy Notes

- [ ] "Jag skadade axeln."
- [ ] "Fick ont i vänster armbåge."
- [ ] "Sharp pain in my lower back."
- [ ] "Had to stop because of knee pain."
- [ ] "Me duele el hombro."
- [ ] "Ingen smärta idag."
- [ ] "Axeln gör inte ont längre."
- [ ] "Finally training pain-free."
- [ ] "Previous injury has healed."
- [ ] Kroppsdel.
- [ ] Vänster eller höger sida.
- [ ] Övning.
- [ ] Datum.
- [ ] Träningspass.
- [ ] Besvärens beskrivning.
- [ ] Historiskt eller aktuellt besvär.
- [ ] Tolkningens tillförlitlighet.

## 4.7 Integration med Activity och Recovery

- [ ] Activity.
- [ ] Recovery.
- [ ] Berörd muskelgrupp.
- [ ] Relevant träningshistorik.
- [ ] Bekräfta besvär.
- [ ] Redigera information.
- [ ] Markera att besväret gått över.
- [ ] Ta bort registreringen.
- [ ] Följa utvecklingen över tid.

# PHASE 5 — COACH REBUILD & EXPANSION


## 5.1 Rep Counter

- [ ] Pose estimation.
- [ ] Ledvinklar.
- [ ] Rörelsefaser.
- [ ] Rörelseriktning.
- [ ] Range of motion.
- [ ] Hysteresis.
- [ ] Temporal smoothing.
- [ ] Confidence thresholds.
- [ ] Övningsspecifika rörelsemönster.
- [ ] Fullständiga repetitioner.
- [ ] Partiella repetitioner.
- [ ] Förberedande rörelser.
- [ ] Oavsiktliga rörelser.
- [ ] Pauser.
- [ ] Tracking-fel.
- [ ] Förlorad kamerakontakt.

## 5.2 Form Analysis

- [ ] Ledvinklar.
- [ ] Kroppslinjering.
- [ ] Symmetri.
- [ ] Rörelseomfång.
- [ ] Stabilitet.
- [ ] Tempo.
- [ ] Kompensationsrörelser.
- [ ] Avvikelser från relevanta rörelsemönster.

## 5.3 Static Holds

- [ ] Planche.
- [ ] Front lever.
- [ ] Back lever.
- [ ] L-sit.
- [ ] Handstand.
- [ ] Plank.
- [ ] Wall sit.
- [ ] Dead hang.
- [ ] Identifiera startposition.
- [ ] Starta tidtagning automatiskt.
- [ ] Analysera positionen under hållet.
- [ ] Tillåta mindre naturliga variationer.
- [ ] Identifiera försämrad position.
- [ ] Hantera tillfälliga tracking-fel.
- [ ] Pausa eller avsluta tidtagningen när kriterierna inte längre uppfylls.
- [ ] Presentera resultatet.
- [ ] Total hold time.
- [ ] Valid hold time.
- [ ] Longest continuous valid hold.
- [ ] Stability.
- [ ] Relevant form feedback.

## 5.4 Exercise Library

- [ ] Exercise metadata.
- [ ] Exercise identification.
- [ ] Pose tracking.
- [ ] Rep counting.
- [ ] Static hold timing.
- [ ] Form analysis.
- [ ] 3D-animation.
- [ ] Muscle activation visualization.
- [ ] Coaching feedback.
- [ ] Exercise ID.
- [ ] Exercise family.
- [ ] Movement type.
- [ ] Equipment.
- [ ] Relevant joints.
- [ ] Recommended camera angle.
- [ ] Rep detection logic.
- [ ] Static hold criteria.
- [ ] Form rules.
- [ ] Confidence requirements.
- [ ] Supported features.
- [ ] Validation status.
- [ ] Fullständigt verifierat Coach-stöd.
- [ ] Grundläggande stöd.
- [ ] Experimentellt stöd.
- [ ] Otillräckligt underlag för tillförlitlig analys.

# PHASE 6 — ADVANCED ANIMATION & BIOMECHANICAL VALIDATION


## 6.1 Strategi för 3D-animationer

- [ ] Teknisk komplexitet.
- [ ] Vanliga utförandefel.
- [ ] Pedagogisk nytta.
- [ ] Konsekvenser av felaktigt utförande.
- [ ] Popularitet.
- [ ] Möjlighet till tillförlitlig analys.
- [ ] Utvecklingskostnad.
- [ ] Squat.
- [ ] Deadlift.
- [ ] Romanian deadlift.
- [ ] Bench press.
- [ ] Overhead press.
- [ ] Barbell row.
- [ ] Pull-up.
- [ ] Dip.
- [ ] Muscle-up.
- [ ] Planche.
- [ ] Front lever.
- [ ] Handstand push-up.

## 6.2 Anatomisk validering

- [ ] Realistiska ledvinklar.
- [ ] Korrekt rörelseomfång.
- [ ] Naturliga rotationer.
- [ ] Rimliga ledcentrum.
- [ ] Skulderbladens rörelser.
- [ ] Ryggradens position.
- [ ] Bäckenets rörelse.
- [ ] Anatomiskt möjliga positioner.

## 6.3 Biomekanisk validering

- [ ] Övningsteknik.
- [ ] Rörelsebana.
- [ ] Momentarmar.
- [ ] Belastningsriktning.
- [ ] Stabilisering.
- [ ] Tyngdpunkt.
- [ ] Kontaktpunkter.
- [ ] Kraftöverföring.

## 6.4 Fysisk validering


## 6.5 Kollisionskontroll

- [ ] Kroppsdelar mot varandra.
- [ ] Händer mot träningsredskap.
- [ ] Fötter mot golv.
- [ ] Skivstänger mot kroppen.
- [ ] Viktskivor mot utrustning.
- [ ] Kablar och trissor.
- [ ] Bänkar och stöd.
- [ ] Flytande geometrier.
- [ ] Oavsiktlig glidning längs underlaget.

## 6.6 Visuell validering

- [ ] Front.
- [ ] Back.
- [ ] Left.
- [ ] Right.
- [ ] Top.
- [ ] Bottom.
- [ ] Diagonala kameravinklar.

## 6.7 Dynamisk muskelaktivering

- [ ] Rörelsefas.
- [ ] Ledvinklar.
- [ ] Belastningsriktning.
- [ ] Momentarmar.
- [ ] Koncentrisk fas.
- [ ] Excentrisk fas.
- [ ] Isometrisk stabilisering.
- [ ] Biomekanisk forskning.
- [ ] Relevant EMG-forskning.

# PHASE 7 — PROGRESSIVE WEB APP & NOTIFICATIONS


## 7.1 PWA

- [ ] Web App Manifest.
- [ ] Service Worker.
- [ ] App icons.
- [ ] Maskable icons.
- [ ] Splash screen support.
- [ ] Standalone display mode.
- [ ] Theme colors.
- [ ] Safe area support.
- [ ] Offline fallback.
- [ ] Asset caching.
- [ ] Kontrollerad uppdateringshantering.
- [ ] Installationsflöde för iOS och Android.
- [ ] Service workers inte låser användaren till en äldre version.
- [ ] Nya uppdateringar kan upptäckas.
- [ ] Cachelagrade assets hanteras korrekt.
- [ ] Autentiseringsflödet fungerar även i installerat läge.
- [ ] Användarspecifik data inte exponeras mellan sessioner.
- [ ] Känsliga autentiseringssvar inte cachelagras olämpligt.

## 7.2 Push notifications

- [ ] Ovanlig prestationsförändring.
- [ ] Uppföljning av rapporterade besvär.
- [ ] Tillgänglig träningsanalys.
- [ ] Recovery check-in.
- [ ] Viktiga synkroniseringshändelser.
- [ ] Vara helt frivilliga.
- [ ] Kräva aktivt samtycke.
- [ ] Kunna stängas av individuellt.
- [ ] Undvika känslig information på låsskärmen.
- [ ] Undvika onödiga påminnelser.
- [ ] Respektera användarens inställningar.

# PHASE 8 — FINAL UI/UX POLISH

- [ ] Mikrointeraktioner.
- [ ] Sidövergångar.
- [ ] Knappanimationer.
- [ ] Hover states.
- [ ] Pressed states.
- [ ] Menyöppningar.
- [ ] Modal transitions.
- [ ] Loading states.
- [ ] Skeleton loaders.
- [ ] Empty states.
- [ ] Error states.
- [ ] Success feedback.
- [ ] Scroll behavior.
- [ ] Typografi.
- [ ] Spacing.
- [ ] Ikonstorlekar.
- [ ] Visuell hierarki.
- [ ] Touch targets.
- [ ] Responsivitet.
- [ ] Tillgänglighet.
- [ ] Konsekvent rörelsedesign.

# PHASE 9 — AI STRATEGY, QUALITY ASSURANCE & HEVY LABS


## 9.1 AI Strategy

- [ ] AI-baserad formanalys.
- [ ] Personlig teknikfeedback.
- [ ] Flerspråkig analys av träningsanteckningar.
- [ ] Individuell anomalidetektion.
- [ ] Anpassad Recovery Assistant.
- [ ] Identifiering av rörelsefaser.
- [ ] Personliga rörelsereferenser.
- [ ] Jämförelse av teknik över tid.
- [ ] Adaptiva rekommendationer.
- [ ] Faktisk användarnytta.
- [ ] Teknisk genomförbarhet.
- [ ] Kostnad.
- [ ] Integritet.
- [ ] Latency.
- [ ] Tillförlitlighet.
- [ ] Differentiering.
- [ ] Relevans för Hevy Labs.

## 9.2 Performance Audit

- [ ] Onödiga re-renders.
- [ ] Duplicerade API-anrop.
- [ ] Minnesläckor.
- [ ] Event listeners som inte tas bort.
- [ ] Onödiga animation loops.
- [ ] WebGL resources som inte frigörs.
- [ ] Onödigt stora assets.
- [ ] Blockerande JavaScript.
- [ ] Upprepade kostsamma beräkningar.
- [ ] Shader compilation.
- [ ] Draw calls.
- [ ] GPU-belastning.
- [ ] Batteriförbrukning.
- [ ] Navigering mellan huvudvyer.

## 9.3 Slutlig användargranskning

- [ ] Första besöket.
- [ ] Inloggning med Hevy.
- [ ] Synkronisering.
- [ ] Navigering.
- [ ] Body.
- [ ] Muskelinteraktion.
- [ ] Activity.
- [ ] Recovery.
- [ ] Exercise Library.
- [ ] Coach.
- [ ] Repetitionsräkning.
- [ ] Static holds.
- [ ] Formfeedback.
- [ ] Byte mellan Hevy och H-FORM.
- [ ] Installation som PWA.
- [ ] Uppdatering till ny version.
- [ ] Utloggning.
- [ ] Återinloggning.

## 9.4 Hevy Labs Readiness

- [ ] Produktens starkaste egenskaper.
- [ ] Designkvalitet.
- [ ] Användarupplevelse.
- [ ] Faktisk AI-användning.
- [ ] Teknisk stabilitet.
- [ ] Differentiering.
- [ ] Vilka funktioner som bör demonstreras.
- [ ] Vilka experimentella funktioner som bör döljas eller skjutas upp.

## Fas 1a · Tested

Sex Node-tester av inloggning, inklusive verklig href från felsidan med simulerade token- och databassvar. Vercels aktiva login gav 302 till Hevy med rätt https-returadress och privat cachepolicy. Ingen autentiserad mobilretur verifierad.

## Fas 1b · Tested

57 av 57 Node-tester godkända på utvecklingsgrenen. Bland dem finns syntetiska tester för sessioner i två flikar, förnyelselås, samtidig återanslutning och utloggning. Webbläsartest och driftsättningskontroll återstår.

## Fas 2c · 2026-12-29 · feature/body-surface

Tested · Node, 1 144 fingerkontroller i 87 övningsvarianter plus viloposen. Antalet varianter med fingerskärningar minskade från 48 till noll. 791 kontroller med audit.mjs 8 samt 144 med simulerad last. Inga träffar i de utvalda paren. Fyra tester av originalytan, normals, sömmar och tillgångar godkända. Separat kontroll av överarmens egna veck gav träffar i Commando pull-up och Push-up.

Visually verified · Chromium på Linux, WebGL, granskade bröstkorg, mediala lår, ansikte, fot, hand och grepp i närbild. Ingen fysisk enhet.

### Fas 2 · Slutkontroll · 2026-12-29

- [x] Tested · Sista programkoden i 5f5207a. Node 24, 63 av 63 tester. Ytterligare 144 prov med 16 simulerade belastningar utan träff i testade kropps- och redskapspar.
- [x] Tested · Lokal Chromium med SwiftShader. render.py genererade 870 bilder av 87 varianter. Inga tomma startbilder, kameraförskjutningar eller avvikelser mellan start och slut över toleranserna i skriptet. De tre ändrade rörelserna renderades om separat och lades in i slutgalleriet. Visuell granskning av ett urval, bland annat Toes to bar, planka, drag, assistansband, bältesvikter och kabelstation.
- [x] Tested · Samtliga steg i tools/ui-smoke.py vid 390 × 844 och 1 366 × 900 med simulerad historik och lokal feedback. Bilder i användarflödet, muskelval, Recovery, Activity, Profil och Coach. Klick till förhandsbildens element respektive canvas i DOM var 61 och 2 362 ms vid 390 px samt 111 och 4 897 ms vid 1 366 px, under hög samtidig belastning. Ingen slutsats om verklig mobilhastighet. Båda fristående HTML-rapporterna kontrollerades vid 390 och 1 280 px.
- [x] Tested · Vercel Preview 5f5207a READY. 4.3.25 och private, no-store för /app, /coach-v42.html, /app/motion och /app/feedback. De tre nya modellresurserna gav HTTP 200 med rätt innehållstyp och lång cachetid för sina unika adresser.

## Fas 3a · 2026-12-29

Fyra kodtester av sessionsisolering, samtidiga hämtningar, periodbyte, uppdatering, borttagning och fel godkända. I Chromium med SwiftShader, 390 px och simulerade svar med 180 ms fördröjning tog andra Body-öppningen 2 382 ms till text i DOM på 64e949f och 11 ms efter ändring. Motsvarande två bildanrop tog 1 088 respektive 828 ms. Enstaka mätning, ingen fysisk telefon.

## Fas 3b · 4.3.26 · 2026-12-29

- [x] Tested · Node 24, 71 av 71 tester godkända på Linux. Efter ändrad 403-hantering kördes de åtta cache- och gesttesterna igen.
- [x] Tested · Chromium på Linux, tools/ui-smoke.py med syntetiskt innehåll, 390 × 844 samt 1366 × 900. Lokal OAuth-simulering på båda bredderna i fas 3a.
- [x] Tested · tools/mobile-touch.py med Chromium touch och SwiftShader, zoom, rotation, återställning, fram- och baksida, bröstval, menybyte mitt i animation, träffytor på fyra bredder.
- [x] Tested · tools/mobile-coach.py, verklig MediaRecorder med syntetisk videoström, simulerad tracking och skärmlås. Appbyte, förlorad kamera, sent eller nekat lås och sidstängning godkända.
- [x] Visually verified · Granskat skärmbilder av Body vid 320, 390, 768 och 844 px bredd samt aktiv inspelning vid 320, 390 och 844 px. Åtgärdat överlapp mellan mätare och stoppknapp.
- [ ] Pending validation · iOS Safari, Android, riktiga kameralinser, Hevy med användarsession, fysisk GPU, batteri och verklig tracking under träning. Ingen Device verified.
- [x] Tested · Vercel Preview 9bbbff4 READY. /app och /app/motion visar 4.3.26 med private, no-store. body-store.js och orbit.js svarade HTTP 200 med JavaScript. Pektestet godkänt igen efter justerade marginaler. Hela Anatomy syns vid 320 px.

## Fas 4a · 4.3.27 · 2026-12-29

- [x] Tested · Nio tester i tests/recovery*.test.mjs. Kontrollerar bland annat veckogräns, median, tunt underlag, varning och skilda råd vid smärta och failure.
- [x] Tested / Visually verified · tools/recovery-smoke.py, lokal Chromium 390 × 844. Fem syntetiska pass, hög volym 9 mot 5, val av skarp smärta, tre passlänkar, källor och återställning. Granskat gruppkort, råd och källor.
- [ ] Pending validation · verkliga pass och fysisk telefon. Inga diagnostiska slutsatser.

## Fas 4b · 4.3.27 · 2026-12-30

- [x] Tested · Node 24, 78 av 78 tester. Separat kontroll av autentisering, privat cachepolicy, övnings-ID och inloggad historiksida för visning av anteckning. Databas och Hevy simulerade lokalt.
- [x] Tested · tools/recovery-smoke.py, Chromium 390 × 844 med syntetiska uppgifter. Validerat att originaltext inte hämtas i förväg, att HTML visas som text, rättning av led och sida, markering som övergånget, svar om trötthet, ångrat svar, rapporterade besvär och tömning av historik.
- [x] Visually verified · Granskat skärmbilder för rättning och besvarad setfråga i mobilvy. Inga personliga uppgifter användes.
- [ ] Pending validation · Frasigenkänningen täcker testfall på sju språk. Klinisk bedömning, generell träffsäkerhet, verifiering med riktiga privata anteckningar och fysisk enhet saknas.
- [x] Tested · Sista programkod 76a478f. tools/ui-smoke.py och tools/auth-smoke.py i lokal Chromium vid 390 och 1366 px, syntetisk Hevy och Supabase. Alla flöden godkända, inklusive retur till Recovery i 390 px och simulerad återgång till fliken.
- [x] Tested · Vercel Preview 76a478f READY, /app och /app/motion visar 4.3.27, båda Recovery-skripten svarar HTTP 200. Anonym begäran om anteckning gav 401, private, no-store.

## 2.1 · Före ombyggnad

- [x] b0e46b7, 22 närbilder i Chromium med SwiftShader. Node-mätning av 11 rörelser, 13 lägen vardera. Vid häng är högsta 95:e percentilen för kantlängd relativt vila 3,09 i ryggregionen, 3,46 i överarmen, 3,20 vid armbågen och 4,88 i axelvecket. Regioner definieras geometriskt i tools/anatomy/strain.mjs.

## 2.1a · Geometri på utvecklingsgren

- [x] Samma kontroll av icke angränsande trianglar gav 244 korsningar i den tidigare bindytan, samtliga vid armhålorna. Nu noll. Tre nya snitt är sammanfogade och båda fötterna har fem separata distala volymer.
- [x] Utökat lokaltest till underarm. Hittade och korrigerade genomskärningar vid djup flexion. Rättade även kontakt med golv, vägg, stång och ringar. Tumme och underarm kontrollerade i 19 lägen vid ring dips.
- [ ] Slutlig genomgång av hela biblioteket, versionsmärkning och jämförelse av prestanda före release.

## 2.1b · 4.3.28 i feature/anatomy-21

- [x] 82 av 82 Node-tester godkända. Rörelsetestet granskar riktning, ledvinklar, benlängder, positionsändringar och grepp vid 241 tidpunkter per övningsvariant. Knäna i toes to bar har ett eget test av böjriktning.
- [x] Utökade tools/motion-audit/folds.mjs till hela den sammanfogade ytan med --full. Upptäckte och åtgärdade tidigare dolda veck vid höft, knä och yttre tåbas. Noll träffar i viloläge och 439 samplade lägen. Fem lägen på den symmetriska delen av rörelserna och nio över hela Walking lunge. 81 övningar inklusive sammanlagt 87 varianter. Det separata fingertestet omfattade 1 144 lägen. Extra kontroll av överkroppen i 25 lägen per V-up, Commando pull-up och Bar muscle-up före slutjustering av benen.
- [x] 791 prov mot redskap, kroppsområden och golv samt 144 prov med explicit last, noll rapporterade fel. 615 volymprov gav 94,2–102,4 procent av vilovolymen. Testet avser total volym. Det utesluter inte lokal kompression.
- [x] Vid dead hang sjönk 95:e percentilen för relativ kantlängd från 3,09 till 2,35 vid latissimus, 3,46 till 2,47 i överarmen, 3,20 till 1,78 vid armbågen och 4,88 till 2,43 i axelvecket. Vissa korta kanter töjs fortfarande, särskilt i Commando pull-up. Det finns ingen separat overhead press i biblioteket. Handstand och handstand push-up ingår.
- [x] WebGL i Chromium med SwiftShader. Första ombyggnaden gav 12 bilder per variant, totalt 1 044. Därefter 22 riktade närbilder i samma vinklar som 4.3.27 och 17 omrenderade övningsminiatyrer efter ändrade rörelsebanor. Det första galleriet föregår finjusteringen av ben och armar. Den interaktiva exporten visar den uppdaterade spelaren. Testade uppspelning, byte av variant och övningsbyte med inbäddade resurser vid 390 respektive 1 240 pixlars bredd. Inga externa anrop. Direkt öppning av file-URL spärras i testmiljön, så dokumentet lästes direkt som HTML i Chromium.
- [ ] Fysisk telefon, medicinsk bedömning, ytterligare visuell slutkontroll efter prestandaarbetet och autentiserad träning mot verklig Hevy-historik. Inga ändringar av träningsdata eller inloggning.
- [x] Testad programkod 6a7e232 i Vercel Preview hevy-form-dbuqddmv6-me-8f4f.vercel.app. Deployment READY för rätt Git-SHA. /app gav HTTP 200 med model4322.js?v=4.3.28 och skriptet gav HTTP 200 med form-3582eaabce25.bin. Produktion på main var b0e46b7. Tester av uppspelning och syntetisk träningsdata kördes lokalt.
- [x] Tre följder av sju övningar inklusive varianter och vikter. Samma 26 geometrier, fyra texturer och sex program i Three.js efter varje följd. Verifierade också byte av variant, uppspelning, paus, förklaring och stängning. Återbesök i Body krävde ingen ny hämtning av träningsdata i provet. Tabellen i docs/PHASE_2_1.md redovisar tidskostnad och minnesmätning.
- [x] Båda HTML-rapporterna kontrollerade i 390 pixlars bredd. Växling mellan sista och första övningen, bildavkodning och förstoring fungerade.

## 2.1c · Start och interaktion

- [x] tools/startup-smoke.py håller kvar en riktig skriptbegäran i enbart testmiljön. Samma SVG verifierad före och efter laddning samt vid återbesök. Kontrollerat mus på 1 280 px och touch vid 390 px med respektive utan reducerad rörelse. Inga förfrågningar efter Three.js eller modellfiler vid Home → Coach → Home med aktiverad databesparing.
- [x] tools/atlas-smoke.py. Blockerade första begäran av Three.js. Tre samtidiga anrop efter felet delade på en lyckad hämtning. Samtliga 44 aktiva ID och stickprov över atlasen gav samma träff med 1 × 1 pixel som med den gamla 3 072 × 3 072-kartan.
- [x] tools/ui-smoke.py i Chromium vid 390 och 1 366 px med syntetisk historik. Home, övningslista, övningsvisning, muskelval, byte av vy, Body, profil och Coach.
- [x] 83 av 83 Node-tester inklusive kall och återspelad yta, huvudets rörelse, precisionskrav och byte av övningsvariant. Verktyget tools/mobile-touch.py klarade touch, zoom, rotation, återställning, framsida, baksida och val av bröst. Kontrollerna hade minst 44 × 44 CSS-pixlar vid 320, 390, 768 och 844 px bredd.
- [x] HF_WARM=1 HF_FOLD_STEPS=4 node tools/motion-audit/folds.mjs --full --all. 439 prov av sparad geometri över 87 varianter utan skärningar mellan icke angränsande trianglar. Dessutom 32 prov med HF_BETWEEN=1 HF_FOLD_STEPS=2 på Toes to bar, Commando pull-up, Bodyweight squat, Box squat, Handstand, Handstand push-up, Reverse plank, Standing hip abduction, Walking lunge och Bar muscle-up (strict). Inga träffar mellan provpunkterna i dessa stickprov. Inget kontinuerligt kollisionsbevis. Redskapsproven i 2.1b gäller de beräknade poserna före lagring.
- [x] Isolerad lokal jämförelse mot b0e46b7 med tools/body-startup.py, tools/motion-audit/benchmark.mjs samt minnesprov med tools/anatomy/memory.mjs. Se docs/PHASE_2_1.md för metod, intervall och kostnaden för den första uppspelningen.
- [x] Visuell granskning av mobilbilder från Home, Body, muskelval, Activity, Recovery och övningspanelen. Flera vinklar av bland annat hängande benlyft, Toes to bar, assisterade och viktade rörelser samt utfall. På bilderna av Toes to bar förs benen framåt mot stången. Granskningen gäller stickprov.
- [ ] Fysisk telefon och riktig autentiserad Hevy-session saknas i dessa tester. Inga skrivningar till Hevy. Kontrollera kallstart och följsamhet på en svagare fysisk telefon före produktionsbyte.
- [x] 87 serier om 12 bilder i Chromium. Kontroll av bildinnehåll i första rutan och likhet vid varvets slut. Samtliga 82 omslag genererade, varav 64 ändrade. I en separat omtagning under Walking lunge döljs mattan bara i bilden underifrån, med förklaring i galleriet. 87 alternativ, växling över sista raden och förstoring verifierade. Offlineversionen med slutlig kod laddad som HTML, 81 alternativ. Testat start, paus, variant och byte av övning vid 390 och 1 240 px utan externa hämtningar.

## Revidering · Aktiv session före Coach

- [x] 84 Node-tester inklusive delning av historik, utökning från bara första sidan, isolering, sidbyte, utloggning och bortfiltrering av anteckningar. Två ytterligare tester i tests/coach-replay.test.mjs kördes separat.
- [x] tools/history-smoke.py med simulerade Hevy-svar i Chromium, 390 och 1 280 px. Home → Activity → Profile → Recent workouts → Home → Body. Ett anrop för träningshistorik, bevarad referens, inga nya synkmeddelanden, kortet visar 120 kg × 12 reps. Simulerat utloggning i annan flik tog bort passkort och lagrade pass.
- [x] tools/startup-smoke.py med styrd skriptladdning på 390 och 1 280 px. Tidsgräns, återanvänd SVG, reducerad rörelse, navigation och simulerad OAuth-retur. Kontroll av gränsen gäller tiden till renderad Home, inte när bildpunkter först syns på fysisk telefon.
- [x] Två tester av befintlig motion41 med syntetiska 2D-ledpunkter för armhävning i 10 Hz. Uppstart, två reps, paus, grunt rörelseutslag, ofullständig början och kort respektive långt bortfall. Avgränsat till vinkelberäkning och räknare efter spårning. Varken detektor, råvideo eller feedback utvärderas i dessa tester.
- [ ] Fysisk telefon, inloggad Hevy, lång bakgrundstid, verklig OAuth-retur och installerad PWA. Efter en full dokumentväxling återläses data.

## Ny modell · öppna kontrollpunkter enligt docs/REVISED_PHASE_2_1.md

- [ ] A. Referensstudie före modellering. Ny oberoende topologi, proportioner, ansikte, händer, fötter, neutralt plagg, sammanhängande yta och vyer från alla håll.
- [ ] B. Ledaxlar, skulderblad, latissimus, pronation och supination, armbågsflexion, häng, knäböj, planche, handstående och underarmsplanka.
- [ ] C. Individuella fästen, deformation, ljus, pekning och touch. Granska särskilt gränsen mellan obliques och serratus anterior.
- [ ] D. Samtliga övningar från start till slut mot verkligt referensmaterial. Logga avvikelse, orsak, åtgärd och omprov. Chin-up, Forearm Plank och Hip Thrust först.
- [ ] E. Samtliga Body-lägen, bibliotek, muskelmeny, interaktioner, reducerad rörelse och återanslutning.
- [ ] F. Laddning, minne och rörelse på representativ mobil och dator. Dokumentera mätmiljö och luckor före byte.

## 5.1b · Lokala mätregler

- [x] Före och efter med tools/coach-audit.mjs, samma 504 syntetiska serier med två cykler, sju övningar, åtta mätfrekvenser, tre tidsförskjutningar och tre tempon. Rätt totalsiffra i 497 före och 504 efter. Även vändtider och ordning kontrollerade efter ändringen. Denna matris användes under utveckling och är ingen uppskattning av precision på film.
- [x] 17 riktade tester av bland annat start, paus, vändning, kortare rörelse, falsk återgång, avbrott, lågt förtroende, sidbyte, muscle-up och statiska positioner. Inbyggda armhävnings- och knäböjsdemonstrationer laddade i lokal Chromium. Knäböj visar nu fem räknade och fem möjliga delrepetitioner.
- [ ] Oberoende filmtest med manuellt märkta rörelser och verklig spårning behövs för anspråk på träffsäkerhet.

## 5.2–5.3 · Lokal Coach och återspelning

- [x] 111 godkända Node-tester, varav 27 för Coach. Inkluderar saknade bildrutor, byte av synlig sida, variation i tempo och rörelseomfång, avvikande höftläge, böjd respektive sträckt arm i planka och byte av mätpunkt.
- [x] 70 ytterligare syntetiska treserier med varierande registreringsintervall, brus och spegling gav rätt antal både på 3edc482 och på den nya grenen. Separat från de 504 tvårepssekvenserna.
- [x] tools/coach-review.py i lokal Chromium vid 390 och 1 280 px. Knäböj och armhävningar med paus från översikt, tidslinje, diagram och export. WebM i mobilbredd med riktig videoavkodning och simulerade landmärken. Två intervall vid avbrott, sökning i videon, JSON och lokal lagring. Inga skrivande nätanrop i testet.
- [x] tools/mobile-coach.py med simulerad kamera, spårning och skärmlås samt webbläsarens MediaRecorder. Fem fall för bakgrund, frånkoppling, sen återkoppling, avslag och sidbyte.
- [ ] Filma uppmärkta set med faktisk MediaPipe-inferens. Jämför räknefel, felaktiga råd, missade vändningar och tidsfel per övning, enhet, kameravinkel och tempo. Kontrollera avsiktliga delreps och pauser särskilt.
- [ ] Fysisk iOS och Android, webbläsare och installerat läge. Verifiera linsval, behörighet, återgång, videorotation och avvikelser mellan inspelningsklocka och uppspelning. Gör även ett inloggat integrationstest före produktionsbeslut.
- [x] Fristående HTML med tre simuleringar. Innehållet kördes i nätfrånkopplad Chromium med Playwright set_content. Byte av exempel, paus på rätt tid och fortsatt uppspelning fungerade utan nätanrop eller JavaScript-fel. Direkt öppning med file-protokollet var spärrad i testmiljön.

## Fas 5 · Spelare, kamera och gemensamt register

- [x] 119 av 119 Node-tester. Nya tester för intervall, faser, tidsgränser, behörighetsmarkeringar, lagringsbortfall och profilkopplingar. Samma antal i 504 av 504 syntetiska tvårepssekvenser och 70 av 70 med tre cykler, spegling och brus.
- [x] tools/coach-review.py i Chromium. Översikt, sökning, tidslinje, Advanced, fasloop och återgång till hela setet vid 390 och 1 280 px. Val av fas vid 320 × 568 och 844 × 390. Verklig WebM-avkodning med simulerade ledpunkter, paus, loopning av andra intervallet, avslut, JSON och sparade mätvärden. Okänd länk blockerades och val av sidoplanka återställde kontrollerna med framifrånvy.
- [x] tools/mobile-coach.py med webbläsarens MediaRecorder och simulerad kamera, behörighet, skärmlås och detektor. Öppning från appens övningsdialog, engångskontroll, byte, zoom, lampa, bakgrund, återgång till förhandsvisning, avbrott, återkallad åtkomst, okänd, nekad, fördröjd och ej stödd behörighet. En körning samtidigt med flera tunga tester fick timeout i klick på Open coach. Hela omkörningen gick igenom utan ändring av koden.
- [x] tools/ui-smoke.py i Chromium med syntetiska pass vid 390 och 1 366 px. Home, övningslista, 3D-visning, muskelval, Recovery, Activity, Body, profil, simulerad feedback och Coach. Offlineinnehåll från tools/coach-offline.py provat med set_content i frånkopplad Chromium, alla tre exempel med tidsval och uppspelning utan HTTP-anrop eller skriptfel.
- [ ] Kvar före produktionsbeslut är verkliga filmer med manuella tidsmarkeringar och MediaPipe, riktig inloggad Hevy-session, fysisk kamera och mobil PWA. Lokala tester bevisar inte träffsäkerhet på träningsfilm eller faktisk linsåtkomst.

## Reviderad 2.1 · Underlag

- [x] Förstudie före konstruktion. Kontrollerat 58 ID i 19 grupper, tre atlasområden och aggregerade proportioner i två ANSUR II-tabeller. Granskat illustrationer, studiefigurer och officiella butiksbilder. Hevys interaktiva originalmodell ej tillgänglig för inspektion.
- [ ] A–F kvarstår tills prov per område redovisats.

### Reviderad 2.1 · Provytan

- [x] 123 Node-tester godkända. Alla 163 521 kanter har två motsatt riktade sidor. En sammanhängande yta och fem separata distala delar per hand och fot i kontrollsnitt. Noll träffar i 17 175 kandidatpar utan gemensam hörnpunkt i vila.
- [ ] A fortsatt öppen för ansiktsalternativ. B–F kvarstår. Resultaten gäller enbart den nya statiska visningsytan och befintliga regressionstester.

### Alternativa ansikten · A

- [x] 124 av 124 Node-tester. Grundytans hash matchar 5750aab. 7 442 unika nycklar ovanför 1 568 mm. Samma punktantal och trianglar för alla tre val. Noll träffar bland 17 104 kandidatpar i Sculpted och 17 568 i Minimal. Triangeltestet utesluter par med gemensamt hörn.
- [x] Chromium med SwiftShader på Linux. Mobil emulerad 390 × 844 med touch och den inbäddade HTML-koden via set_content, noll HTTP-anrop. Direkt file-navigering blockerades i testmiljön. Dator 1366 × 1000 mot lokal HTTP, sex anrop. 54 skärmbilder. För varje alternativ kontrollerades växling med bibehållen vinkel, närbilder framifrån och snett samt profil på dator. Zoom, återställning, trådnät och manuell rotation prövades. Inga JS- eller renderingsfel i körningen.
- [ ] Visuellt slutval för A. Rörelse, vävnad, alla muskelmarkeringar, redskap, produktionsintegration, prestanda på fysisk enhet, kontosynk och individuell animationsgranskning ingick inte i dessa tester.

### Reviderad käklinje och ansiktsproportioner

- [x] Ett nytt prov per huvud. Manus tools/motion-audit/study.mjs rapporterar 0 korsningar i 17 364 kandidatpar för Sculpted och 0 i 17 564 för Soft. Varken kontrollpunkter eller materialdata under huvudet ingår i de 7 686 nyckelposterna. Minsta berörda höjd 1 569,25 mm. Kroppens SHA-256 är oförändrad från 5750aab.

### Kindben och hakprofil efter 5f90137

- [x] Inga träffar i 17 372 respektive 17 545 kandidatpar för Sculpted och Soft i vila. HFF2 avgränsar samtliga 8 109 poster till huvudet och översta delen av halsen. Kontroll av nyckelfil, basfil och nedre gräns finns i tests/anatomy-lab.test.mjs. Lägsta berörda höjd är 1 526,3125 mm. Basfilens hash är orörd.

### Reviderad 2.1 · B, hals och armar i Anatomy Lab

- [x] 128 av 128 Node-tester. Nya kontroller för återgång utan drift, återställning, fasta avstånd över kraniet, konstanta benlängder i mätmodellen samt vänster och höger hands yta och tumriktning.
- [x] 264 prov i tools/motion-audit/lab.mjs med LAB_STEPS=32. Totalt 1 299 133 kandidatpar, 11 biblioteksutslag med positiv separationslucka, 0 bekräftade genomskärningar. Kantomfång relativt vila 0,489–2,051 vid vridning av huvudet, 0,682–1,487 vid nickning, 0,308–1,716 vid armbågsböjning och 0,501–1,591 vid vridning av underarmen. Granska fortsatt veck och lokal töjning i kombinerade rörelser.
- [x] Chromium med SwiftShader. 29 skärmbilder i emulerad touchvy 390 × 844 samt 844 × 390 och skrivbordsvy 1 240 × 880. HTML inbäddad via set_content på mobil med noll HTTP-anrop. Lokal HTTP på dator med sju anrop. Kontrollerat ansiktsbyte under paus, reglage, start, stopp, följkamera, återställning, minskad rörelse och att sidan ryms i vyn. Inga JS- eller konsolfel. Fyra hela rörelsecykler sparade från WebGL-vyn i 320 bildrutor.
- [ ] Kvar för denna yta är bland annat fysisk mobil, skulderblad, överarmsrotation, handled, grepp, underkropp, belastade positioner, muskelmarkeringar och alla övningar med redskap. Inga autentiserade integrationer eller användardata ingick i provet.

### Revidering av rörelser och ansikte efter 5fa7e87

- [x] HFA2 byggd från grunden med tools/anatomy-next/build.py och jämförd byte för byte. Sammanhängande sluten yta med 58 612 punkter och 117 220 trianglar. Separat kontrollsumma för oförändrade positioner utanför de lokala områdena kring näsa och öron. Granskat alla tre huvudalternativen. Jämfört föregående och ny Sculpted framifrån, snett framifrån och från sidan.
- [x] 132 av 132 Node-tester godkända. Nya tester följer även punkterna på huden, rörelsens avgränsning och underarmens tvärsnitt. Regionsgränser, tidigare resultat och nya mätvärden finns i docs/ANATOMY_REBUILD.md.
- [x] Tre statiska ytor utan påvisade skärningar i 17 992, 18 121 och 18 243 kandidatpar. LAB_STEPS=32 ger 264 rörelseprov och 1 472 776 kandidatpar. 14 utslag från biblioteket hade positiv lucka vid separat axeltest. Inga bekräftade genomskärningar. Kantförhållanden för huvudrotation 0,440–2,284, nickning 0,517–1,744, armbågsböjning 0,311–2,050 och underarmsrotation 0,325–1,672. Enstaka kanter töjs fortfarande lokalt. Följ upp vid kombinerade rörelser.
- [ ] Fysisk enhet, kontosynk, last, grepp, kombinerade rörelser över axelhöjd och validering av hela biblioteket ingår inte i detta isolerade prov.
- [x] Chromium med SwiftShader i emulerad touchvy 390 × 844 samt 844 × 390 och skrivbordsvy 1 240 × 880. 29 skärmbilder. Inbäddad HTML via set_content på mobil med noll HTTP-anrop. Lokal HTTP på dator med sju anrop. Ansiktsbyte under paus, reglage, start, stopp, följkamera, återställning och minskad rörelse fungerade utan JS- eller konsolfel.

### Natural · ansiktet efter fd387b8

- [x] 134 av 134 Node-tester godkända. Kontrollerat HFA2, återskapade HFF2-data, ögonens välvning i två riktningar, övergång mellan läppar och haka och luft bakom båda öronen. Jämfört med Realistic med samma kamera framifrån, i profil och snett bakifrån.
- [x] Natural i vila utan påvisad genomskärning i 19 321 kandidatpar. LAB_STEPS=32 gav 330 rörelseprov, varav 264 för de fyra huvudena och 66 för de två oförändrade armrörelserna på Natural. Av 1 828 337 kandidatpar hade 14 utslag från biblioteket positivt avstånd i separat axeltest. Inga bekräftade skärningar i provserien. Samma intervall för kantförhållandena som i föregående granskning.
- [ ] Fysisk telefon, användarens slutliga visuella bedömning, autentiserad Hevy, muskelmarkeringar och fullständiga övningar ingår inte i ansiktsprovet.
- [x] Chromium med SwiftShader, 31 skärmbilder. Inbäddad HTML i emulerad touchvy 390 × 844 samt 844 × 390 utan HTTP-anrop. Lokal HTTP på 1 240 × 880 med sju anrop. Ansiktsbyte i paus, start, stopp, tidsreglage, följkamera, återställning och minskad rörelse fungerade utan rapporterade JavaScript- eller konsolfel. Separat åtta sekunders film från labbets WebGL-yta med roterande kamera.

### Studio

- [x] Återskapat studio.bin byte för byte från de två verifierade CC0-filerna via studio_source.py och studio.py. 59 457 punkter och 118 910 trianglar. Sluten yta och samma punkter upp till 1518 mm. Ingen genomskärning i 28 685 kandidatpar i vila.
- [x] LAB_STEPS=32 gav 462 rörelseprov. Fem ansiktsval för huvudvridning och nickning samt båda triangelnäten för armbåge och underarm. 3 373 505 kandidatpar. Separat axeltest friade 33 utslag från biblioteket. Inga bekräftade skärningar i provserien. Inga kanter under 0,25 eller över 2,5 gånger ursprungslängden.
- [x] Granskat i Chromium framifrån, i profil, snett framifrån, bakifrån, under huvudvridning och vid nickning. Separata närbilder av öron, näsa, läppar och ögon.
- [ ] Fysisk telefon och slutligt visuellt godkännande.

### Studio och bicepsprovet

- [x] 137 av 137 Node-tester godkända. Alla fem ansikten behåller avstånd mellan huvudets mätpunkter vid vridning och nickning. Samma ID:n och ytor för biceps i båda geometrierna.
- [x] Chromium med SwiftShader, 41 skärmbilder. Inbäddad HTML i emulerad touchvy 390 × 844 samt 844 × 390 utan HTTP-anrop. Lokal HTTP på 1 240 × 880 med tio anrop. Inga rapporterade konsol- eller JavaScript-fel.
- [x] Val i knappraden och direkt på de renderade färgerna med mus och simulerad touch. Växling mellan huvudval under paus, armbågsböjning, byte till underarmsrotation, uppspelning, återställning och minskad rörelse.
- [ ] Fysisk telefon, användarens visuella bedömning, övriga muskelmarkeringar och validering i hela övningsbiblioteket återstår. Inga autentiserade integrationer användes i labbet.

### Axel och överarm · fysisk kontur

- [x] 143 av 143 Node-tester godkända. Kontrollerar bland annat reproducerbar modellfil, form och muskel-ID på båda triangelnäten, en sammanhängande yta per sida även vid färgkantens yttre gräns samt val och skymda ytor vid full böjning.
- [x] 5 438 ändrade punkter i grundnätet. Maximal förskjutning 8,044 mm i modellens koordinater. Inga omvända trianglar i viloläge. Areaförhållande mot ursprunglig triangel 0,946–1,258. Oförändrade huvudfiler, grundkropp och rörelselösare.
- [x] `LAB_STEPS=32 node tools/motion-audit/lab.mjs` provade den förberedda geometrin genom 462 lägen. Nacke i fem ansiktsval, armbåge och underarm i två triangelnät. Av 3 525 783 kandidatpar fick biblioteket 33 utslag som alla kunde separeras med ett oberoende axeltest. Inga bekräftade skärningar. Kantlängder 0,310–2,284 gånger viloläget.
- [x] Chromium med SwiftShader, simulerad touch och inbäddade data utan nätverksanrop. Vid 320 × 620 var samma 2 473 bildpunkter markerade för triceps för alla fem ansiktsval. Prov vid 390 × 844 omfattade val av alla nio delar, byte av grupp, uppspelning, paus och återställning. Liggande kontroll vid 844 × 390. Molnwebbläsaren blockerar direkt öppning av lokala filadresser. HTML-innehållet lästes därför in direkt i en tom sida.
- [ ] Fysisk telefon och Safari, autentiserade integrationer, samordnad skulderrörelse, återstående 49 ID:n och övningsbiblioteket ingick inte i denna kontroll.
- [x] Efter kamerajustering på breda skärmar klarade alla nio ID:n musens hover- och klickprov på renderade färgfält i Chromium med SwiftShader vid 1 240 × 880. Brachialis syns nu fritt på båda armarna. Samtliga 24 riktade anatomitester godkända på nytt.

### Underarmens form och rotation · 2027-01-01 · Anatomy Lab HFA4

- [x] Implemented · ID 11–13 i översikten på båda armarna. Tolv av 58 ID:n går nu att välja i labbet. Direktlänk `/anatomy-lab/#forearms`. Återställningspunkt `a1f911a`.
- [x] Tested · Linux, 146 av 146 godkända med `node --test tests/*.test.mjs`. Bland annat följer brachioradialis tumsidan med stabilt övre fäste och händernas mätpunkter förblir på samma plats som i grundmodellen när armen vrids och böjs. Totalt 8 709 omformade punkter på armar och axlar vid vila. Inga omvända trianglar. Som mest 5,50, 5,57 respektive 5,54 mm för de tre nya områdena i modellens koordinater.
- [x] Tested · `LAB_STEPS=32 node tools/motion-audit/lab.mjs` provade 462 lägen med nackrörelser i fem ansiktsval och armrörelser på två triangelnät. Av 3 509 789 kandidatpar gav biblioteket 33 utslag. Ett separat axeltest skilde samtliga par åt. Inga bekräftade självskärningar i stickproven. Kantlängder 0,293–2,284 gånger viloläget.
- [x] Tested · Chromium med SwiftShader på Linux. Mus och simulerad touch på de tolv färgfälten, byte mellan grupper och rörelser, uppspelning och paus. Inbäddad HTML i 390 × 844 utan HTTP-anrop, lokal HTTP i 1 240 × 880 med elva anrop. Vid 320 × 620 var samma 4 105 bildpunkter markerade i mätområdet i alla fem ansiktsval.
- [x] Visually verified · Granskat bilder från rotation och böjning med och utan färg. Kontrollerat 844 × 390 och 568 × 320 efter ändring till två spalter i den lägsta vyn. Träffprov i mitten av varje knapp för kroppsdel, kamera, muskelgrupp och muskeldel. Inga knappar i sidomenyerna går utanför modellvyn vid de testade storlekarna.
- [ ] Pending validation · Fysisk telefon och Safari, underarmens detaljval 50–54, övriga muskel-ID:n, samordnad skulderrörelse, övningsbiblioteket och integration i Body. Ingen autentiserad Hevy-session användes.

### Armveck och individuella underarmsmuskler · 2027-01-01 · Anatomy Lab HFA5

- [x] Implemented och Tested · 18 av 18 riktade Node-tester på Linux. Samma ID:n på båda triangelnäten. En sammanhängande yta per detalj och arm. Två detaljlager med 3 respektive 2 val. Test av pronator teres riktning, tum- och lillfingersida samt avståndet till armveckets mitt.
- [x] `LAB_STEPS=32 node tools/motion-audit/lab.mjs bend roll` gav 132 lägen och 1 340 786 kandidatpar utan självskärningar eller utslag för komprimerade eller utsträckta kanter. Kantlängder 0,288–2,123 gånger viloläget.
- [x] Visually verified · Granskat armvecket från sidan och snett framifrån i olika böjlägen. Chromium med SwiftShader i emulerad mobilvy 390 × 844. Träffprov direkt på alla fem detaljer utan nätverksanrop.
- [ ] Fysisk telefon och Safari, autentiserad integration, överföring till Body och kontroll i övningsbiblioteket återstår.

### Bröst och underarmar · 2027-01-01 · Anatomy Lab

- [x] Implemented och Tested · Linux, 149 av 149 godkända med `node --test tests/*.test.mjs`. ID 0, 1 och 49 överensstämmer med katalogen. Två sammanhängande sidor per region på båda triangelnäten. Bröstbenets mittlinje hålls fri, gränsen mot främre axeln testad och träffprioriteten för den djupa projektionen kontrollerad med valet på och av.
- [x] `LAB_STEPS=32 node tools/motion-audit/lab.mjs` provade 462 lägen i fyra rörelser. 3 520 999 kandidatpar. Separat axeltest friade samtliga 33 utslag från biblioteket. Inga bekräftade självskärningar eller utslag för kollapsade eller översträckta kanter i provet. Kantlängder 0,288–2,284 gånger viloläget.
- [x] Inga omvända trianglar i vila. Mot `6873bcf` ändrades 1 538 punkter i armarnas vilonät med högst 3,421 mm. Bröstets kartläggning ändrar inga punkter. Jämförelse av armvecket med och utan färg från flera vinklar.
- [x] Chromium med SwiftShader på Linux, inbäddad HTML i 390 × 844 med simulerad touch och noll HTTP-anrop. Direktval av alla 20 ID:n på den renderade modellen, återgång till armvalet efter Torso, uppspelning, paus, återställning och liggande vyer.
- [ ] Fysisk telefon och Safari, autentiserad Hevy, skuldergördelns rörelser, fullständig övningsvalidering och koppling till den ordinarie appen återstår.
- [x] Efter sista kamerajusteringen testades den inbäddade HTML-filen utan nätverk i 320 × 620, 568 × 320 och 844 × 390. Båda underarmarna ryms i liggande detaljvy. Kontrollerat knappträffar, byte mellan båda detaljlagren, bröstets djupval och återgång via Motion.

### Regional anatomi · 2027-01-01 · 58 muskel-ID:n

- [x] Tested · Linux. 152 av 152 Node-tester godkända. Alla 58 katalog-ID:n förekommer exakt en gång. Djupklassning stämmer mot katalogen. De 38 nya fälten har en sammanhängande region per sida på båda näten vid färgkant och träffgräns. Inga delade aktiva ytpunkter på samma nivå. Fältberäkningen lämnar vilogeometrin intakt.
- [x] Tested · Chromium med SwiftShader. Simulerad touch i 390 × 844 i fristående HTML. Alla 38 nytillkomna och tre tidigare bröst-ID:n träffades via synlig färg. Inga HTTP-anrop. Menybyte med pilar och återgång till Arms och återställning kontrollerade.
- [x] Tested · Chromium 1240 × 880. Samma 41 val träffades med mus och visade rätt markering under pekaren. I 320 × 620, 568 × 320, 844 × 390 och 390 × 844 kontrollerades de 16 regionmenyerna utan blockerade knappcentrum eller etiketter som gick utanför kontrollen.

### Helkroppskarta · 2027-01-01

- [x] Tested · 153 av 153 Node-tester godkända. Alla 39 ytliga ID:n går att träffa på båda näten. De fyra atlasproven kördes även separat efter den sista menyjusteringen.
- [x] Tested · Chromium med simulerad touch och fristående HTML. Tryck på rectus abdominis öppnade rätt detalj. Alla 58 menyval gav var sin ensam markerad knapp. Byte Studio → Natural → Studio med öppen karta, semimembranosus → vastus intermedius med kamerabyte, ID 0, ID 13 och återställning kontrollerade.
- [x] Visually verified · Granskat kartan från fram-, sido- och baksidan samt detaljvyer av bål, rygg, säte, lår, vader och underarm. Ytorna är anatomiska illustrationer.
- [ ] Device verified · Fysisk telefon och Safari återstår. Hevy-inloggning och riktiga pass ingick inte i dessa lokala modelltester. Inga nya slutsatser om kollisioner under fullständiga övningar.

### Obelastat sidolyft · 2027-01-02

- [x] Tested · 155 av 155 Node-tester godkända. Kontrollerar bland annat bibehållna benlängder, oförändrat huvud, mittlinje och bäcken, rigid handrörelse och exakt återgång till vilogeometrin. Stickprov längs nyckelben och skulderblad på båda sidor i fem lägen låg innanför båda modellernas ytor.
- [x] Tested · `LAB_STEPS=32 node tools/motion-audit/lab.mjs raise` gav noll skärningar mellan trianglar utan gemensamma hörn i 33 unika lägen på vartdera nätet. Kantlängder 0,450–2,373 gånger vilolängden. Dessa gränser mäter nätdeformation, inte muskelfibrer. Nedvägen använder samma geometri i omvänd ordning.
- [x] Visually verified · WebGL-sekvens med 112 bildrutor genom en hel cykel, framifrån, bakifrån och snett framifrån. Granskade även mellanlägen och ändlägen separat.
- [x] Tested · Fristående HTML i Chromium med simulerad touch och minskad rörelse, 0 nätanrop. Träff på infraspinatus vid 100°, bibehållen fas vid gruppbyte, byte av huvud, byte till armbågsböjning, Map → ID 22 → Motion samt återställning kontrollerade. Synliga kontroller kontrollerade i 390 × 844, 320 × 620, 568 × 320, 844 × 390 och 1240 × 880.
- [ ] Device verified · Fysisk telefon och Safari återstår. Ingen autentiserad Hevy-session i detta test. Belastade övningar och avståndet till individuella revben är inte verifierade.

### Axelpress · 2027-01-02

- [x] Tested · 33 lägen per nät med hantlar och 17 per nät med öppna händer under utvecklingen. Inga skärningar mellan separata hudtrianglar i dessa prov. Med hantlar gav båda näten 0,347–2,207 gånger ursprunglig kantlängd. Beräknad minsta marginal mot handtag cirka 0,81 mm och mot ändstycken cirka 4,86 mm. Renderingens grepp är en geometrisk approximation med ett litet mellanrum.
- [x] Tested · Kontroll av armens benlängder, avstånd till greppcentrum, byte mellan handformer och återgång till viloläget. Chromium med simulerad touch och fristående HTML i 390 × 844, 320 × 620, 568 × 320, 844 × 390 och 1240 × 880. Kontrollera med `python3 tools/anatomy-next/raise_review.py /tmp/hform-press --press`.
- [x] Visually verified · Granskat bilder från hela repetitionscykeln framifrån, bakifrån och snett framifrån. Flyttat verktyg bort från vikterna i stående mobilvy.
- [ ] Device verified · Fysisk telefon och Safari återstår. Ingen autentiserad Hevy-session eller bedömning av träningsbelastning i detta test.
- [x] Tested · 156 av 156 Node-tester godkända. Direktlänken #press spelades upp och pausades utan sidfel i lokalt Chromium.

### Reviderad 2.1 · Curl

- [x] 157 av 157 Node-tester godkända. Nytt test för båge, grepp, symmetrisk återgång till start och återställning.
- [x] Natural och Studio med hantlar, två rörelser och 33 lägen vardera. Inga otillåtna kollisioner hittades i de 132 proven.
- [x] Chromium med reducerad rörelse. Kontrollerat start vid 4°, byte i paus vid 106° och val av underarm.
- [ ] Fysisk telefon och koppling till övningsbiblioteket återstår.

### Exercises · separat förhandsprov

- [x] 158 av 158 Node-tester. ID:n kontrollerade mot Hevys mallkatalog.
- [x] Vanlig lokal /app#exercises saknar labbknapp och hämtar inga labbresurser i testflödet.
- [x] Chromium 390×844 med simulerade mallar samt 568×320 utan inloggning. Två grepp, sökning, 3D-filter, återgång med knapp och Escape, bibehållet rulläge. Ingen fysisk enhet eller autentiserad appsession.

### Exercises · fristående spelare

- [x] 159 av 159 Node-tester. Fristående labb med Studio och Natural fungerar fortsatt utan nätåtkomst.
- [x] Chromium 390×844 med simulerade Hevy-mallar och 568×320 utan inloggning. Två rörelser, uppspelning, paus, vinkel, muskelval, tangentbordsrotation, återställning, stängning och bevarad sökning, kategori och rulläge.
- [x] Vanlig lokal /app#exercises utan spelare. Förhandsvisning laddar inga alternativa ansikten eller pressdata.
- [ ] Fysiska mobiler och inloggad appsession återstår.
