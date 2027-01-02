# Återstart · H/FORM

Läs MASTER_PROMPT.md och detta dokument först. Kontrollera git status -sb och git log -5 --oneline. Läs DEVELOPMENT_PLAN.md, DECISIONS.md, QA_CHECKLIST.md och docs/PHASE_0.md. Läs sista avsnittet först för nästa arbetsmoment. Jämför GitHub main och Vercels produktions-SHA före fortsatt arbete. Bakgrund och testgränser finns i docs/PHASE_1.md till docs/PHASE_4.md.

## Fas 0 · Klar

Inventering, AI-granskning, Hevy Labs-regler och utvecklingsplan är dokumenterade. Föregående prompt sparad oförändrad. Ändrade filer är de fem nya styrdokumenten, AGENTS.md, ROADMAP.md, docs/MASTER_PROMPT_4.3.23.md och docs/PHASE_0.md. Version 8be2026 verifierad mot GitHub och Vercel. 51 tester godkända på baslinjen. Se QA för begränsningar. Ingen produktionskod eller driftsättning ändrad.

## Fas 1a · Retur och nya försök

api/auth/hevy/login.js, callback.js och lib/hevy-routes.js använder nu gemensamma returvägar. tests/hevy-login.test.mjs gav först tre fel mot baslinjen och därefter 6 av 6 godkända. Verkligt första mobilfel kvarstår att verifiera. Fortsättning i 1b.

## Fas 1b · Session och version

Ändrat lib/hevy-api.js, lib/hevy-auth.js, api/auth/session.js, api/exercises.js, api/logout.js, api/workouts.js, api/feedback.js, vercel.json, public/app-shell.js, public/model4322.js, public/index.html och de tre aktiva HTML-sidorna. Infört tidsgränser, låshantering och stabila ingångar. tests/hevy-login.test.mjs omfattar nu nio testfall. Hela sviten passerade lokalt. Preview 9d0620f verifierade aktuella ingångar inklusive /app/history.

## Fas 1c · Webbläsare och återstart

Tillagt tests/routing.test.mjs, tools/auth-fixture.mjs, tools/auth-smoke.py och docs/PHASE_1.md. Uppdaterat public/app-shell.js och public/model4322.js för en redan öppen Body-vy när en annan flik har kopplat Hevy. Se QA_CHECKLIST.md och DECISIONS.md. 59 kodtester passerade. Öppen validering av första inloggningen på fysisk mobil och verklig kontosynk. Bevara integriteten genom att endast följa upp felkategori och tid om det händer på nytt.

## Historik · Start av fas 2.1, EXTRA HIGH

Efter nivåbyte enligt MASTER_PROMPT.md 0.2, verifiera releasen och skapa en separat gren från aktuell main. Läs fas 2. Lås kamera, pose och ljus i en reproducerbar testscen. Fånga överarmen vid biceps från sidan vid utsträckt arm och jämför med böjd arm. Kontrollera trianglar, ytnormaler och ledvikter innan någon geometri ändras. Spara basbilder och mät laddningstid samt bildtid för att kunna upptäcka försämringar. Behåll färger, muskelval och befintlig viktvisualisering.

## Fas 1d · Releasekontroll

Vercel Preview 4416170 var READY. Äldre länkar, startsida, historik, 401 utan session och callback utan parametrar kontrollerades. tools/auth-smoke.py granskar nu både HTTP-returen och öppnad Recovery efter att vyn har förbrukat parametern bodyView. Tidigare kontroll av adressfältet kunde köras före eller efter den avsedda rensningen. Tillhörande verifiering anges i QA_CHECKLIST.md. Inga ändringar av produktionskod efter 4416170. Fortsätt enligt fas 2.1 ovan efter nivåbyte.

## Fas 2a · Sammanhängande överyta · EXTRA HIGH

GitHub main och Vercel var på fede114. Arbetet på feature/body-surface ändrar public/model4322.js, två nya binärer under public/assets, tests/rig.mjs, tests/model-assets.test.mjs, tests/surface.test.mjs och tools/motion-audit/{audit.mjs,folds.mjs,detail.py,shoulders.py}. Se DECISIONS.md och QA_CHECKLIST.md. Återskapat och rättat hålet i överarmen. Behåll 4.3.24 som återställningspunkt. Nästa moment på samma nivå är att forma serratus, mediala lår, ansikte och extremiteter. Kontrollera kabelstation, spetsiga veck och bildkostnad före release. Ännu ingen ny produktionsversion.

## Fas 2b · Kabelstation

public/guide-equipment.js, public/model4322.js och tools/motion-audit/framing.mjs centrerar magasinet och ramar in de nya stolparna. tests/guide-equipment.test.mjs och tools/motion-audit/detail.py kontrollerar frigång och infästning. Sju utrustningstester godkända. Nästa moment på EXTRA HIGH är anatomiska ytjusteringar enligt 2.5–2.10.

## Fas 2c · Anatomiska konturer och extremiteter

public/model4322.js formar huvudet och fötterna i bindläget och justerar handens viloläge, knogar, fingrar och grepp. tools/motion-audit/tissue.py bygger den nya tabellen under public/assets. Tillagt tools/motion-audit/digits.mjs, nya vyer i detail.py och regressionsfall i tests/surface.test.mjs och tests/model-assets.test.mjs. Nästa moment på samma nivå är att förbättra kvarvarande veck, mäta CPU-kostnad, göra en bred omkörning och verifiera release.

