# Teknisk audit av H/FORM

## Release och drift

- GitHub `Sn0f1a/Hevy-Form`, `main` och Vercels produktionsalias pekade på commit `f752a436222bd1b1b9d94d0b9df70ff0ced81b02`. Vercel rapporterade READY. Enda ändringen i den committen är serverrutten för Logout. [GitHub](https://github.com/Sn0f1a/Hevy-Form/commit/f752a436222bd1b1b9d94d0b9df70ff0ced81b02)
- V4.3.21 lades till i `5b2cb7c` och är den senaste versionssvit som återfanns i den publicerade Git-historiken. Coach, Motion och Feedback för V4.3.21 gav HTTP 200. V4.3.22 återfanns varken i Git-historiken eller på den angivna adressen, som gav HTTP 404. Återställ originalfilerna om det finns en separat leverans som ska jämföras med Git. [V4.3.21](https://hevy-form.vercel.app/coach-v4321.html)
- Startsidan är ett äldre gränssnitt för de senaste fem passen. Den lyckade OAuth-callbacken i produktionscommitten styr till V4.2. Direktlänken till V4.3.21 har däremot femfliksnavigeringen. Detta ger olika upplevelser beroende på hur användaren kommer in. [Startsidan](https://hevy-form.vercel.app/) · [Callback](https://github.com/Sn0f1a/Hevy-Form/blob/f752a43/api/auth/hevy/callback.js)
- Vercel använder statiska filer och Node-funktioner, utan valt frontendramverk i projektinställningarna. Projektets Node-inställning var 26.x. De sex konfigurerade miljövariablerna är `HEVY_CLIENT_ID`, `HEVY_CLIENT_SECRET`, `HEVY_REDIRECT_URI`, `HEVY_TOKEN_ENCRYPTION_KEY`, `SUPABASE_URL` och `SUPABASE_SECRET_KEY`. Samtliga var knutna till Production. Autentiserad preview behöver egen testkonfiguration.

## Arkitektur och funktion

| Område | Implementation vid auditens basrevision | Verifiering |
| --- | --- | --- |
| App och navigation | React/ReactDOM är inbakat i versions-HTML. Hashbaserade flikar. Startsidan har eget skript. Coach, feedback och rörelsesida har hårdkodade versionslänkar. | Produktion i Chromium med desktop och 390 × 844. |
| Form Coach | MediaPipe Pose Landmarker kör lokalt med SDK/WASM från jsDelivr och modeller från Google Storage. Lokala kameraflöden, videofil, webbens talsyntes, tidslinje och rapport. Squat använder kalibrering, ledvinklar, rörelsefaser, synlighet, varaktighet och jämförelser mellan repetitioner. Flera andra profiler delar tröskelregler; deadlift saknas som egen coachprofil. | Squat-simulering gav 10 registrerade repetitioner. Timeline och Advanced kunde öppnas. Verklig kamera, videofil, talsyntes och återspelning på fysisk mobil kräver egna tester. |
| Body | Three.js, skinnad kroppsyta, procedurgeometri, atlas och specialanpassad artikulering. 58 anatomiposter, varav 44 synliga enligt modellens metadata. Teres major och minor är egna poster under Upper back. | WebGL-renderingen öppnades på desktop och smal viewport. Den statiska frontvyn inspekterades, liksom squat-detaljen. En full cykelmatris för samtliga animationer återstår. |
| Activity | `/api/body-activity` hämtar mallar och historik med Hevy OAuth. Klienten grupperar och viktar 1/0,5, deduplicerar sekundärgrupper, visar perioder, färglegend, volymvarning och breakdown. Uppvärmning filtreras bort. Dropset, failure, ensidig träning och andra specialfall har ingen separat viktning. | Mock med sju set gav fyra viktade bröstset och fem tricepsset, inklusive en dubblerad sekundärmappning. |
| Recovery | Sökfönster på 90 dagar, där bidraget från varje viktat set halveras per dygn. Data täcker registrerade pass och ger en grov belastningsindikator. Basrevisionen saknar separat failure- eller RPE/RIR-signal. | Recovery-vyn och historiktexten öppnades med simulerad historik. |
| Exercises | Lokal katalog, sökning, filter, favoriter och Hevy-mallar via separat paginerad API-rutt. Body använder senaste registrerade träning som standardsortering. Modellen listar 73 namngivna rörelser i sin områdesmappning, inklusive 8 uttryckliga previews. Antalet är en kodinventering. | Sökning efter bodyweight squat gav en lokal träff. Detaljen öppnade med WebGL och aktiv uppspelning. Den är märkt som en illustrativ förhandsvisning. Hevys aktuella katalogstorlek har inte verifierats med autentiserad integration. |
| Konto och feedback | OAuth, sessionsstatus, träningshistorik, Logout och feedback finns i Node-funktioner. Hjälpare använder Supabase REST, krypterad tokenlagring och hashade sessioner. | Anonyma GET-anrop till sessions-, tränings-, övnings- och Activity-API gav 401. Syntaxkontroll av `api/` och `lib/` passerade. Lyckad autentiserad retur, tokenförnyelse, Logout och feedback behöver testas med testkonto. |

`api/muscles.js` och `lib/muscle-analysis.js` är en äldre analysväg. Nuvarande Body räknar Activity/Recovery i klienten. Repo saknade paketmanifest, låsfil, automatiserad testsvit, incheckade SQL-migrationer och Vercel-konfiguration vid basrevisionen. `public/START.txt` beskriver V4.3.8. De statiska versionsfilerna uppgick till cirka 244 MiB på disk.

## Supabase och säkerhet

Skrivskyddad metadatakontroll identifierade `hevy_connections`, `hevy_sessions` och `hform_feedback`. Alla tre har RLS, utan listade RLS-policyer. Roller `anon` och `authenticated` saknar SELECT på samtliga tre. API:et använder serverbehörighet, vilket gör serverns kontoavgränsning avgörande. Feedback har en unik nyckel per användare och minut. Supabase rapporterade tom migrationshistorik. Databasen testades utan produktionsskrivningar eller läsning av tränings- och feedbackinnehåll.

Koden visar slumpat OAuth-state, host-bundna sessionscookies med HttpOnly, Secure och SameSite=Lax, serverbaserade behörighetskontroller, AES-256-GCM via Node, utgångstid för session och kontroll av feedbackens origin. OAuth-domäner och redirect, aktuella partnerbehörigheter, skydd mot upprepade dataläsningar, full databehörighetsmatris och tvåkontotest återstår. Callbackens tokenutbyte saknar explicit fetch-timeout. Refresh-låset har varken lease eller automatisk upprensning vid fel. En timeout eller misslyckad uppdatering kan därför blockera automatisk förnyelse tills kontot återansluts. Feedback lagrar versionssträngen `4.2.2` oavsett vilken feedbacksida som anropade endpointen.

## Prestanda

En publik mätning i Cloud med komprimerade svar gav cirka 11,73 MB över nätet för `model4321.js`, från exakt 22 394 056 byte okomprimerat. Chromium hämtade den före 3D-interaktion, även på Coach-fliken, där ingen canvas behövdes. Även Three.js laddas tidigt. Modellen innehåller atlas, meshdata och omslag. Atlasens 3072² pixlar kopieras via canvas till flera buffertar. Ny WebGL-renderare byggs per viewer i basrevisionen och animationen krokar in i `requestAnimationFrame`. Detta pekar ut nät, parsning och grafikallokering som första optimeringsområden. Mätningarna är indikativa från Cloud, med Chromium och mjukvaru-WebGL, utan verifierad FPS-, heap- eller frame-time-budget på fysiska enheter. Activity och Exercises paginerar mallar separat. Activity börjar läsa minst 90 dagar även när användaren valt sju dagar.

## Prioritering

| Prioritet | Åtgärd | Verifiering |
| --- | --- | --- |
| P0 | Skapa stabila appvägar, synka OAuth-retur, version och interna länkar. Spara bascommit och historiska rutter som återställningspunkter. | Preview med alla flikar, djup­länkar, redirect och ett testkonto på korrekt domän. |
| P0 | Återskapa och versionera produktionsschemat utan data, med policyer, tabellrättigheter och index. Säkra tokenförnyelse med en tidsbegränsad reservation och verifiera samtidighet, avbrutna flöden och rotation. | Testmiljö, metadatajämförelse, två konton, timeout-/retry-fall och bekräftad Logout. |
| P1 | Ladda 3D vid behov. Bryt ut källkod, atlas, mesh och omslag ur de stora skripten. Dela mallhämtning och hämta historik efter aktuellt behov. | Kallstart och varm cache, byte till Body, minnesprofil och frame-time på fysisk iOS och Android. |
| P1 | Kör kameramatris och visuell 3D-granskning. Prioritera squat, push-up, pull-up, plankor, pike push-up, front raise och utrustningskontakt. | Porträtt/landskap, linsbyte, bakgrundning, videoimport och visuella rörelsecykler från flera vinklar. Utvärdera en riggad alternativmodell först om kvalitet eller prestanda förblir otillräcklig. |
| P1 | Bygg verifierbara provdata för settyper, template-luckor, tidsgränser, dubbletter och historik. Kontrollera mot ett riktigt testkonto. | Dokumenterade viktningar och osäkerhet. Fastställ vilka fält och behörigheter partnerflödet faktiskt ger. |
| P2 | Samla versionsinformation, vetenskapliga källor och licenser i repo. Knyt feedback till aktuell release. | Spårbar version i rapporter och feedback. Tydliga källor för träningskriterier och heuristik. |

När V4.3 klarar dessa kontroller, bygg V4.4 som en lokal sekvens av övningar med återanvänd coachanalys och en samlad rapport. Lägg till importerade Hevy-rutiner först efter verifierad endpoint, behörighet och representativa testdata. Tävlingsvillkor, distributionskrav, API-gränser och AI-regler är fortfarande en releasekontroll. [Hevy Developer Docs](https://developers.hevy.com/docs)
