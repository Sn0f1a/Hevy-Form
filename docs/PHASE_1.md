# Inloggning och versionsval · 4.3.24 · 29 december 2026

**Varför V4.2 dök upp.** På 8be2026 tappade länken Try again vyvalet och serverns standardretur var /coach-v42.html. Även länken för att gå tillbaka pekade dit. [Reproduktionen](PHASE_0.md) och tre misslyckade regressionstester på baslinjen visade problemet. 7df19dd införde en gemensam lista med tillåtna vyer. 9d0620f ändrade de publika ingångarna och hur appen hanterar synkfel.

**Varför det första försöket misslyckades.** Det saknas en identifierbar händelse i det tillgängliga loggfönstret. Ett byte till en webbläsare med en annan uppsättning cookies ger samma symtom i testet. Även utgånget försök, nekad åtkomst och serverfel ger en felsida. Inget av dessa är belagt som orsaken på den aktuella telefonen.

## Förbindelsen steg för steg

1. Appen öppnar /api/auth/hevy/login. På Vercel skickas begäran från en alias- eller previewadress till https://hevy-form.vercel.app innan en cookie sätts. En förhandsvisning kan därför kontrollera överlämningen. Själva inloggningen sker i produktion.
2. Varje försök får ett separat slumpvärde och en värdspecifik cookie i tio minuter. Högst åtta pågående kakor behålls vid normal sekventiell användning. Secure, HttpOnly och SameSite=Lax tillåter en vanlig retur via GET från Hevy. Inga inloggningsuppgifter krävs i lokal lagring.
3. /api/auth/hevy/callback kräver matchning för det specifika försöket. Vid fel startar Try again ett nytt försök. Bara verifierad vy får följa med. Okänd vy ger /app. Recovery ger /app?bodyView=Recovery#body. Inga användarstyrda externa mål.
4. Servern växlar koden, krypterar tokenvärden, lagrar anslutningen och skapar en sjudagarssession med hash i databasen. Inga ändringar av tabeller, behörigheter eller externa OAuth-inställningar. [Hevys dokumentation](https://developers.hevy.com/docs) beskriver kodväxling och engångsanvändning av refresh-token. PKCE-stöd kunde inte bekräftas i underlaget och protokollet har därför behållits.
5. Bibliotek, personlig vikt och Body använder tidsbegränsade läsningar. Klienten väntar högst 30 sekunder per läsning inklusive ett möjligt nytt försök vid 409. Serverns gränser är 8 sekunder per databasanrop och 12 för tokenväxling. Ett avbrott kan kräva ny anslutning för att undvika återanvändning av en redan förbrukad token. Tillfälliga synkfel erbjuder ny synk. Dessa gränser är skydd mot lång väntan. Ingen mätbar förbättring av normal inloggningstid har fastställts.
6. Sessionen kontrolleras när användaren återvänder till fliken. En utloggning skickar en tidsstämpel till övriga flikar. Body kan synkronisera sin öppna vy efter inloggning i en annan flik. Äldre länkar leder till aktuella vyer. De fem senaste passen finns under Profile → Recent workouts. Appens manifest startar på /app. Ingen aktiv service worker hittades.

## Om felet upprepas

Notera tid med tidszon, webbläsare, om en annan app öppnades och endast texten efter **Connection reference**. Dela aldrig hela returadressen, webbläsarkakor eller nätverksexport. Kontrollera motsvarande felkategori i Vercels funktionslogg.

| Referens | Kontroll |
| --- | --- |
| browser | Försöket saknar en matchande cookie. Kontrollera webbläsarbyte och tid sedan start. |
| return-link eller authorization | Kontrollera att returen innehöll nödvändiga fält utan att skriva ut innehållet. |
| cancelled | Hevy gav inte åtkomst. Gör ett nytt försök om användaren vill fortsätta. |
| exchange, provider eller response | Granska status för kodväxling och Hevys svar. Återanvänd aldrig koden. |
| configuration eller setup | Kontrollera aktiva miljövariabler och produktionsvärd på servern. |
| connection eller session | Granska tillgänglighet och skrivbehörighet för rätt databastabell. |
| Ändelsen -timeout | Servern fick inte ett svar i tid i det angivna steget. |

## Så upprepas kontrollerna

Kör från projektroten med Node, OpenSSL, Python Playwright, Chromium och WebKit. HTTPS-testet använder en tillfällig lokal nyckel, två värdnamn på loopback, riktiga appfunktioner och simulerade externa svar. Ingen anslutning till personliga konton behövs.

```sh
node --test tests/*.test.mjs
python3 tools/auth-smoke.py /tmp/hform-auth
python3 tools/ui-smoke.py
python3 tools/lift-smoke.py
```

[QA-matrisen](../QA_CHECKLIST.md) skiljer webbläsartester från enhetstester. På fysisk enhet återstår bland annat en ny inloggning från Recovery i såväl vanlig som privat flik, appväxling via Hevy, återgång till samma vy, passdata, omstart och utloggning. Testa även med avbruten nätanslutning och verifiera att endast väntade uppgifter syns efter kontobyte. Återställningspunkt för hela releasen är Git 8be2026, inklusive tidigare routing.