## Fas 2d · 4.3.25 · Releasekandidat

Uppdaterade aktiva versioner i public/app-shell.js, public/coach-v4322.html, public/motion-v4322.html, public/feedback-v4322.html och api/feedback.js. Behöll 4.3.24 i listan över tillåtna versioner. Justerade armbåge, stöd och mjukdelar i public/model4322.js. Uppdaterade digits.mjs, folds.mjs och gallery.mjs samt lade till comparison.py under tools/motion-audit. Läs docs/PHASE_2.md för mål, reproduktion och begränsningar. Nästa moment på samma nivå är att jämföra Vercels förhandsbygge med grenens commit, slutföra WebGL-kontrollerna och kontrollera releasen.

## Fas 2e · Testad version 4.3.25

Programkod i 5f5207a. Vercel Preview READY på samma commit. Efter detta ändrades enbart QA_CHECKLIST.md och PROGRESS.md. 63 kodtester, 87 WebGL-varianter, två lokala webbläsarbredder samt separata tester av redskap, vikter och fingrar. Se QA_CHECKLIST.md och docs/PHASE_2.md för testresultat, begränsningar och två kvarvarande lokala veck i Commando pull-up. Originalet ligger på fede114. Återställ i så fall hela versionen så att modellskript och binärer matchar.

## Nästa moment · Fas 3.1, HIGH

Efter nivåbyte enligt MASTER_PROMPT.md 0.2, kontrollera GitHub main och Vercel, öppna en ny gren och börja med mobilmätning av 4.3.25. Separera resursladdning, shaderkompilering, första synliga 3D-bild och animatörens bildtid. Använd minst en kall och en varm öppning av samma övning. Undersök den högre kostnaden för axlar och normaler och förhindra att ett svep väljer en muskel. Testa därefter en- och tvåfingerinteraktioner, byte mellan fram- och baksida samt återställning av kameran. Ingen fysisk enhet har verifierats. Verklig Hevy-retur från telefon återstår från fas 1. Behåll lokal analys och befintliga färgroller.

## Fas 3a · Mobilprestanda och datacache

Baslinje main och produktion 64e949f. Ny gren feature/mobile-performance. Infört public/body-store.js med separata sessionsmarkörer, delad läsning och bakgrundskontroll. Ändrat API för Body, sessionskontroll och övningar, lib/hevy-api.js, public/app-shell.js, coach-v4322.html och model4322.js. Nya tester i tests/body-store.test.mjs och tools/mobile-bench.py. Nästa moment på HIGH är pekgester, menyanimering, kamera och webbläsarkontroll.

## Fas 3b · Body och gymflöde · 4.3.26

Pekgester och avbrytbar panel i public/orbit.js och model4322.js. Touchytor och kompakt vy i interface.css. Liveindikator, pausad tracking, kameraavbrott och skärmlås i motion-v4322.html. Versionsreferenser i coach, motion, feedback, app-shell och api/feedback.js. Behörighetsfel överförs genom body-store.js. Tester i tests/orbit.test.mjs, tests/body-store.test.mjs och tools/mobile-{touch,coach}.py. Se docs/PHASE_3.md och QA_CHECKLIST.md. Nästa moment på HIGH är att kontrollera Vercel Preview mot branchens SHA före produktionsbeslut, sedan fas 4.1.

## Fas 3 · Verifierad preview

Vercel Preview READY på 9bbbff4. Föregående stabila version 64e949f finns som separat arkiv. Vid nästa start läs docs/PHASE_3.md och kontrollera produktions-SHA. Nästa moment på HIGH är fas 4.1–4.4 med separata markeringar för volym och symtom, personlig jämförelse, källor och en lokal check-in. Kvarstående fysiska prov finns i QA_CHECKLIST.md.

## Fas 4a · Belastningsjämförelse och check-in

4.3.26 ad00963 verifierad i produktion, 15 av 15 jämförda svar matchade. Gren feature/recovery-check-in, version 4.3.27. Ändrat public/model4322.js, lagt till recovery-check.js, uppdaterat interaction.css och versionsreferenser för app, Coach och feedback. Tester i tests/recovery-check.test.mjs och tools/recovery-smoke.py. Se docs/PHASE_4.md. Fortsätt på HIGH med 4.5–4.7, bekräftelse av avvikelser och flerspråkiga anteckningar. Granska integritet före visning av originaltext.

## Fas 4b · Träningssignaler och Workout notes

Ändrat lib/hevy-recovery.js för uttryck på sju språk och arbetsset. API i api/body-activity.js för explicit visning av en matchad anteckning. public/recovery-signals.js, recovery-check.js, model4322.js och interaction.css visar arbetsset, frivilliga svar, bekräftelse, korrigering, historik och avvisning. Uppdaterat tests/recovery.test.mjs och tools/recovery-smoke.py. Nytt tests/note-read.test.mjs. Bekräftat med lokala syntetiska data enligt QA_CHECKLIST.md. Läs docs/PHASE_4.md för begränsningar. Nästa moment på HIGH är att jämföra Vercel Preview med rätt SHA och gå igenom det avslutande UI-testet innan produktion.

