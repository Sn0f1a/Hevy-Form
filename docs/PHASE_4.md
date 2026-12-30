# Recovery · 4.3.27

## Referens och vägledning

Sju rullande dygn jämförs med medianen i de fyra föregående sjudagarsperioderna för samma muskelgrupp. Minst tre perioder med loggad, mappad aktivitet krävs. Vi utelämnar tomma veckor eftersom appen inte kan skilja vila från utebliven loggning. Detta kan höja jämförelsetalet. Direkta set räknas en gång, stödjande en halv. Markeringen för hög volym börjar vid 1,5 gånger referensen. Detta är en gräns för gränssnittet och har ingen validerad klinisk innebörd. Activity behåller användarens eget justerbara veckomål. Recovery behåller den gröna, tidsberoende glöden. Text och symboler visar jämförelsen separat.

## Kontrollerat underlag

Publikationsuppgifter och abstrakt kontrollerade via Europe PMC, samt NHS rådgivning den 29 december 2026.

- [Morán-Navarro m.fl., 2017](https://doi.org/10.1007/s00421-017-3725-7) undersökte tio styrketränade män i knäböj och bänkpress. Långsammare återhämtning efter failure i dessa försök ger stöd för försiktighet. Det ger ingen universell vilotid och validerar inte de numeriska glödvikterna.
- [Grgic m.fl., 2022](https://doi.org/10.1016/j.jshs.2021.01.007) jämförde styrka och hypertrofi vid träning till och utan failure. Failure är inget krav för progression.
- [Schoenfeld m.fl., 2017](https://doi.org/10.1080/02640414.2016.1210197) beskriver veckovolym i relation till muskeltillväxt. Det finns ingen härledd gräns för skada eller överträning i dessa resultat.
- [NHS om stukningar och sträckningar](https://www.nhs.uk/conditions/sprains-and-strains/) är underlag för när man efter en skada bör söka bedömning skyndsamt. Vägledningen ställer ingen diagnos.

## Prestationsförändringar och anteckningar

En jämförelse gäller de två sista genomförda arbetsseten i sista avslutade övningen. Föregående set ska ha minst sex reps och nästa högst 35 procent av dem. Vikten ska ligga inom fem procent eller saknas i båda seten. Uppvärmning, dropset, tid och distans behandlas separat. Text om bland annat rest-pause och planerade ändringar kan stoppa frågan. Vid känd vikt visas även närmaste tidigare avslutande set för samma övnings-ID med exakt samma loggade vikt om passet har ett entydigt block. Sista setets failure och RPE visas när de finns. Faktisk vila, RIR och skäl till att setet tog slut kan saknas. Ingen av dessa gränser är en klinisk regel.

En minskning ger en fråga i högst 72 timmar. En person kan ange om exempelvis trötthet, avbrott, smärta eller en avsiktlig ändring låg bakom. Enbart färre reps registrerar aldrig en skada.

En begränsad regeluppsättning i serverfunktionen känner igen uttryck på svenska och engelska samt utvalda fraser på spanska, franska, tyska, italienska och portugisiska. Exempel i tests/recovery.test.mjs täcker några varianter, negationer och historik. Detta är inte heltäckande språkstöd. Blandade språk, flera besvär i samma text, syftning, ironi och felstavningar kan ge missade eller felaktiga träffar. En led som armbågen märks inte ut som övningens huvudmuskel. Vid osäkerhet visas text i stället för en godtycklig markering. Granska, korrigera, markera som övergånget eller avvisa. Äldre regler för lättare pass och återgång ligger kvar. Dold markering eller passerad tidsgräns säger inget om läkning.

## Integritet och avgränsningar

Standardhistoriken innehåller en tolkning, aldrig själva anteckningen. Först vid aktivt val läser samma befintliga API om den inloggade användarens Hevy-sida och kontrollerar pass-ID, position och övnings-ID innan en matchad text kan visas. Svaret är privat med no-store och visas med textContent. Om passet flyttats mellan sidor kan en ny synkning behövas. Långa anteckningar begränsas till de första 4 000 tecknen. Inga externa AI-anrop eller nya databasfält.

Egna svar och korrigeringar stannar i flikens minne och rensas vid omladdning, sessionsbyte eller utloggning. En fråga kan därför återkomma efter omladdning. Det tidigare valet Dismiss sparar enbart identifierare och tidsgräns lokalt för att dölja en händelse. Hevy är källan. Inga ändringar görs i Hevy. De tre senaste relevanta passen visas i gruppkortet med övningar och länkar. Endast matchade aktiva anteckningar kan öppnas direkt i Workout notes. Ingen bestående journal eller synkning av hälsosvar mellan enheter har införts.
