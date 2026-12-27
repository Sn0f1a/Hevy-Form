# H/FORM

H/FORM kompletterar Hevys träningslogg med lokal rörelseanalys, interaktiv anatomi, träningsvolym och rekommendationer. Produktens princip är *Simplicity first. Depth on demand.* Slogan är *Movement understood.* Fem flikar i ordning är Home, Coach, Body, Exercises och Profile. Body ligger i mitten av den flytande navigeringen.

Projektet är en mobilanpassad webbapp med PWA som möjlig vidareutveckling. [Den första tekniska auditen](TECHNICAL_AUDIT.md) beskriver vilken version som faktiskt ligger i GitHub och Vercel och vad som behöver stabiliseras.

## Design och funktion

| Område | Produktbeslut |
| --- | --- |
| Visuell identitet | Mörk bas `#101312`, ytor `#1A211D` och `#252D27`, varumärkeslime `#B5F47A`, text `#F4F6F2` och `#9CA69F`. Enhetligt H/FORM-märke och konsekvent typografi med Inter som inriktning. |
| Interaktion | Kortfattad presentation, mjuk navigation, sökbara långa menyer, tydlig tangentbordsfokus och stöd för minskad rörelse. |
| Form Coach | Livekamera och uppladdad video. Lokal pose-estimering. Skilj registrerat försök, rörelseomfång, teknik och analysens säkerhet. Overview är standard, följt av Timeline och Advanced. Röstfeedback ska vara gles och prioriterad. Kameraalternativ följer faktiska enhetsmöjligheter. |
| Body | Bevara rotering, zoom och val ned till synlig anatomisk del. Centrera bilaterala grupper, tona ned omgivningen vid fokus och låt glöden följa muskelkonturen. Djupa strukturer behöver egen märkning. Primär och sekundär muskelmarkering använder `#D94B45` respektive `#E9AD68`. |
| Activity | Sju dagar som utgångsläge. Uppskatta volym med ett direkt set och ett halvt indirekt set. Förklara täckning och referenser. Rött visar volym över en referens. |
| Recovery | Grön visualisering av tidigare belastning och tid sedan passet. Behandla den som uppskattning och beskriv indata och osäkerhet. |
| Exercises | Visa Hevys bibliotek med sökning och statiska omslag. Skilj katalogpost, faktisk animation, coachstöd och anatomidata. Starta animationen automatiskt i detaljvyn. Sortera Body-övningar efter senast tränad som standard. |
| Animation | Bevara kroppsproportioner och sammanhängande leder. Utrustning ska ha tydliga grepp och korrekt kontakt med händer och underlag. Använd visuella cykeltester inför ändringar. |

## Drift och utveckling

GitHub lagrar källkod. Vercel serverar statiska sidor och Node-funktioner. Supabase hanterar kopplingar, sessioner och feedback. Hevy är källan för träningshistorik och övningsmallar. Verifiera aktuell dokumentation och eventuella tävlingsvillkor innan nya API-funktioner tas i bruk. Aktiv träningssynk kräver uttryckligt API-stöd. Framtida export till Hevy ska granskas och godkännas av användaren.

Prioritera forskning med tydlig relevans för respektive observation. För varje teknikkriterium eller rekommendation ska dokumentationen skilja forskningsstöd från produktens heuristik. RGB-video estimerar synlig rörelse, med begränsad insyn i djup, belastning och ryggkotornas individuella position. Activity och Recovery beskriver registrerad träning och får inte tolkas som medicinska bedömningar.

## Färdplan

- **V4.3** Säkerställ releasebas, kamera, rörelseanalys, 3D, träningsdata, mobilprestanda och säkerhet.
- **V4.4** Lägg till guidade analyspass med flera övningar och en samlad tekniksammanfattning. Börja med lokala passmallar. Koppla in Hevy-rutiner när behörighet och tillgängliga endpoints är verifierade.
- **V4.5** Kombinera historik, teknik och mål till begripliga rekommendationer. Återkommande mönster ska ha flera observationer och alternativa förklaringar.
- **V4.6 och V5.0** Beta med riktiga enheter och varierade kameraförhållanden, sedan tävlingsutgåva med onboarding, integritetskontroll, källor och verifierade licenser och regler.