## Nästa moment · Fas 5.1 · EXTRA HIGH

Senaste testade programkod för 4.3.27 är 76a478f i feature/recovery-check-in. Verifierad preview och UI, se QA_CHECKLIST.md. Efter detta ändrades bara QA och status. Återställningspunkt ad00963 för 4.3.26. Bekräfta main och produktion vid återstart. Läs MASTER_PROMPT.md avsnitt 5 och arkiverade planer. Börja med att kartlägga tillstånd och tidsgränser i public/motion-v4322.html. Skapa reproducerbara tester för hela och partiella reps, uppstart, pauser, tappade bildrutor och förlorad tracking innan räkningen ändras. EXTRA HIGH motiveras av kopplingen mellan bildfrekvens, ledvinklar, rörelseriktning, övningsprofiler och dubbelräkning. Behåll lokal analys. Verifiering på fysisk enhet, riktiga Hevy-pass och faktisk kameratracking återstår.

## Ny prioritet · 2.1 före 5.1

Originaluppdrag i docs/PHASE_2_1_REQUEST.md. Baslinje 4.3.27 b0e46b7 bekräftad mot GitHub och Vercel. Gren feature/anatomy-21. Läs docs/PHASE_2_1.md för diagnos och ritning. Verktyget tools/anatomy/strain.mjs mäter kanter i 13 faser per rörelse. Nästa moment på EXTRA HIGH är att generera den nya bindytan isolerat.

## 2.1a · Ny anatomi i separat gren

Ny byggkedja i tools/anatomy med registrering, nya tvärsnitt, sammanfogad yta, skulderankare och komprimerade resurser. Ändringar i public/model4322.js, public/assets, tester och tools/motion-audit. Samma 58 etiketter, ny atlas för axelpartiet. Befintliga koordinater för bäckenet behålls. Grepp, tår, armveck, armbåge, biceps, bröst, rygg, material och huvud omarbetade. Gren feature/anatomy-21, bas och reservversion b0e46b7. Ingen produktionsväxling. Pågående validering av samtliga rörelser inklusive extra kameravinklar, cache och volym. Nästa tekniska risk är att gångcykeln blir större än minnesgränsen för interpolerad uppspelning.

## 2.1b · Hela ytan och rörelsecachen

Ändrat public/model4322.js för överarmsrotation, ledveck, tåstöd, grepp, kameragränser och rörelsecache. Uppdaterat versioner i app-shell.js, coach-, motion- och feedbacksidorna och api/feedback.js. Centrerat variantpilar i interaction.css. Uppdaterat tests/surface.test.mjs, tools/motion-audit/{detail.py,folds.mjs,render.py} samt lagt till offline.py och tools/anatomy/memory.mjs. Testresultat i QA_CHECKLIST.md. 4.3.27 b0e46b7 är fortsatt reserv och produktion. Grenen ska stanna i preview tills prestanda, övergångar och slutförda kontroller är klara.

## Nästa moment · 2.1c · HIGH

Kod 6a7e232 i feature/anatomy-21 är verifierad i Vercel Preview. Efter denna commit ändrades endast dokumentation. Se docs/PHASE_2_1.md, QA_CHECKLIST.md och särskilt punkterna 8–12 i docs/PHASE_2_1_REQUEST.md. Återgå inte till 5.1 förrän 2.1 är klar. Ingen produktion eller ändring av Hevy-data.

1. Börja med profilerad CPU-kostnad i public/model4322.js och startordningen i public/coach-v4322.html. Mät första visning av Body direkt och från Home. Jämför samma prov flera gånger med 4.3.27. Behåll fungerande cache, adaptiv upplösning, äldre reservresurs, hänsyn till databesparing och inaktiv bakgrund. Upprepa geometritester om beräkningsordningen ändras.
2. Förfina introduktion, markeringar och övergångar i Body, Activity och Recovery med reducerad rörelse och touch. Återanvänd samma SVG för verklig uppstart och Movement Understood. Undersök Flow i public/app-shell.js samt public/interface.js och public/interface.css. Inga artificiella väntetider.
3. Gör ny full visuell genomgång på slutlig kod, uppdatera samtliga omslag och kör lokala tester samt Vercel Preview. Kontrollera tillgång till verklig mobil och autentiserad integration för återstående steg. Bedöm release först efter detta. När 2.1 är klar gäller nästa checkpoint inför 5.1 med EXTRA HIGH.

## 2.1c · Gemensam våg i laddningsvyn och på Home

Uppdaterade public/interface.js, interface.css och app-shell.js. Test med tools/startup-smoke.py godkänt. Ingen minimitid på startskärmen. Pågående arbete på samma gren med uppskjuten 3D-laddning, rörelsecache och kontroller i Chromium.

## 2.1c · 3D och träfftest

Ändrat public/coach-v4322.html och public/model4322.js. Nya tester i tests/surface.test.mjs, tools/atlas-smoke.py och tools/body-startup.py. tools/motion-audit/folds.mjs kan kontrollera återspelning med HF_WARM=1. Kall beräkning av muskel- och ledpositioner är oförändrad. Sparade poser hade små avrundningsfel som kunde ge skärningar i hals, fötter och axelveck. Utökat precisionen i dessa regioner. Kontrollerar hela ytan, samtliga omslag och förhandsgranskning inför överlämning.

