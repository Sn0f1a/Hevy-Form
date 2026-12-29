# Återstart · H/FORM

Läs MASTER_PROMPT.md och detta dokument först. Kontrollera git status -sb och git log -5 --oneline. Läs DEVELOPMENT_PLAN.md, DECISIONS.md, QA_CHECKLIST.md och docs/PHASE_0.md. Aktuell utvecklingsgren är feature/production-readiness.

## Fas 0 · Klar

Inventering, AI-granskning, Hevy Labs-regler och utvecklingsplan är dokumenterade. Föregående prompt sparad oförändrad. Ändrade filer är de fem nya styrdokumenten, AGENTS.md, ROADMAP.md, docs/MASTER_PROMPT_4.3.23.md och docs/PHASE_0.md. Version 8be2026 verifierad mot GitHub och Vercel. 51 tester godkända på baslinjen. Se QA för begränsningar. Ingen produktionskod eller driftsättning ändrad.

## Exakt nästa moment · Fas 1, HIGH

Skriv först regressionstest i tests/hevy-login.test.mjs som följer faktiska retry-länken i callbackens HTML efter ett simulerat fel och kontrollerar aktuell /app-retur. Ersätt förväntningar på V4.2 vid saknad och otillåten vy. Täck separat giltig återgång till Recovery, saknad cookie, nekat samtycke och flera flikar. Ändra sedan callback och validera alla gamla ingångar. Undersök första felet med säkra stegkoder, webbläsartester och förnyelselås. Dokumentera bevis innan grundorsaken fastställs. Fas 1 är öppen. Vänta enligt avsnitt 0.2 inför den säkerhetskritiska ändringen.

## Fas 1a · Retur och nya försök

api/auth/hevy/login.js, callback.js och lib/hevy-routes.js använder nu gemensamma returvägar. tests/hevy-login.test.mjs gav först tre fel mot baslinjen och därefter 6 av 6 godkända. Verkligt första mobilfel kvarstår att verifiera. Nästa moment på HIGH är att begränsa väntan vid synk och hantera misslyckad tokenförnyelse innan gamla länkar och hela webbläsarflödet provas.

## Fas 1b · Session och version

Ändrat lib/hevy-api.js, lib/hevy-auth.js, api/auth/session.js, api/exercises.js, api/logout.js, api/workouts.js, api/feedback.js, vercel.json, public/app-shell.js, public/model4322.js, public/index.html och de tre aktiva HTML-sidorna. Infört tidsgränser, låshantering och stabila ingångar. tests/hevy-login.test.mjs omfattar nu nio testfall. Hela sviten passerade lokalt. Nästa moment på HIGH är webbläsartester i Chromium och WebKit samt att kontrollera omskrivning och omdirigering i Vercel Preview.
