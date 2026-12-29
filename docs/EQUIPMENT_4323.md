# Last och utrustning · H/FORM 4.3.23

## Historik

- [Hevys OpenAPI](https://developers.hevy.com/openapi.json) beskriver `exercise_history/{exerciseTemplateId}`, `user/info` och `workouts/{workoutId}`. Det första anropet utelämnar båda datumfiltren. Servern väljer bland tillgängliga rader för exakt samma mall, med positiv vikt och minst en repetition. PR avser högsta loggade last. Vid lika hög vikt visas den senaste träffen. Uppvärmning och failure-set kan ingå. Inget värde beräknas från uppskattat 1RM.
- **Last** visar det sist loggade kvalificerade setet. Vid flera möjliga set i samma pass hämtas passets ordnade block och set. Om ordningen inte kan verifieras är Last avstängt. Om historik saknas visas en märkt exempellast. Ett separat felmeddelande med nytt försök visas när historiken inte kan läsas.
- Frontend får högst två resultat och enheten. Förfrågan använder befintlig inloggning och ett privat svar utan cache. Träningsvärden lagras i dialogens tillstånd. När en annan mall öppnas avbryts det föregående anropet. Appen skriver ingenting till Hevy. Kontroll av konto och behörigheter med en verklig användarsession återstår.
- Servern använder kg som grundenhet. Enheten från Hevy ges företräde. Väljaren fungerar även utan profilläsning. Ett lb motsvarar exakt 0,45359237 kg enligt [NIST, enheter och omvandlingar](https://www.nist.gov/pml/owm/si-units-mass). Visningsvärden kan ha ≈. Lastningen utgår från ursprungsvärdet.
- Vikten för hantlar tolkas som per hantel. Den som brukar logga ett par väljer det i detaljerna. Vid dips och drag med vikt används den externa lasten. Kabelvikt är den loggade inställningen. Trissornas mekaniska utväxling varierar mellan maskiner. Smith kräver att användaren anger den inräknade stångvikten för att lasta plattorna exakt.

## Geometri

- Stång, skivor och hål utgår från [IPF Technical Rules 2026](https://www.powerlifting.sport/fileadmin/ipf/data/rules/technical-rules/english/2026_IPF_Technical_Rulebook__effective_01_March_2026__v3.pdf), kapitel 2. Den fria stången är 220 cm med 29 mm grepp, 50 mm hylsor och skivdiameter upp till 45 cm. Illustrationens tjocklekar, färger, bänk och lås är modellval. Skivstången antas väga 20 kg eller 45 lb tills annan vikt anges.
- `public/loads.js` löser varje sida i fjärdedels enheter. Det vanliga alternativet minimerar antalet skivor och föredrar par av 20 kg eller 45 lb när det passar. En andra sökning minimerar tjocklek om den önskade kombinationen är för bred. Maximal stapel är 39 cm per sida på stång och 9,5 cm på det illustrerade bältet. Tillgängliga skivor på ett verkligt gym är okända. Vid omöjlig fördelning behålls träningsvärdet och bilden märks som exempel.
- Med 20 kg stång ger 100 kg två tjugor per sida, 120 kg två tjugofemmor och 135 kg två tjugofemmor plus 5 och 2,5 kg. Lasten på ett bälte utgör en enda stapel. [Rogue](https://www.roguefitness.com/rogue-dip-belt) visar bältets infästning och [PureGym](https://www.puregym.com/exercises/back/pull-up/assisted-pull-ups/) beskriver ett förankrat gummiband. Se även [rörelsebesluten](POSES_4323.md).
- Tillbehör skapas vid byte av profil, variant eller faktisk last. Skivor med samma märkning delar geometri och material. Ledade kedjor och repetitiva komponenter använder instanser. Kabelvagnen följer ändringen i längd mellan handtag och trissa. Bälte, räls, låda, matta och band har egna fästpunkter.

## Kontroller

`node --test tests/lift.test.mjs tests/guide-equipment.test.mjs tests/exercise-names.test.mjs` går igenom historikurval, enhetsbyte, lastning, namn, utrustningens geometri och resursbyten. `python3 tools/lift-smoke.py` kör det riktiga gränssnittet i Chromium med syntetiska API-svar vid 390 och 1366 pixlars bredd. Den egna medaljen används eftersom en godkänd Hevy-fil för medaljen saknades i projektet.

## Matchning av egna mallar

Vid kontroll mot Hevys sökbara standardbibliotek hittades motsvarande titel och utrustning för 15 av 16 viktprofiler. Marklyft med kettlebell gav ingen säker standardträff. Utbudet kan ändras. Den som har en egen matchande mall kan välja den i **Hevy history source** i 3D-vyn. Valet gäller tills dialogen stängs. Egen och ordinarie historik slås aldrig ihop. Förslagen kräver samma rörelse, utrustning och loggtyp. Vid okänd titel eller avsaknad av mall visas exempellast.

Om flera utförda set eller block är möjliga måste deras ordningsnummer vara entydiga. Vid oförenliga svar från passet och historiken döljs senaste setet och PR kan fortfarande visas. Tester täcker bland annat saknade och dubbla index, pass som redigerats mellan hämtningarna och en separat användarmall.