## 2.1c · Mätning och återstart

Kod 623da02 och interpolationskontroll b206525. 83 tester godkända. Avslutade kontroller och mätvärden finns i QA_CHECKLIST.md och docs/PHASE_2_1.md. Sparade poser går snabbare att återspela. Första varvet kräver mer processortid än 4.3.27. Avvakta produktionsbyte tills kallstart och rörelse har kontrollerats på telefon tillsammans med verklig inloggning. Behåll 4.3.27 b0e46b7 på main under tiden.

## Nästa kodmoment · 5.1 · EXTRA HIGH

Läs MASTER_PROMPT.md avsnitt 5.1 och återanvänd planen ovan för lokala tester av rörelsesekvenser i public/motion-v4322.html. Börja med reproducerbara fall för tappade bildrutor, partiella repetitioner och pauser. Skilj simulerade tester från manuell utvärdering av faktiska videor. Ändra inte räknaren innan nuläget har mätts. Kontrollera aktiv gren mot main och bevara 2.1c som separat återställningspunkt.

### Export 4.3.28c

Samma appversion 4.3.28 under utveckling. Uppdaterade omslag i public/model4322.js. tools/motion-audit/render.py och gallery.mjs visar en fri vy underifrån i Walking lunge i galleriet. För aktuell version av spelaren, kör tools/motion-audit/offline.py med sökväg för HTML-filen. Offlinevisningen använder exempelvikter och börjar med Toes to bar.

## Ny prioritering · feature/activity-continuity

Läs docs/REVISED_PHASE_2_1.md tillsammans med MASTER_PROMPT.md. Revideringen ersätter den gamla beställningen för 2.1. Utgångspunkt b0ca47d på feature/anatomy-21, produktion b0e46b7. Ingen ändring av den gamla kroppens grundgeometri. Fas 3–4 har lokalt testade funktioner, enhets- och integrationstester återstår enligt QA_CHECKLIST.md.

Ändrat api/body-activity.js, public/body-store.js och public/app-shell.js för delad historik och fem passkort i #history. public/interface.js, interface.css, app-shell.js och model4322.js styr start, retur och avbrytbara rörelser i muskelpanelen. Se tests/body-store.test.mjs, tests/note-read.test.mjs, tools/startup-smoke.py, tools/history-smoke.py och QA_CHECKLIST.md. När ett dokument förstörs eller användaren byts ska tidigare data inte visas från beständig lagring. Den separata reservvägen /app/history finns kvar.

### Nästa moment · 5.1 · EXTRA HIGH

tests/coach-replay.test.mjs ger första baslinjen för push i public/motion-v4322.html. Räknaren är oförändrad. Granska motion41, observation42, stage41, avbrottsgränsen 0,38 s och villkoret seen >= 5 i förhållande till olika bildfrekvenser. Utöka provmatrisen med tidsskalning, oeniga sidor, statiska positioner och övningsprofiler innan ändringar. Validera mot märkta videor när de finns. Genomför Coach, kamerahantering och interaktiv resultatvy enligt planen. Först därefter kommer förstudien för helt ny modell och sedan fas 6.

## 5.1a · Baslinje från 3edc482

Gren feature/coach-replay. tests/coach-fixtures.mjs och tools/coach-audit.mjs matar samma syntetiska 2D-serier till appens ledvinkel-, sidvals-, utjämnings- och faslogik. Kör node tools/coach-audit.mjs 3edc482 från repots rot. Modellen och kameran är simulerade. Före ändringar i analysen gav en enda avvikande vinkel en extra träff, en falsk återgång delade en rörelse i två och ett spårningsavbrott i planka fick räknad tid. Korta knäböj ingick i samma totalsiffra som övriga försök. Jämför samma prov efter förändringarna. Kameraklipp med manuell märkning saknas.

## 5.1b · Räknare och intervall

public/coach-counter.mjs, public/motion-v4322.html och public/app-shell.js byter till Motion 4.3.0 för lokal mätning. Tester i tests/coach-replay.test.mjs. 504 av 504 syntetiska tvårepssekvenser gav rätt antal efter ändringen mot 497 innan. Se tools/coach-audit.mjs. Fortsätt med resultatens underlag, jämförelser och osäkerhet innan gränssnittet för videogranskning byggs ut.

## 5.2–5.3 · Återkoppling med tid och mätvärde

Arbetet finns på feature/coach-replay ovanpå 3edc482. Baslinje e2eaf12 och räknare d864896. public/coach-feedback.mjs separerar råd från DOM. Den befintliga översikten, tidslinjen, rapporten och Advanced i public/motion-v4322.html använder nu mätningen. Plankvarianterna prövas med olika armställning. 111 Node-tester, 27 för Coach, och lokala webbläsarprov är gröna. Se QA_CHECKLIST.md. Etiketterade inspelningar med riktiga personer saknas.

### Nästa moment · Resultatvy och kamera · HIGH

Senaste analyserade kodpunkt b4fbdfb. [Fasrapporten](docs/PHASE_5.md) anger metoder, prov, begränsningar och källor. tools/coach-offline.py paketerar en lokal demo för granskning. Källgren feature/coach-replay. Kontrollera Git och aktuell Vercel Preview mot grenens senaste commit vid återstart. Produktionsgrenen main var b0e46b7 vid kontrollen. Ingen sammanslagning i detta moment.

