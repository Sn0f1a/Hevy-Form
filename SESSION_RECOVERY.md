# Återuppta H/FORM 4.3.23

Läs MASTER_PROMPT.md, DEVELOPMENT_PROGRESS.md och hela denna fil. Kör `git status -sb`, `git log -8 --oneline` och kontrollera diffar innan du fortsätter. Senaste avsnittet styr nästa steg. Bevara lokala ändringar och spara avgränsade commits. Inga nycklar eller pass i dokumentation.

## Baslinje

- GitHub main och Vercel production READY kontrollerade mot 9edbc0770bb7607b32ba7661fed3d956b88f6e57. Återställ från denna commit i egen branch. Arkiv H-Form-Motion-9edbc07.zip finns i /workspace. Utvecklingsgren feature/hform-4-3-23.
- /app går till public/coach-v4322.html, /app/motion och /app/feedback till respektive v4322-sidor. Befintliga filnamn och tidigare versioner behålls. Läs AGENTS.md, docs/PROJECT_CONTEXT.md och docs/ANIMATION_AUDIT.md.
- Inventerat 76 profiler i public/model4322.js. THREE, binär kropp, UV-atlas och CPU-artikulering. Utrustning i guide-equipment.js. Katalog, Hevy-anrop, UI och OAuth finns i public/ och api/. Var försiktig med mycket långa rader för inbäddade bilder.
- Kända problem enligt uppdraget är bland annat rörlig kamera, delade armskarvar, muskelfärg på shorts och generisk last. Fysiska enheter och privata konton är ej verifierade här.
- Senast skapat MASTER_PROMPT.md (ordagrann), DEVELOPMENT_PROGRESS.md, SESSION_RECOVERY.md och projektrutin i AGENTS.md. Nästa steg är att mäta rigg och granska bindgeometri, lastdata och kontrollpunkter. Kör node --test tests/*.test.mjs och kontrollera tools/motion-audit före och efter. MOTION 4.3 dokumenteras enbart.

## Delmål 1 · Riggyta och data

- Originalprompten jämförd byte för byte. Efter kvotavbrottet fanns endast b4e92f6. Aktuell utvecklingsgren bibehållen. MOTION 4.3 finns nu i ROADMAP.md och är framtida arbete.
- Modellens bindnät innehåller dubblerade referenser vid handled och armbåge. public/model4322.js återkopplar dessa med gemensam rotationsblandning, tar bort sfärerna och skärmytorna och avgränsar muskelatlasen vid axillen. Shorts är opaka i övningsvyn, Anatomy använder en sammanhängande studieyta. Första WebGL-serier för knäböj, L-sit, curl, planche och pull-up renderades. Utför slutlig kontroll efter poser och utrustning.
- I samma fil finns nu nya profiler, variantval, lastkoppling och statisk kameravolym. CSS i public/interaction.css. tests/rig.mjs exporterar fönstret för kontroll. tools/motion-audit/framing.mjs beräknar volymerna offline. Testslingan i tests/guide.test.mjs skiljer gång från symmetriska repetitioner.
- API och lastberäkning sparade i ac97896 och f96e2bf (api/lift.js, lib/hevy-lift.js, public/loads.js, tests/lift.test.mjs). Vikter och upprepningar måste vara loggade. Kontroll av gränssnitt återstår.
- Nästa steg är tre muskelroller, kontroll av källor och hud, därefter ny generering av kameravolymer och granskning av alla varianter. Källunderlag lokalt i /workspace/scratch/v23/refs. Baslinjemätning i before.log. Inga ändringar i produktion.

## Delmål 2 · Alla profiler, träningsutrustning och gränssnitt

- Sparade 81 profiler (76 befintliga och fem nya), sex extra variantlägen, korrigerade rörelsebanor, tre muskelroller och omräknade fasta kameror i public/model4322.js. Se docs/POSES_4323.md och docs/MUSCLE_ROLES.md. Utrustning och ny panel är integrerade med public/guide-equipment.js, public/loads.js, public/app-shell.js samt api/lift.js. Katalogen behåller ID:n. Logotyp, HTML och PWA-ikoner sparade i 1a45349.
- Ett uppföljande avbrott lämnade opublicerade ändringar på disk. De har lästs in och testats. Neutral grip pull-up kolliderade med tvärbalken i första svepet. Delade fästen har klarat 37 tidpunkter. 44 Node-tester godkända. tools/ui-smoke.py godkänd på simulerad mobil och desktop. En sökkontroll i tools/lift-smoke.py räknade även andra knäböjsvarianter. Den räknar nu den exakta rubriken separat.
- Band mellan handleder bakom ryggen kan inte avlasta en hängande kropp utan yttre förankring. Bara förankrade varianter med stöd under en eller två fötter har införts. Inga ändringar av träningshistoriken eller databasen.
- Nästa steg är att läsa loggarna i /workspace/scratch/v23 (audit60.log, render.log, lift-test2.log). Starta vid behov om avbrutna kontroller med node tools/motion-audit/audit.mjs 60 och python3 tools/motion-audit/render.py /workspace/scratch/v23/sheets --update-covers. Granska bilder och resultat. Gör prestandakontroll, färdigställ checklistan och publicera utvecklingsgrenen till Vercel Preview.

## Delmål 3 · Förhandsversion och testsvit

- 240e4be ligger på origin/feature/hform-4-3-23. Vercel Preview READY och HTTP 200 för /app. Produktionsgrenen lämnades på 9edbc07 under granskningen.
- tools/lift-smoke.py godkänd i båda formaten med syntetiska set. Se docs/EQUIPMENT_4323.md för enheter, data, skuldror, grepp och last. tests/framing-and-roles.test.mjs kontrollerar kategorier och verkliga kameramatriser med utbytt renderare, två cykler i fem vinklar per kombination. 44 tidigare tester plus tre nya kamera- och rolltester godkända.
- I public/model4322.js delas bindytan nu in en gång, så att höft och ben inte dubbeltransformeras under uppspelning. Tidsinterpolering används endast mellan två intilliggande cachade bildrutor vid uppspelning. Manuella lägen är exakta. Val av muskel följer de nya gränserna vid axel och kläder bättre. Vid bakifrånvy skymde väggen kroppen. En separat väggyta i public/guide-equipment.js tonas nu ned när kameran roteras bakom väggen. Omrenderade bilder för Wall Sit och båda handståendena har kontrollerats.
- Nästa steg är att läsa render.log, audit60.log, equivalence.log, correct.log och playback.log under /workspace/scratch/v23. Vid avbrott, slutför den återstående bildgranskningen, ersätt äldre väggbilder med corrections/*.webp och verifiera omslagen. Kör hela Node-sviten och uppdatera status, dokumentation, preview och zip.

## Delmål 4 · Kontroll av personliga vikter och grafik

- Jämfört 16 viktprofiler med Hevys standardkatalog. 15 träffar, ingen säker standardträff för Kettlebell Deadlift. I public/exercise-names.js, public/app-shell.js och public/interface.css finns nu ett tillfälligt och uttryckligt val av exakt matchande egna mallar. lib/hevy-lift.js döljer Last vid tvetydiga ordningsnummer och om sista setet inte stämmer med historiken. Se docs/EQUIPMENT_4323.md.
- Testsiffror före senaste tilläggen var 47 godkända. Efter ändringen gick de utökade sviterna för namn, set, väggar och uppspelning igenom. tools/lift-smoke.py utökad med egen mall. tools/motion-audit/audit.mjs kan testa specifika laster med HF_AUDIT_LOADS=1. Alla 144 kontroller klarade. Utan last pågår det täta svepet. Optimeringen i 8aa74a8 jämfördes med föregående beräkning vid 261 poser. Alla 98 153 748 komponenter i positions- och normalbuffertarna var identiska vid de tidpunkterna.
- Nya granskningsverktyg i tools/motion-audit är benchmark.mjs och gallery.mjs. Se /workspace/scratch/v23 för oldbench.log, newbench.log och kontroll av galleri med checkgallery.py.
- Läs lift-test3.log, newframes.log, finalui.log, render.log och audit60.log vid avbrott. Slutför bildgranskning efter index 66, uppdatera väggbilder från corrections, kör hela testsviten igen och skapa galleri från sheets. Återstår även rapport, uppdaterad preview, versionskontroll och zip.

## Delmål 5 · Slutgranskning av rörelser och bildmaterial

- Samtliga 81 profiler och sex extra utföranden har granskats. 5 367 lägen i audit60.log och 144 med last passerade. Inga fel i 51 Node-tester. tests/motion-kinematics.test.mjs utökades sedan från 81 till 87 kombinationer med 241 mätpunkter vardera och kördes om utan anmärkning. De 870 WebGL-bilderna granskades i omgångar. Poster med skymmande vägg har ersatts. Originalens SHA och återställningsväg i baslinjen ovan.
- tools/lift-smoke.py passerade vid 390 och 1 366 px inklusive byte till egen mall och återgång. När flera WebGL-tester kördes samtidigt löpte ett klick från Body till Exercises över 60 sekunder i skrivbordstestet. public/model4322.js sänker nu tillfälligt upplösning vid långsamma övergångar i Body. I tools/ui-smoke.py finns dessutom tid från klick till DOM-element. Vid omkörning passerade tidigare stopp på båda skärmarna.
- Verktyget tools/motion-audit/gallery.mjs bygger en separat rapport utan nätverksberoenden. Den första versionen av rapporten kontrollerades i Chromium med dokumentinnehållet direkt vid 320, 390 och 1 366 px. Sammanställning i docs/V4.3.23.md och uppdaterad DEVELOPMENT_PROGRESS.md.
- Nästa steg är att kontrollera recheck.log och revised.log, köra om 51 tester efter uppdaterade omslag och bygga slutligt galleri. Verifiera Vercel Preview mot den nya committen före eventuell sammanslagning. Spara sedan återställningsbart Git-arkiv i /workspace.

## Delmål 6 · Frisläppningskontroll 4.3.23

- Webb- och testkod i b27ca3432e0834aa4752918c1ba1a9f46f802a22. release.log visar 51 av 51 tester godkända efter slutliga omslag. Både recheck.log och lift-test3.log passerade alla steg för 390 och 1 366 px. Kontroll av alla 82 omslag, 534 checklistpunkter, originalprompt och SVG lyckades. De 13 berörda rörelserna med höftböjare renderades om och granskades. Slutligt bildgalleri ombyggt och testat i tre bredder. Se docs/V4.3.23.md för mätningar och begränsningar.
- Vercel Preview för b27ca34 är READY. HTTP 200 på /app, /app/motion, /app/feedback, /manifest.webmanifest och /app-shell.js. /api/lift och /api/exercises svarade 401 utan session. Enbart dokumentation ändrad efter dessa tester.
- Vid återupptagning, kontrollera först aktuell main och READY i Vercel mot Git. En normal merge-commit med första förälder 9edbc07 och denna gren som andra förälder markerar utgåvan. Om denna saknas på main är frisläppningen ännu inte utförd. Bekräfta drift på /app samt OAuth-omdirigering och skapa zip med git archive för produktionscommitten. Se /workspace för leveransfiler. Om denna utgåva redan är publicerad är nästa kontroll ett verkligt inloggat pass på fysisk mobil med mätning av bildfrekvens. Använd inga simulerade persondata i produktion.
