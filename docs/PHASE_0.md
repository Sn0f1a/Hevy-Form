# H/FORM · Inledande granskning 29 december 2026

**Högsta prioritet är inloggning och versionsval.** Den tydligaste styrkan är att användaren kan se sitt eget träningspass på en anatomisk modell och gå vidare till lokal teknikfeedback. Ett versionsbyte efter login bryter den kedjan innan juryn kan prova den.

## Versionskontroll och beroenden

Vid start var arbetsytan ren. Lokal main, GitHub main och Vercels senaste produktionsbygge READY pekade på 8be202686557487a9604a239972d6931b7de31fb. [Produktionsappen](https://hevy-form.vercel.app/app) svarade HTTP 200 med 4.3.23. Filnamnet anger inte produktversion. vercel.json skriver om /app, /app/motion och /app/feedback till respektive coach-, motion- och feedback-v4322.html. MOTION kör 4.2.2. Rotens index.html är en separat ingång. Gamla HTML-filer ligger fortfarande offentligt åtkomliga.

- Frontend består av statiska filer med paketerad React, app-shell.js, interface.js och CSS. Bibliotekets synliga namn skiljs från Hevy-ID. Body använder Three.js, binär kropp, atlas och procedurstyrda leder. Modell- och tillbehörsfiler är ömsesidigt beroende. Ingen aktiv registrering av service worker hittades i appstarten. Manifest finns redan. Cache med immutable gäller /assets.
- Vercel kör Node-funktionerna i api. lib hanterar Supabase REST, krypterad OAuth-lagring, sessionshashar, förnyelse, passdata, vikter och återhämtningsregler. Ny användarcache måste isoleras per konto och rensas vid logout. Webbklienten tolkar även HTTP 503 från övningsbiblioteket som inloggningsbehov, vilket kan dölja tillfälliga driftfel.
- [Tidigare granskning](TECHNICAL_AUDIT.md), [produktbeslut](PROJECT_CONTEXT.md), [releasekontroller](V4.3.23.md) och [färdplan](../ROADMAP.md) är historiskt underlag. Tidigare test av 87 rörelselägen täcker inte varje vinkel, kontaktyta eller handmodell. Upprepa riktade tester för de nya geometrifelen. Tidigare lokal öppning av 3D-ytan tog omkring tre sekunder under belastning. Ingen ny prestandavinst i denna fas.

## Två separata inloggningsproblem

Kodspårning och lokal reproduktion med de riktiga handlerfunktionerna i api/auth/hevy och simulerade token- och databasresponser gav följande resultat.

| Försök | Utfall |
| --- | --- |
| Recovery med giltigt state men utan motsvarande cookie | HTTP 400. Inga anrop till Hevy eller Supabase. |
| Följ den genererade länkens Try again med ny giltig cookie | Länken saknar view. HTTP 303 till /coach-v42.html. |
| Recovery med matchande cookie från början | HTTP 303 till /app?bodyView=Recovery#body. |

**Returfelet är bekräftat.** retryPage tappar view och APP_PATH pekar på V4.2. Samma gamla sökväg används i returlänken. tests/hevy-login.test.mjs förväntar sig också V4.2 vid tom eller okänd vy. Även en lyckad testsvit kan därmed bevara felet.

**Första felet är öppet.** Ingen identifierbar callback i aggregerade produktionsvarningar och fel under de senaste 55 minuterna vid kontrollen. Den korta perioden och avsaknad av loggning för flera tidiga fel innebär att användarens försök inte kan härledas. Webbläsarbyte, avbrutet samtycke, ett utgånget försök, nekad tokenväxling och databasfel behöver särskiljas. Registrera endast felkategori och steg. Spara inga cookie-, kod-, state-, konto- eller tokenvärden.

Login sätter en försöksspecifik __Host-cookie med Secure, HttpOnly, SameSite=Lax och tio minuters giltighet. Preview går via den registrerade värden. Callback kontrollerar state, växlar auktoriseringskod på servern, sparar anslutning och därefter en sjudagarssession. PKCE syns inte i klientflödet. Kontrollera stöd hos Hevy innan protokollet ändras. Tokenanrop har timeout på tolv sekunder. Granska separat om databasväntan behöver en tidsgräns och om ett förnyelselås blir kvar efter fel i lib/hevy-api.js. Behåll valideringen även vid webbläsarbyte.

## AI-granskning

I public/motion-v4322.html laddar init MediaPipe Tasks Vision 0.10.22-rc.20250304 med WASM från jsDelivr och förtränade Pose Landmarker Lite, Full eller Heavy i float16 från Google Storage. Automatiken väljer efter enhetskapacitet och kan sänka kvaliteten. detectForVideo kör lokalt i webbläsaren för en person. [Googles modellbeskrivning](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker) beskriver kroppsdetektion och uppskattning av 33 landmärken med maskininlärning. [Webb-SDK](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker/web_js) beskriver den synkrona inferensen. Testa fördröjning på huvudtråden och nätfel vid första modellhämtningen. Extern modellhämtning innebär nätberoende även med lokal analys.

Landmärkena är ML-resultat. feed och motion41 använder därefter regler för bland annat vinklar, synlighet, faser och tid. Repetitionslogik, 3D-demonstration, viktpackning, heuristik för failure-set och notisanalys är traditionella algoritmer. Ingen belagd generativ coach eller modellträning på Hevy-data. En möjlig tävlingsdemo är att välja en loggad övning, utföra en repetition och se vilket rörelseavsnitt som gav feedback och när sikten var otillräcklig. Kontrollera mot manuellt märkta filmer innan träffsäkerhet påstås.

## Hevy Labs

Kontrollerat mot [officiella regler](https://www.hevyapp.com/labs/rules/) och [tävlingssidan](https://www.hevyapp.com/labs/). Reglerna anger öppning 16 december 2026 och deadline **17 januari 2027 kl. 08.59 svensk tid**. Tävlingssidan anger 20 januari för vinnarna. Följ explicit datuminformation i reglerna framför relativ nedräkning. Endast en huvudkategori per projekt. Senare förbättringar räknas inte i jurybedömningen.

| Huvudkategori | Juryn bedömer |
| --- | --- |
| Best Data Visualization | Begriplig ny insikt, datakorrekthet och genomtänkt design. |
| Best Utility | Snabb start, pålitlighet och sparad tid. |
| Best Niche Solution | Tydlig målgrupp och förståelse för dess träning. |
| Funniest Idea | Originalitet och glädje i en fungerande produkt. |
| Best Insight | Motiverat nästa beslut och tydliga databegränsningar. |
| Best AI & Agents Project | Praktisk nytta som går längre än chatt, begriplig motivering och användarkontroll. |

Community Choice avgörs av anslutna Hevy-användare. Staff Favorite premierar hantverk, ambition och passform. Båda omfattar automatiskt berättigade färdiga bidrag. Total prispott är 11 000 euro. Design har ingen egen huvudkategori. **Best Data Visualization** är starkast idag. Välj AI-spåret först om kameramodellen ger tydlig, mätbar nytta tillsammans med historiken. Kategorin är inte inlämnad.

Krav omfattar bland annat minst 18 år, giltigt konto och utvecklaråtkomst, OAuth-integration, initialt högst tio testkonton, eventuell integrationsgranskning och officiell anmälan. Juryn ska kunna ansluta egna konton. Bifoga fungerande länk, testinstruktioner och efterfrågad integritetsinformation. Kontrollera rättigheter till resurser och aktuella villkor igen i fas 9. AI-stödd utveckling tillåts. Hevy-användardata får inte användas för AI-träning.