Läs revideringens avsnitt 8–9 och kameratillägget. Börja i review, sync, jump och summary i public/motion-v4322.html. Behåll de exakta tiderna i report.coaching, report.partials, report.timing och report.moments. Visa video och navigerbar tidslinje samtidigt i bred vy, kompakt tidslinje under videon i mobilvy. Samordna paus, markerat avsnitt, valbar loop och markörer från Advanced. Utöka tools/coach-review.py med kontroller för detta. Bevara kamerans kontroller och hantera redan beviljad åtkomst samt återgång. Separat fysisk PWA-verifiering i fas 7. Ingen ny kropp innan Coach-momentet är säkrat.

## Fas 5 · Interaktiv granskning

Utgångspunkt 33d4853 på feature/coach-replay. Gemensam spelare i public/motion-v4322.html, public/coach-playback.mjs och public/coach-review.css. Översikt och tidslinje pausar på en observation. Advanced spelar upp en fas, vändning, repetition eller ett håll. Loop upprepar valt tidsintervall. Full set återstartar hela klippet. 31 riktade Node-tester och lokal Chromium med båda simuleringarna, videofil med simulerade landmärken samt tre fristående exempel gick igenom. Nästa moment på samma nivå gäller kameran.

## Fas 5 · Kamerans livscykel

Vid ett aktivt tryck på Open coach skickar app-shell.js en kortlivad engångsmarkering till den valda övningen i samma flik. Endast redan beviljad kamerabehörighet tillåter automatisk förhandsvisning. Kamera, ljud och inspelning har separata kontroller. Bakgrund stoppar spåret. En aktiv förhandsvisning kan återupptas om behörigheten består. Inspelning avslutas i stället. Direktlänkar och demo öppnar ingen kamera på egen hand. Kameratestet tools/mobile-coach.py gick igenom i Chromium med simulerad behörighet och kamerakälla. Fysisk mobil och PWA återstår.

## Fas 5.4 · Övningsregistret

En gemensam källa i public/coach-profiles.js för katalogen och analysvyn. 68 lokala profiler i 24 familjer, 15 statiska positioner. Sju experimentella profiler, 61 grundläggande. Länkar utan matchning kräver ett aktivt övningsval. Ingen ny analysnivå för Hevy-mallar eller 3D-visningar utan stöd. Rådata för 3D, Hevy-synk och Recovery är orörda under detta moment. Se docs/PHASE_5.md för granskning, metoder, villkor och begränsningar.

### Nästa moment · Reviderad 2.1, anatomisk förstudie · EXTRA HIGH

Kodpunkter 375be95 för uppspelning, 55db4af för kamera och 532b96c för övningsregister. Läs senaste QA_CHECKLIST.md och docs/PHASE_5.md. 119 Node-tester och aktuella lokala webbläsarprov är gröna. Fysiska enheter, verklig träning på film och skarp inloggning återstår. Gren feature/coach-replay, utgångspunkt 33d4853. Jämför Git och Vercel vid återstart. Produktion låg kvar på b0e46b7. Inga ändringar av användarens träningsdata.

Nästa kodfas gäller den oberoende modellen. Börja med referensstudie och teknisk plan enligt docs/REVISED_PHASE_2_1.md avsnitt 2.1 och villkoren A–F. Dokumentera källor, rättigheter och risker före meshbygge. Bevara tidigare modell som körbar funktionsreferens. Ingen ny geometri eller omarbetning av animationer i detta Coach-steg. Gör slutlig kontroll av animationsbanor och kollisioner i fas 6 på den nya riggen.

## Reviderad 2.1 · Förstudie före modellering

feature/anatomy-rebuild från 2025ad2. Förstudie i docs/ANATOMY_REBUILD.md med referenser, antropometri, analys av gamla glödkartan, topologi, rigg, material och provordning. Uppdaterade beslut, plan och QA. Ingen modell byggd vid denna punkt. Fortsätt med A i isolerad scen.

### Reviderad 2.1 · A, första ytan

Byggkedja tools/anatomy-next, separat public/anatomy-lab, tests/anatomy-lab.test.mjs och tools/motion-audit/study.mjs. Grundformen är sparad med kortare armar, ny ansiktsprofil och valda ögondetaljer. Bevara kroppsformen efter användarens bildgranskning. Nästa steg är de två mjukare ansiktsalternativen i samma vy. Se docs/ANATOMY_REBUILD.md. Ingen omkoppling i befintliga vyer.

### Reviderad 2.1 · A, två nya ansiktsval på samma kropp

feature/anatomy-rebuild. 9712b71 förstudie, 5750aab låst kroppsform. I public/anatomy-lab/ visas nu Sculpted, Minimal och tidigare Realistic i samma vy. Ny fil faces.bin från tools/anatomy-next/variants.py. Uppdaterade viewer.js, index.html, review.py, tests/anatomy-lab.test.mjs och styrdokument. Se docs/ANATOMY_REBUILD.md för reproduktion och QA_CHECKLIST.md för vad som kontrollerades. 124 tester gröna. Kroppsformen nedanför huvudet är oförändrad mellan valen, inklusive armarnas kortare räckvidd. Inga produktionsrutter har ändrats.

