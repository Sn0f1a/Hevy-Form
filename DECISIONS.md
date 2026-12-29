# Tekniska beslut

## Fas 0

- Bevara den tidigare prompten byte för byte under docs/MASTER_PROMPT_4.3.23.md. Den nya uppdragsbeskrivningen är MASTER_PROMPT.md. Skälet är att återstart ska avse rätt uppdrag utan att förlora tidigare instruktioner.
- Behåll 8be2026 som referens och arbeta lokalt i feature/production-readiness. Inga externa inställningar, databaser eller användarkonton ändrades.
- Föreslå /app som säker standard vid okänd vy och tillåt bara namngivna interna destinationer. En retry är ett nytt försök och får aldrig ersätta state-kontrollen. Skilj den verifierade returbuggen från det okända första felet.
- Prioritera korrekt visualisering och demonstrerbar lokal maskininlärning. Inget kategorival, ingen betald AI och ingen tävlingsanmälan har gjorts. Motiveringar och källor finns i docs/PHASE_0.md.

## Fas 1 · Retur

Samma lista över interna vyer styr inloggning och återgång. Efter fel bevaras endast vy från en verifierad försöksspecifik cookie. Saknas matchning blir återgången /app utan sökparametrar. Den gamla generella state-cookien tillhör tidigare versioner och accepteras inte längre. Aktuella sjudagarssessioner påverkas inte. Fasta felkategorier ersätter interna felmeddelanden. Publik returadress kontrollerad mot Vercels faktiska omdirigering. Produktionsuppgifter används bara på sin värd.
