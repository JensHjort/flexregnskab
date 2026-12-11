# Ændringer

## 1.13.0 (2026-12-11)

- Fravær har to nye valg:
  - **Feriefridag**: tæller som feriefridag på lønsedlen og trækkes ikke fra "Ferie tilbage".
  - **Syg en del af dagen**: der kommer et felt "Syg", hvor du skriver timer (fx 2,5) eller fra–til (fx 12:30-15:00). Sygetimerne tæller med i flex som i InterFlex og som Sygeløn i "Tjek lønseddel", ikke som arbejdede timer.
- Delvis sygdom fra InterFlex-importen ("Sygdom 12:48–14:35" i noten) bliver læst på samme måde.
- CSV-filen har en ny kolonne "Syg (timer/tid)".

## 1.12.1 (2026-12-11)

Pænere og tydeligere "Tjek lønseddel" og "Sammenlign med InterFlex":

- Begge tjek starter nu med en dom: grøn "Alle 7 tal passer" eller rød "2 af 7 tal passer ikke" med de tal, der afviger. InterFlex-sammenligningen siger "Saldoen afviger med −0,75 timer" og nævner de dage, hvor forskellen opstår.
- "Sammenlign med InterFlex" har fået en overskrift som de andre kort, kortere tekst, og vejledningen til bogmærket folder sig sammen, når der er et resultat. "Luk" sidder i kortets top.
- Forklaringen pr. dag siger nu fx "InterFlex trak 15 min pause, appen 30 min (din regel)".
- På telefonen står der "Vælg en gemt Month Journal…" og "Bogmærket virker kun på en computer" i stedet for et "Eller…" uden noget før.
- Lønsedlen: kort linje om at den kun læses i browseren, valgte lønsedler vises som knapper, hvor den viste er markeret, og "Timer × sats passer" står ikke længere som en advarsel. "Tjek lønseddel (PDF)…" er en rigtig knap.
- Tallene i Lønperiode står tættere på telefonen uden de halve streger.

## 1.12.0 (2026-12-11)

- "Sammenlign med InterFlex" henter nu selv journalen med et bogmærke, ligesom importen. Træk knappen "Sammenlign med InterFlex" under Overblik op i favoritlinjen, åbn Month Journal i InterFlex, og klik på den. Den henter alle måneder, som InterFlex viser, og appen åbner med sammenligningen.
- Bogmærket er et andet end det til import. Data fra det går kun til sammenligningen: intet importeres eller gemmes, og fraværskalenderen hentes ikke. En gemt Month Journal kan stadig vælges som før.
- På telefonen vises kun "vælg en gemt Month Journal", da bogmærker kræver en computer.

## 1.11.1 (2026-12-11)