Fortsätt på EXTRA HIGH med det visuella valet för A och därefter B i labbet. Bevara samtliga tre ansikten för jämförelse. Mät armarnas räckvidd, pröva lokal axel och armbåge, fördela underarmsvridning och kontrollera fingrar mot redskap innan posearbete kopplas till appen. Kör om A–F inför byte. Kontrollera Git och Vercel vid återstart.

### Reviderad 2.1 · A, justerad käke och större avstånd mellan ansiktsdragen

Efter b9909a9 ersattes Minimal i labbet av Soft med synliga ansiktsdrag. Ny profil i tools/anatomy-next/variants.py, synkroniserad skuggning i public/anatomy-lab/viewer.js, ny faces.bin och uppdaterad väljare, review.py och tests/anatomy-lab.test.mjs. Se docs/ANATOMY_REBUILD.md. Grundkroppen och Realistic oförändrade. Sculpted visas först. Nästa moment på EXTRA HIGH följer ovanstående plan för A och B.

### Reviderad 2.1 · A, kindben och undersida av hakan

Efter 5f90137 granskades OpenStax 7.2 och 11.3 för okbåge, underkäke och munbotten. Justerat ytan i tools/anatomy-next/variants.py, public/anatomy-lab/faces.bin, viewer.js och tests/anatomy-lab.test.mjs. Endast ansikte och främre övergången vid översta halsen ändras. Se docs/ANATOMY_REBUILD.md för HFF2 och kontrollmått. Bibehåll den sparade kroppsformen 5750aab. A avser statisk form. Rörelse i hals och axlar ska provas i B. Fortsätt enligt plan på EXTRA HIGH.

### Reviderad 2.1 · B, första rörelseprovet efter 92881df

På feature/anatomy-rebuild har public/anatomy-lab/index.html, viewer.js och nya motion.js en fristående spelare för huvudrotation, nackböjning, armbågsböjning och underarmsrotation. Sparat tekniskt underlag i docs/ANATOMY_REBUILD.md. Nya tester i tests/anatomy-motion.test.mjs och tools/motion-audit/lab.mjs med lab-overlap.mjs. Uppdaterat tools/anatomy-next/review.py och lagt till motion_review.py för att kontrollera både inbäddade filer och HTTP. Verifierat 128 kodtester och 264 rörelseprov enligt QA_CHECKLIST.md. Kroppsfilen är oförändrad från 5750aab och ansiktena från 92881df. Den ordinarie appen är orörd.

Vid återstart, kontrollera Git och Vercel och fortsätt B i labbet på EXTRA HIGH. Börja med nyckelben, skulderblad och lokal överarmsrotation vid armlyft. Behåll mätningarna för armarna och lägg till tester för armhålor och räckvidd mot en stång. Visuellt slutval för A och resten av B–F kvarstår.

### Reviderad 2.1 · A och B efter filmgranskningen

På feature/anatomy-rebuild har näsan och ytterörat modellerats om i tools/anatomy-next/detail.py, build.py och variants.py. Uppdaterade public/anatomy-lab/body.bin, faces.bin och viewer.js. Förbättrat samtliga fyra rörelser i motion.js. Överarmens utgångsläge, armbågsveck, biceps, underarmens rotation och halsens koppling till skuldran har nya beräkningar. Ändrat tools/motion-audit/lab.mjs och tests/anatomy-lab.test.mjs samt tests/anatomy-motion.test.mjs. Se docs/ANATOMY_REBUILD.md för källor och mätningar. Kontrollresultat i QA_CHECKLIST.md. 5fa7e87 är återställningspunkten.

Ordinarie /app, Hevy, Coach, databasen och övningsbiblioteket är orörda. Nästa moment på EXTRA HIGH är att låta nyckelben, skulderblad och överarm samverka vid armlyft. Utvärdera räckvidd mot stång i labbet före arbete med fullständiga övningar. Behåll tidigare steg för slutgranskning av ansiktet, alla muskelmarkeringar och validering A–F innan produktionsbyte.

### Reviderad 2.1 · Natural i Anatomy Lab

Återställningspunkt fd387b8 på feature/anatomy-rebuild. Verktyget tools/anatomy-next/variants.py genererar Natural i faces.bin. I public/anatomy-lab/ visas nu den nya formen först, med tre bevarade jämförelser. Byt ansikte i /anatomy-lab/#face och kontrollera underkäken i /anatomy-lab/#nod. Öppna välvda ögon, anpassad kind och käke samt en fri ytterkant bakom örat. Se docs/ANATOMY_REBUILD.md för källor och mätningar. Förhandsvisning, tester och rörelsegranskning läser HFF3. Kontrollera alltid formatet vid en framtida ändring av basnätet.

Ingen ändring av body.bin, motion.js, produktionsappen eller användardata. Nästa moment på EXTRA HIGH är att börja med en befintlig muskelidentitet på överarmen och följa den genom rörelsen i labbet. Undvik att ändra användarens godkända kroppsform och armrörelser. Slutligt ansiktsval, muskelmarkeringar, skuldror och återstående steg före produktion kvarstår.

### Reviderad 2.1 · Studio

