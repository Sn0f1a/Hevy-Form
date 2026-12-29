# Tekniska beslut

## Fas 0

- Bevara den tidigare prompten byte för byte under docs/MASTER_PROMPT_4.3.23.md. Den nya uppdragsbeskrivningen är MASTER_PROMPT.md. Skälet är att återstart ska avse rätt uppdrag utan att förlora tidigare instruktioner.
- Behåll 8be2026 som referens och arbeta lokalt i feature/production-readiness. Inga externa inställningar, databaser eller användarkonton ändrades.
- Föreslå /app som säker standard vid okänd vy och tillåt bara namngivna interna destinationer. En retry är ett nytt försök och får aldrig ersätta state-kontrollen. Skilj den verifierade returbuggen från det okända första felet.
- Prioritera korrekt visualisering och demonstrerbar lokal maskininlärning. Inget kategorival, ingen betald AI och ingen tävlingsanmälan har gjorts. Motiveringar och källor finns i docs/PHASE_0.md.

## Fas 1 · Retur

Samma lista över interna vyer styr inloggning och återgång. Efter fel bevaras endast vy från en verifierad försöksspecifik cookie. Saknas matchning blir återgången /app utan sökparametrar. Den gamla generella state-cookien tillhör tidigare versioner och accepteras inte längre. Aktuella sjudagarssessioner påverkas inte. Fasta felkategorier ersätter interna felmeddelanden. Publik returadress kontrollerad mot Vercels faktiska omdirigering. Produktionsuppgifter används bara på sin värd.

## Fas 1b · Session och version

Enligt Hevys utvecklardokumentation kan en refresh-token bara användas en gång. Behåll därför låset om utfallet är okänt. Läs om anslutningen efter fel och använd en redan sparad förnyelse om sådan finns. Efter 45 sekunder med gammalt lås krävs ny anslutning. Tidsgränsen är vald för att överstiga normal tokenväxling och databasskrivning. Ett tillfälligt synkfel ska inte logga ut användaren. Utgångstid från serversessionen används vid återgång till fliken, utan att exponera cookien.

4.3.24 använder /app som ingång. Tillfälliga omdirigeringar låter oss återställa länkar utan långa webbläsarcacher. Fem senaste passen bevaras under /app/history via Profile och alla historiska sidor behålls i Git. Inga ändringar av Hevys registrerade adress, behörigheter eller databasstruktur.

## Fas 1c · Öppen Body-vy

När en frånkopplad flik åter blir synlig och servern bekräftar en ny session får den öppna Body-vyn en egen signal för synk. Användaren behåller vald vy och 3D-kamera. Testservern på loopback läser cachepolicy och aktiva sidor ur vercel.json. Samma HTTPS-kedja kan då upprepas utan användarkonto, hemligheter eller databasändringar.

WebKit rapporterade sporadiskt att bakgrundshämtningen av modellens yta misslyckades mellan en OAuth-retur och en omedelbar omladdning, även med cachepolicy. Därför får enbart spekulativ laddning en startmarginal på 350 ms och avbryts före start vid pagehide. Tiden är en teknisk avvägning. Direkt öppning av Body, kontakt med en övning och muspekare över en post begär fortfarande modellen omedelbart.