- "Tjek lønseddel" tjekker nu også ferien. Vælg lønsedlen og den for perioden før (du kan vælge flere PDF'er på én gang), så sammenligner appen:
  - Ferie holdt: faldet i "Ferie rest" fra forrige lønseddel mod ferietimerne i appen.
  - Feriefridage brugt: faldet i feriefri-saldoen mod feriefridagene i appen.
  - Er "Ferie rest" steget (fx ved nyt ferieår), står der en forklaring.
- Ferie rest vises også i dage, og afspadsering, seniorfridage og ferie uden løn vises, hvis lønsedlen har dem.
- Med flere lønsedler valgt følger lønsedlen lønperioden, når du bladrer med ‹ ›. Alle lønsedler ligger stadig kun i browserens hukommelse og forsvinder ved "Luk" eller når siden lukkes.

## 1.11.0 (2026-12-11)

- Nyt kort "Sammenlign med InterFlex" under Overblik, under "Flex dag for dag". Vælg en Month Journal gemt fra InterFlex, og appen regner saldoen selv ud fra tiderne og stiller den op mod InterFlex' Balance dag for dag. Dage, hvor en forskel opstår, står med rødt og en forklaring, fx "netto 9,00 mod InterFlex 9,25 (pause 45 min efter appens regel)". Journalen læses kun i browseren og bliver ikke importeret, sendt eller gemt.
- Samme sammenligning som kommandolinje: `node tools/interflex-compare.mjs` (se `tools/README.md`). Den bruger appens egen kode, så de to altid regner ens.

## 1.10.0 (2026-12-11)

- Ny knap "Tjek lønseddel (PDF)" under Overblik → Lønperiode. Vælg lønsedlen som PDF, så læser appen perioden og lønlinjerne og stiller dem op mod appens egne tal for samme periode:
  - 2000 Basisløn mod arbejdede timer netto, 2050 udb/hensættelse flex mod flex i perioden, 2600 Sygeløn mod sygetimer, 2500 Udbetaling feriefritimer mod feriefridage, og de betalte timer i alt mod normtiden minus ferie.
  - Hver linje får "Passer" eller forskellen i timer. Appen tjekker også, at timer × sats giver beløbet, og viser timesats, udbetalt beløb, ferie rest og feriefri-saldo.
  - Lønperioden skifter selv til lønsedlens periode.
- Lønsedlen læses kun i browseren med pdf.js. Den sendes ingen steder hen, gemmes ikke og ligger ikke i cachen; den er væk, når du trykker "Luk" eller lukker siden. Kun selve pdf.js-biblioteket hentes fra nettet og caches som de andre biblioteker.
- Læser lønsedler i formatet |LnArt|Specifikation|Grundlag|Timer/Antal|Sats|Beløb|. Andre formater giver en besked i stedet for forkerte tal.

## 1.9.2 (2026-12-10)

Saldoen regnes nu som i InterFlex. Testet mod en hel måned fra InterFlex' Month Journal (november 2026), hvor alle dage nu giver samme saldo:
- Netto pr. dag rundes til hele hundrededele af en time, før den lægges til saldoen, ligesom InterFlex gør. Før kunne saldoen glide 0,01 time ad gangen.
- Standarden for "Pause i alt over 9 timer" er nu 30 min, som i InterFlex (før 45 min). Har du selv gemt 45 under Indstillinger → Arbejdstid, så ret den til 30.

## 1.9.1 (2026-12-10)

- "Flex dag for dag": kolonnen med den samlede flexsaldo efter hver dag hedder nu "Flexsaldo" og står med fed skrift, så den er nem at finde.

## 1.9.0 (2026-12-10)

- Nyt kort "Flex dag for dag" under Overblik: hver dag i måneden med netto, normtid, dagens flex og flexsaldoen efter dagen. Bladr mellem måneder med ‹ ›, og "Aktuel" springer tilbage til denne måned. På telefonen vises dato, netto, flex og saldo.

## 1.8.0 (2026-11-13)

- Ny sektion "Lønperiode" under Overblik til at tjekke lønsedlen. Standard er den 21. til den 20. måneden efter, og startdagen kan ændres under Indstillinger.
  - Nøgletal: arbejdede timer netto, normtid, flex i perioden, flexsaldo ved start og slut, arbejdsdage, ferie, syg, flexfri, fri/helligdag, timer på weekender og helligdage samt dage, der mangler.
  - Dagsliste for perioden med tider, netto, flex og type, farvemarkeret. På telefonen vises kun netto, flex og type.
  - Bladr mellem perioder med ‹ ›, og hent perioden som Excel.

## 1.7.1 (2026-11-11)

- Store bededag: regeringen planlægger at genindføre den fra 2030 (lovforslag ventes i 2027). Det er en indstilling, "Store bededag fra 2030", som er slået til. 2024–2029 er den ikke helligdag.

## 1.7.0 (2026-11-11)

- Danske helligdage er indbygget (nytår, påske, Kristi himmelfart, pinse, jul, og Store bededag før 2024). De giver normtid 0 og tæller aldrig som "mangler". Navnet vises under datoen i ugen.
- 1. maj, Grundlovsdag, Juleaftensdag og Nytårsaftensdag kan slås til og fra under Indstillinger → Arbejdstid.
- Synkronisering flettes nu dag for dag: hver dag beholder sin seneste ændring, også sletninger. Ændringer på telefon og computer går ikke længere tabt, hvis den ene var offline.
- "Absence without Leave" fra InterFlex vises som "mangler stempling" og ikke som en fridag. Markeringen forsvinder, når du selv udfylder dagen.

## 1.6.3 (2026-11-11)

Resultater fra en test af InterFlex:
- Journalen kan kun hentes fra maj 2026. InterFlex viser maj, hvis man beder om tidligere måneder. Det er en grænse i InterFlex.
- Rettelse: InterFlex husker det sidst viste år i fraværskalenderen, så bogmærket kunne hente det forkerte år. Nu vælger det selv årene.
- Bogmærket henter fravær for både sidste år og i år (2025 og 2026) og slutter på indeværende år.
- Appen lægger flere års fravær sammen. Antal feriedage beregnes kun for indeværende år.

## 1.6.2 (2026-11-11)

- Udløbet Google-login vises øverst på alle sider. Er der ændringer, som ikke er gemt i Google Drev, siger beskeden det.
- Appen tjekker hvert minut, om Google-adgangen er udløbet, også når appen bare står åben, og giver en kort besked.
- "Hent fra InterFlex" er foldet sammen til én linje under Data.

## 1.6.1 (2026-11-11)

- Rettelse: bogmærket hentede kun fraværsdage. Nu skifter det måned i en skjult ramme med InterFlex' egen formular, præcis som når man klikker, i stedet for baggrundsforespørgsler.
- Den skjulte ramme må ikke køre InterFlex' scripts, så den ikke kan flytte eller lukke siden.
- Virker, uanset om InterFlex svarer med journalen, en omdirigering eller en rammeside.
- Panelet har en Detaljer-knap, der viser InterFlex' svar, hvis en måned ikke kan hentes.

## 1.6.0 (2026-11-11)

- Rettelse: månedsjournalen genkendes nu også i InterFlex' almindelige visning. Før virkede kun udskriftsvisningen.
- Bogmærket virker fra enhver side i InterFlex WebClient, også forsiden. Det finder selv journalen gennem rammerne.
- Efter hvert månedsskift læser bogmærket journalsiden direkte og tjekker, at det er den rigtige måned. InterFlex svarer med en rammeside, hvor første ramme er tom.
- Bogmærket henter også fraværskalenderen for året, så journal og fravær kommer i én import.

## 1.5.3 (2026-11-11)

- Tydeligere fejlbesked, når Google blokerer login, fordi appen stadig er i testtilstand.

## 1.5.2 (2026-11-11)

- Google-klient-ID er lagt ind i config.js, så "Log ind med Google" virker direkte på alle enheder.

## 1.5.1 (2026-11-11)

- Knappen "Log ind med Google" vises altid under Indstillinger. Er Google-login ikke sat op endnu, åbner den opsætningen med feltet til klient-ID.

## 1.5.0 (2026-11-11)

Mobilvisningen er gennemgået:
- Fast bundlinje med ikoner (Uge, Overblik, Indstillinger), som kan nås med tommelfingeren.
- Ugen fylder cirka halvdelen: én fælles overskrift, dag og tal på én linje, felterne på én linje under.
- Tomme weekenddage foldes sammen til én linje med "+ Registrér". Fraværsdage viser kun årsagen.
- Tidsfelter med 16 px tekst, så iPhone ikke zoomer ind, og uden ur-ikon, så klokkeslættet kan ses.
- Ugenavigation på én linje. Store knapper til at møde ind og gå hjem.
- Overblik: månedsforkortelser med ét bogstav under grafen, smallere månedstabel uden tomme måneder.
- Indstillinger: OneDrive-datafil og InterFlex-bogmærke skjules på telefonen, hvor de ikke virker. Lange adresser brydes pænt.
- Rettelse: "1 dag mangler" i stedet for "1 dage mangler".

## 1.4.1 (2026-11-11)

- Google Drev: knappen hedder nu "Log ind med Google".
- Når Googles adgang er udløbet, henter appen selv en ny ved opstart uden at spørge. Knappen "Forbind" vises kun, hvis det ikke lykkes. Højst ét forsøg hvert 10. minut, og aldrig når data fra bogmærket er på vej.
- Efter en automatisk fornyelse kommer man tilbage til den visning, man var i.

## 1.4.0 (2026-11-11)

- Bogmærket henter alle måneder, InterFlex viser, på én gang fra Month Journal. Et panel viser fremskridtet, og InterFlex stilles tilbage bagefter.
- Ligger appen på en webadresse, åbner bogmærket appen og sender data direkte uden Ctrl+V. Ellers er der en Kopiér-knap i panelet.
- Flere måneder vises som én samlet import.
- Bogmærket er skrevet, så det også virker i Edges Internet Explorer-tilstand.
- Træk bogmærket op i favoritlinjen igen for at få den nye udgave.

## 1.3.1 (2026-11-11)

- Google Drev vises altid under Indstillinger → Konto og lagring, også før det er sat op.
- Klient-ID kan indsættes direkte i appen. Appen viser den adresse, der skal registreres hos Google.

## 1.3.0 (2026-11-11)

- Synkronisering med personligt Google Drev (filen `Flexregnskab.json`), så appen også kan bruges på mobilen.
  - Login med redirect, så det også virker i appen installeret på hjemmeskærmen.
  - Appen får kun adgang til egne filer (`drive.file`).
  - Henter ved åbning og når appen kommer i forgrunden, og gemmer 1,5 sek. efter hver ændring.
  - Når Googles adgang (1 time) er udløbet, viser forsiden en "Forbind"-knap. Ændringer gemmes lokalt imens.
- Slås til med `googleClientId` i `config.js` (se README).

## 1.2.0 (2026-11-10)

- Import af "Month Journal" fra tidssystemet: tider, delte skift, fravær en del af dagen og systemets saldo pr. dag.
- Systemets saldo bruges direkte på de dage, hvor den findes. Appen regner videre derfra.
- Netto pr. dag bliver lig systemets "Actual", fordi systemets pause gemmes, når den afviger fra appens regel.
- Pausereglen kan indstilles: frokost (min), fra hvor mange timer, og pause i alt over 9 timer. Ved import foreslås tidssystemets regel (30 min ved over 5 timer).
- Bogmærke "Til Flexregnskab": kopierer siden fra tidssystemet med ét klik, og i appen trykker man Ctrl+V.
- Rettelse: "Pres." fra fraværskalenderen bruges ikke længere som startsaldo, for det er ikke flexsaldoen.
- CSV-datafilen gemmer også systemsaldo og systemets faktiske tid.

## 1.1.0 (2026-11-10)

- Import af fraværskalenderen fra tidssystemet: gem siden "Abs. Calendar" som HTML og vælg den under Indstillinger → Importer fil.
  - Ferie, feriefridage, sygdom, flexfri og helligdage lægges ind på de rigtige dage. Helligdage får danske navne.
  - Kan sætte startsaldo ud fra systemets "Pres."-tal og antal feriedage ud fra "Vac.".
  - Dine egne mødt/gået-tider bliver bevaret.
- `.gitignore` udelukker gemte sider fra tidssystemet.

## 1.0.0 (2026-11-10)

Første selvstændige udgave af Flexregnskab (mappen `app`).

- Ugevisning: mødt, gået, pause og fravær pr. dag med netto og flex.
- Knapper til at møde ind og gå hjem.
- Overblik med graf over flexsaldoen og en tabel pr. måned.
- Indstillinger: startsaldo, feriedage, normtid pr. ugedag og pausegrænser.
- Data gemmes i en CSV-datafil i OneDrive-mappen (Chrome/Edge) eller i browseren.
- Valgfrit Microsoft-login med synkronisering til egen OneDrive.
- Import fra Excel, eksport til Excel, backup og gendannelse.
- Installerbar og virker offline.