Nytt val i /anatomy-lab/#face. Föregående återställningspunkt f993359. Huvudet byggdes om med nya kantöglor för ögon och öron. Kroppens grundfil och motion.js bevarade. Se docs/ANATOMY_REBUILD.md om källor, format och mått samt QA_CHECKLIST.md för provserien. Nästa moment på EXTRA HIGH är en separat kontroll av biceps båda huvuden vid armbågsböjning. Ordinarie app och Hevy förblir orörda.

### Reviderad 2.1 · Första bicepsprovet

Efter Studio i 3e1c4a8 har public/anatomy-lab/ fått valbara markeringar för ID 5 och 6 på båda armarna. Öppna /anatomy-lab/#biceps eller välj Motion och Elbow flexion. Använd knapparna eller tryck på armen. För ansiktsgranskning används /anatomy-lab/#face. Se docs/ANATOMY_REBUILD.md för källor och metod samt QA_CHECKLIST.md för de 137 kodtesterna, 462 rörelseproven och webbläsarkontrollerna. Ingen produktionsändring. Behåll tidigare versioner under granskningen.

Nästa separata moment på EXTRA HIGH är att pröva triceps och gränsen mot deltoideus i samma labb. Ta hänsyn till eventuell ny återkoppling på Studio först. Markeringar för övriga muskelidentiteter, samordnad skulderrörelse, fullständiga övningar och fysisk enhet återstår.

### Reviderad 2.1 · Fysisk kontur på axel och överarm

Återställningspunkt `67b0dc5` på `feature/anatomy-rebuild`. Studio behålls. Öppna `/anatomy-lab/#triceps` eller välj **Arms**. Nio av 58 muskel-ID:n är nu granskbara på den nya kroppen, sju fler än i bicepsprovet. Både form och ID sitter på kroppens punkter. De sju ytliga delarna får egen kontur även utan färg. Brachialis och triceps mediala huvud visas som djupa projektioner. Användarens senaste val av skarpa konturer och tydliga färger ersätter försöket med bred färgövergång.

Ändrat i `public/anatomy-lab/` med nya `arms.bin` och `upper-arm.js`, indexering i `studio.js`, visning i `index.html` och `viewer.js`. Förberedelse och granskning i `tools/anatomy-next/pack-arms.mjs`, `review.py`, `motion_review.py`, `tools/motion-audit/lab.mjs` och `tests/anatomy-upper-arm.test.mjs`. Metod, källor och begränsningar finns i `docs/ANATOMY_REBUILD.md`. Se QA_CHECKLIST.md för kontroller. Ordinarie app och Hevy förblir orörda.

Nästa moment på EXTRA HIGH är att pröva samma metod för underarmen, ID 11–13, genom hela vridningen. Kontrollera även att biceps och triceps förblir förankrade vid kontakten mellan underarm och överarm. Kvar är 49 identiteter, skulderrörelser, fullständig övningsvalidering och telefonprov.

### Kamerakontroll efter 53b258c

Vid musprov på 1 240 × 880 låg en del av brachialis på bortre armen under sidomenyn. Anpassade kameran i `public/anatomy-lab/viewer.js` så att båda armarna får plats mellan kontrollerna i bred vy. Närbilden på smala skärmar är kvar. Inga modellfiler ändrades i detta steg. Upprepat musprov och 24 riktade tester godkända. Nästa moment är fortsatt underarmen enligt DEVELOPMENT_PLAN.md.

### Reviderad 2.1 · Underarmens form och rotation

Återställningspunkt `a1f911a` på `feature/anatomy-rebuild`. Öppna `/anatomy-lab/#forearms` eller välj **Arms → Forearm**. Böjare, sträckare och brachioradialis (11–13) går att markera på båda armarna. Välj mellan **Forearm rotation** och **Elbow flexion** i rörelsemenyn. Rörelsen börjar pausad i neutralläge vid direktlänken. Kameran följer underarmen. Markeringarnas läge följer den skulpterade ytan genom rotationen. Underarmens utjämning utgår från kroppsformen före den nya skulpteringen för att bevara konturerna.

Ändrat i `public/anatomy-lab/` med format HFA4 i `arms.bin`, inläsning i `upper-arm.js`, rörelselösning i `motion.js`, vy och reglage i `viewer.js` och `index.html`. Uppdaterade `tools/anatomy-next/pack-arms.mjs`, `tools/anatomy-next/motion_review.py`, `tools/motion-audit/lab.mjs`, `tests/anatomy-motion.test.mjs` och `tests/anatomy-upper-arm.test.mjs`. Källor och metod finns i `docs/ANATOMY_REBUILD.md`. Kontroller finns i QA_CHECKLIST.md.

Tolv av 58 muskel-ID:n på den nya kroppen är valbara. Nästa moment på EXTRA HIGH är att pröva ID 50–54 med översikten kvar som standard. Börja med pronator teres. Fysisk telefon, fullständiga övningar och integration i ordinarie Body återstår. Inga ändringar i Hevy eller produktionsappen.

### Reviderad 2.1 · Armveck och detaljval

Utgångspunkt `6873bcf`. Justerat armvecket i labbets `motion.js`, dragit brachioradialis mot utsidan i `pack-arms.mjs` och lagt till ID 50–54 i `arms.bin`, `upper-arm.js`, `viewer.js` och `index.html`. Utökat `tests/anatomy-upper-arm.test.mjs` och `tools/anatomy-next/motion_review.py`. Nu 17 av 58 ID:n. Inga ändringar i produktionsappen. Fortsätt med den befintliga bröstformen.

### Reviderad 2.1 · Bröst och främre axel

Återställningspunkt `a5b7498` efter armvecket och fem underarmsdetaljer. Öppna **Torso** eller `/anatomy-lab/#chest` för bröstet. De ytliga delarna av pectoralis major har ID 0 och 1. Pectoralis minor (49) är märkt **Deep** och avstängd från start. Återgång till **Arms** återställer den senaste armgruppen och valen. Kroppens grundfil, ansiktsfiler och armfilen från `a5b7498` är oförändrade.

Ändrat labbets `upper-arm.js`, `index.html`, `viewer.js`, byggverktyget `pack-arms.mjs`, `motion_review.py` samt `tests/anatomy-upper-arm.test.mjs`. Kameran ger extra plats åt underarmarna i breda, låga vyer. Dokumentation i `docs/ANATOMY_REBUILD.md` samt plan, beslut och QA i projektroten.

Totalt 20 av 58 muskel-ID:n är nu valbara i labbet. Se DEVELOPMENT_PLAN.md för nästa steg med bukmusklerna och serratus anterior på EXTRA HIGH. Återstående 38 ID:n, skulderbladets rörelse, hela övningsbiblioteket, fysisk mobil och överföring till Body återstår. Inga ändringar i produktionsappen eller användardata.

### Reviderad 2.1 · Alla regionala val

Utgångspunkt `3c8e0cc`. De 38 återstående ID:na i katalogen har nu egna val i `public/anatomy-lab/atlas.js`. Torso och Legs har regionmenyer i labbets index.html. Viewer och träfftest delar kanalordning, gränser och djupval. Ändrat `upper-arm.js`, `viewer.js`, `tools/anatomy-next/review.py` samt tillagt `tests/anatomy-atlas.test.mjs` och `tools/anatomy-next/atlas_review.py`. Alla grundnät, kroppens mått, huvudfiler, armarnas form och rörelselösaren är oförändrade. Nästa moment är att knyta samman områdena i en valbar helkroppsvy.

### Reviderad 2.1 · Helkroppskarta

Efter `a8a84c1` finns nu `/anatomy-lab/#map` med direktval och meny för hela katalogen. Ändrat index.html, atlas.js och viewer.js i labbet samt tester, granskningsverktyg och dokumentation. `docs/ANATOMY_REBUILD.md` innehåller källor och reproduktionssteg. Verifieringsstatus finns sist i QA_CHECKLIST.md. Inga ändringar i ordinarie Body, Hevy eller produktionsmiljön. Nästa moment finns sist i DEVELOPMENT_PLAN.md.

### Reviderad 2.1 · Sidolyft

Utgångspunkt `6f0972f`. I `public/anatomy-lab/` finns nu rörelsen Lateral raise i motion.js, viewer.js och index.html. Direktlänk `/anatomy-lab/#raise`. Skulderblad, trapezius och deltoideus har sammanlagt nio valbara fält under lyftet. Nät och grundgeometri är oförändrade. Se testerna anatomy-motion och anatomy-atlas, tools/motion-audit/lab.mjs och tools/anatomy-next/raise_review.py. Källor, rörelsemodell och reproduktion står i docs/ANATOMY_REBUILD.md. Nästa moment på EXTRA HIGH beskrivs sist i DEVELOPMENT_PLAN.md. Inga ändringar i produktion eller användardata.

### Reviderad 2.1 · Axelpress

Efter `7cccd16` finns `/anatomy-lab/#press` med kombinerad axel- och armbågsrörelse, handgrepp och valfria hantlar. Ändringar i Anatomy Lab, verktygen för modellbygge, fristående HTML, kollisionskontroll och rörelsetester. Se docs/ANATOMY_REBUILD.md för källor och reproduktion samt QA_CHECKLIST.md för provgränser. Ordinarie app och Hevy är oförändrade.

### Reviderad 2.1 · Hantelcurl och hammercurl

Efter `6c77388` finns `/anatomy-lab/#curl` och `/anatomy-lab/#hammer`. Samma fas och muskelval vid greppbyte, valfria hantlar och ny kontroll av frigång. Reproduktion i docs/ANATOMY_REBUILD.md. Nästa moment finns sist i DEVELOPMENT_PLAN.md. Ordinarie Body och Exercises är oförändrade.

### Reviderad 2.1 · Exercises och Anatomy Lab

Utgångspunkt `527e455`. Två curlvarianter kan öppnas via `/app?anatomy=lab#exercises`. Se docs/ANATOMY_REBUILD.md för testväg, mallar och begränsningar. Provets appkod finns i app-shell.js, exercise-names.js och interface.css. Labbet anpassar sidhuvudet i liggande läge. Nästa steg sist i DEVELOPMENT_PLAN.md. Ordinarie app och produktion har inte fått denna funktion aktiverad.

### Reviderad 2.1 · Övningsspelare

Efter `9fb0e8b` används `/app?anatomy=preview#exercises` för provet. De två curlvarianterna öppnar nu en egen spelare med Studio i exercise.html och exercise.js. Gemensam geometri och rendering i viewer.js. Vanlig appstart och Body är oförändrade. Se docs/ANATOMY_REBUILD.md för teststeg. Nästa moment finns sist i DEVELOPMENT_PLAN.md.
