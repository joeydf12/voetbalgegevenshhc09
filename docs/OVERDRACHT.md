# Overdracht: hier verder werken (stand 2026-11-26)

Lees eerst `../CLAUDE.md` en `../taken/README.md`. Dit bestand zegt wat er al gedaan is en wat nog openstaat.

## Waar staat wat
- Map: `C:/Users/Joey/Documents/prive/Code/Prive/database/voetbalgegevenshhc09` = git-repo `github.com/joeydf12/voetbalgegevenshhc09` (branch main). Sinds 2026-11-27 de enige werkmap; de oude map `hhc09-teamsite` is een verouderde kopie.
- Supabase: project **HHCdatabase**, ref `kvgymwsasbklkgmrykgv`. Dit project wordt gedeeld met boetepot, agenda, kroegentocht en spelerscommissie: **raak geen tabellen zonder prefix `ts_` aan**.
- Publieke sleutel staat in `js/config.js` (publishable, geen geheim).

## Gedaan
- **27-11 nacht, ideeën uitgewerkt:** verloop plek/doelsaldo per speeldag (grafieken), restprogramma, periodekampioen (🏆 zodra een periode met einddatum klaar is), fair play-ranglijst, vaste basisspelers, doelpunten per helft/thuis-uit/kwartier, punten na rust-achterstand, keepers en de nul, rugnummer-historie en positie per speler, sorteerbare tabellen (klik op kolomkop), clubtabbladen Programma en Uitslagen apart. Zelf bijhouden via `scripts/set-info.mjs` (scheidsrechter, assist, sportpark/veldsoort, voorkeursbeen). Besloten scouting per tegenstander: `supabase/05-scouting.sql` (nog te draaien). Tests: `tests/ideas.test.mjs`.
- **27-11 avond, nieuw ontwerp (donker, zoals de mockups van de gebruiker):** clublogo's overal (`assets/logos/<ploeg-id>.png`, 160px, uit `docs/logos_klaar`), overzicht met wedstrijdkaart zonder 'Kan ik spelen'/agenda, stand met periode 1/2/3 (`meta.periods` + `periodOverrides`, getest tegen Voetbal.nl), wedstrijdpagina in 3 kolommen (mobiel: tabs), uitklapbare verslagen (nieuwste boven), ploegdossier met tabbladen Statistieken/Selectie/Opstellingen en 'Spelers om in de gaten te houden', spelersprofiel `#/speler/<ploeg>/<naam>`, topscorers met wedstrijden en volledigheid per ploeg, 'op scherp' (KNVB: schorsing na 5e, 7e, 9e, … gele kaart), terugknop, mobiele balk onderin en `#/menu`. Logica in `js/lib/insights.js` (tests: `tests/insights.test.mjs`). Ideeënlijst: `docs/IDEEEN.md`.
- Taak 09: migratie `teamsite_schema` toegepast (bron: `supabase/schema.sql`).
  - **Sinds 2026-11-27 inloggen met teampincode** (`supabase/03-pincode.sql`): vervangt de e-mailopzet hieronder. Pincode alleen als bcrypt-hash in `ts_settings` (zetten/wijzigen: laatste regel van `04-teamlijst.sql`). Speler kiest daarna zijn naam uit `ts_members` (id, name, nr, role, active) en krijgt een sessietoken (60 dagen, localStorage). Alle toegang via `public.ts_*`-functies met `p_token`; tabellen hebben RLS aan zonder policies en geen grants. 20 foute pogingen in 10 min = 10 min blokkade. Iedereen met de pincode kan elke naam kiezen (bewuste keuze van de gebruiker).
  - (Oud, e-mailopzet 2026-11-26: Supabase Auth + `ts_private.is_member()`; RLS-test `supabase/oud-rls-test-email.sql` slaagde twee keer. Vervangen door de pincode.)
- Taak 10: beschikbaarheid ja/nee/misschien op de wedstrijdpagina van komende HHC-wedstrijden, met optelling en "niet gereageerd".
- Taak 11: `#/feedback` (max. 2000 tekens, waardering 1-5, optioneel wedstrijd; eigen berichten verwijderen). `#/about` verwijst ernaar.
- Inloggen: `#/account`, stap 1 teampincode, stap 2 naam kiezen.
- Nieuw design (clubblauw `#2E3192`, nachtblauw `#1B1D5C`, oranje `#F18C21`, Saira Condensed + Barlow) met wedstrijdbord op het overzicht.
- Windows-fixes: tests en `npm start` werkten niet door `URL.pathname`-paden.
- Tests: `npm test` 34/34, `npm run validate` 0 fouten. Browsertest (headless Chrome + echte Chrome): 83 pagina's, 100 willekeurige navigaties, backend-uitval, mobiel 390px: alles groen.

- 2026-11-27 (na merge met main: de krant- en persverslagen van main gaan voor bij SVG, EDN, Raamsdonk, SAB en Dussense Boys; Voetbal.nl-doelpunten blijven alleen bij Elshout, Chaam en GESTA): doelpuntenmakers van Voetbal.nl (tijdlijn-screenshots) toegevoegd voor alle 9 gespeelde HHC-wedstrijden behalve Riel (daar blijft het BD-verslag staan; Voetbal.nl-uitslag 4-0 als tweede bron). Nieuwe uitslagen: Raamsdonk-HHC 7-3, HHC-SAB 7-0, GESTA-HHC 1-4 (1 bron: Voetbal.nl). Minuut 0' op Voetbal.nl = onbekend (`minute: null`), rust bij Voetbal.nl-verslagen = `null`. Nieuw script `scripts/add-goals.mjs`. Selectie: Steijn van der Linden en Sjoerd Bruinsma toegevoegd (rugnummer onbekend), alias "Timo Willemse" → Timo Willemsen. Rugnummers (opgegeven door de gebruiker): Steijn van der Linden 10, Rik van de Wiel 18, Sjoerd Bruinsma 19; ook ingevuld in de opstelling tegen Dussense Boys.
- 2026-11-27: opstellingen van Voetbal.nl toegevoegd voor Riel (wedstrijd 64135), GESTA, SAB en Raamsdonk (alleen Raamsdonk zelf; HHC-kant ontbreekt nog, `missing: true`). Nieuw in de selectie: Dandy Lommers 14, Patryk Gomulski 16, Bram Vermeulen 18, Victor van Emmerik 19. Afgeschermde nummers in die wedstrijden zijn niet aan namen gekoppeld (rugnummers wisselen per wedstrijd). Later aangevuld: HHC-kant Raamsdonk, en Elshout, Chaam, SVG en EDN (beide ploegen); Elshout-doelpunt minuut 61 (opstellingsscherm Voetbal.nl). Nieuw: Jarno Kuijpers 16, Koen Kops 6, Udey Halo Ajouri 22, Maurice Klop 3. Namen Raamsdonk-verslag gelijkgetrokken met de opstelling (Jordi van de Korput, Justin van Strien).

- 2026-11-27: opstellingen HZ '75 – GESTA, Dussense Boys – HZ '75, HZ '75 – Raamsdonk en Riel – HZ '75 (deels onvolledig, `incomplete: true`). Nieuw script `scripts/sync-players.mjs` vult de selecties van alle ploegen uit de opstellingen.

- 2026-11-27: opstellingen van 29 extra wedstrijden (alle ploegen) uit Voetbal.nl-screenshots; samen 43 van de gespeelde wedstrijden. Nog niet ontvangen: speelronde 1 en 2. Nieuw in opstellingen: `red` (rode kaart), `unknown` (naam niet in beeld), `noEvents` (geen wissels/kaarten zichtbaar). Spellingsverschillen krant/Voetbal.nl staan in VRAGEN.md D3.

- 2026-11-27: opstellingen speelronde 1-2 (8 wedstrijden) toegevoegd; nu 51 van de 52 gespeelde wedstrijden (Chaam – Dussense Boys ontbreekt).

- 2026-11-27: antwoorden uit VRAGEN.md verwerkt: HZ '75 – SVSOS (afgelast) en Elshout – SVG (gestaakt) naar 3 december met `note`; doelpunten Riel – Raamsdonk, Raamsdonk – Chaam, EDN – Dussense Boys, SAB – Elshout, Riel – Elshout, SVSOS – SVG, EDN – SVSOS en Riel – SVSOS (0-0); rust GESTA – HHC 0-2; namen Paymans/Thieleman/Van den Broek gelijkgetrokken; testkeuze in `ts_availability` verwijderd (op verzoek). Nieuw: `--opgave` in add-goals, lijsten ONTBREKENDE-DOELPUNTEN.md, SCREENSHOTS-OPNIEUW.md, VERSLAGEN-CHECK.md.

- 2026-11-28: opstelling Chaam – Dussense Boys toegevoegd (nu alle 52 gespeelde wedstrijden); aangevuld: SVSOS – Raamsdonk (#11 Jayden van Seeters), Dussense Boys – HZ '75 (#21 afgeschermd), HZ '75 – Raamsdonk (#21 Timo Fens), Chaam – SVSOS (#19 Pieter van den Broek).

- 2026-11-28: officiële topscorerslijst van VoetbalNederland als momentopname in `data/topscorers.json`; de topscorerspagina toont die naast onze telling uit verslagen (met het verschil). Validatie waarschuwt als wij voor een speler meer tellen dan Voetbal.nl. ONTBREKENDE-DOELPUNTEN.md heeft een lijst per speler. BD-verslag HHC – Dussense Boys staat in VERSLAGEN-CHECK.md. Main (ideeën-branch) samengevoegd.

- 2026-11-28: doelpunten van 17 wedstrijden uit VoetbalNederland (bron `voetbalnederland`, telt niet als uitslagbron). Bij 0' alleen makers, zonder volgorde (`orderKnown: false`, invoer `thuis|uit ? Naam`). Krant/opgave/clubsite gaan voor; tegenstrijdigheden in VRAGEN.md B4-B9. Spelling gekoppeld via aliassen. ONTBREKENDE-DOELPUNTEN.md wordt gemaakt door `scripts/dev/ontbrekende-doelpunten.mjs`.

- 2026-11-28: doelpunten van 17 wedstrijden uit VoetbalNederland (bron `voetbalnederland`, geen uitslagbron). Bij 0' alleen makers zonder volgorde (`orderKnown: false`, invoer `thuis|uit ? Naam`). Krant/opgave/clubsite gaan voor; tegenstrijdigheden in VRAGEN.md D1-D6. ONTBREKENDE-DOELPUNTEN.md komt uit `scripts/dev/ontbrekende-doelpunten.mjs`.

- 2026-11-28: afspraak: bij verschillen gaan onze gegevens voor op de topscorerslijst van VoetbalNederland (die is alleen vergelijking).

- 2026-11-29: SVG – Dussense Boys 2-0 (Voetbal.nl) met opstelling; de andere 5 wedstrijden van 29-11 afgelast (inhaal na 13 december, datum onbekend). Afgelast telt voortaan mee als nog te spelen in restprogramma en open periodewedstrijden.

- 2026-11-29: pagina `#/aantalwedstrijden` (menu "Aantal wedstrijden"): per HHC-speler eerder + dit seizoen = totaal, volgende mijlpaal (per 50) en de vroegste wedstrijd waarin hij die haalt. Eerdere seizoenen in `data/career.json` (nog in te vullen, VRAGEN.md M1).

- 2026-12-10: `#/aantalwedstrijden` is nu een Hall of Fame in eregalerij-stijl, zwart met goud, gekozen uit 5 ontwerpen (plaquette per speler: pasfoto, totaal, dit seizoen, gouden zegel voor de gehaalde mijlpaal), bovenaan een melding wie binnen 5 wedstrijden van een mijlpaal zit. Niet meer in het menu; alleen via de link (`/aantalwedstrijden` stuurt door naar `/#/aantalwedstrijden`, in `vercel.json` en `serve.mjs`). Pasfoto: bestand in `assets/spelers/` en `"photo": "assets/spelers/<naam>.jpg"` in `data/career.json`; zonder foto de initialen (VRAGEN.md M2).

- 2026-12-10: Hall of Fame uitgebreid: eregalerij (zoals eerst), `#/aantalwedstrijden/seizoenen` (tabel per seizoen, wedstrijden of doelpunten) en `#/aantalwedstrijden/speler/<naam>` (Hall of Fame-profiel met loopbaan per seizoen; knop door naar het spelersprofiel van de app). Kaarten en namen linken naar dat profiel. Eerdere seizoenen per speler `seasons: {"JJJJ/JJJJ"|"eerder": {games, goals}}` in `data/career.json`, via `scripts/set-career.mjs`. Doelpunten dit seizoen uit de verslagen; zonder maker bij een HHC-doelpunt staat er + (minstens). Nog in te vullen: VRAGEN.md M1.

- 2026-12-10: ook gele en rode kaarten per eerder seizoen (`yellow`, `red`); tabs Gele/Rode kaarten op `/seizoenen` en kaarten in het Hall of Fame-profiel. Dit seizoen uit de opstellingen; ontbreekt een (volledige) HHC-opstelling, dan + (minstens).

- 2026-12-11: seizoenen 2023/24 t/m 2025/26 voor alle 24 spelers ingevuld uit Sportlink-screenshots (wedstrijden met speeltijd, competitie + beker, geel/rood; staf met 0 speeltijd genegeerd; niet in de lijst = 0). Doelpunten onbekend (Sportlink registreert ze niet). 'eerder' (voor 2023/24) staat op onbekend tot de gebruiker die stuurt; daarom tonen totalen een voorlopige ondergrens met + (som van bekende seizoenen + dit seizoen); mijlpalen en zegels pas als alles bekend is. Beker telt mee, maar 2026/27 bevat nog alleen competitie (VRAGEN.md M1, M2).
- 2026-12-14: seizoenen 2020/21, 2019/20 en 2018/19 ingevuld uit Sportlink-screenshots (zelfde telling; 2021/22 en 2022/23 geen eerste elftal, niet opgenomen). Doelpunten 2019/20 onbekend (Sportlink onvolledig), 2020/21 competitie 0, beker onbekend; 2018/19 doelpunten volgens Sportlink. 2018/19 onvolledig in beeld: alleen Rik van de Wiel, Dandy Lommers en Bram Vermeulen ingevuld, rest onbekend (VRAGEN.md M1).
- 2026-12-14: Hall of Fame: seizoenen 2010/11 t/m 2020/21 voor alle spelers uit Sportlink (98 spelers, competitie + beker + nacompetitie; goals onbekend). Oud-spelers in `data/career.json` met `archive: true` (`set-career.mjs --archief`). Eregalerij en Per seizoen hebben nu 'Huidige selectie' (standaard: wie dit seizoen speelde) en 'Archief' (`?g=archief`: oud-spelers en wie nog niet speelde). Open: VRAGEN.md M1.

- 2026-11-29: volledige BD/ED-teksten (Kees Klijn, toestemming volgens gebruiker) bij 9 verslagen in `articles`; man of the match (`motm`) bij 4; GESTA – HHC en HHC – Chaam nu BD-verslag (minuten BD); Elshout – HHC BD als bron met rust 0-0; SVG – Dussense Boys verslag uit ED (makers onbekend).

- 2026-12-04: inhaalwedstrijden 3-12: HZ '75 – SVSOS 2-2 en Elshout – SVG 3-3 (restant), met opstellingen. Officiële stand Voetbal.nl t/m 3-12 ingevoerd; komt precies overeen met de berekende stand. Periode 1 is af: Raamsdonk (17) voor Elshout (16).

- 2026-12-04: Elshout – SVG: opstelling van 15 november als hoofdopstelling, restant van 3 december in `restant` (spelers die alleen in het restant speelden tellen mee). Verslag Kees Klijn, bron bd.nl.

- 2026-12-05: speelronde 1 uit krant (Kees Klijn, BN DeStem): Chaam – SVSOS, Dussense – Raamsdonk, EDN – HZ, SVG – Gesta, SAB – Riel met minuten en tekst. VoetbalBrabant (eigen woorden): Riel – SVG met minuten, SAB – SVG minuten (makers SVG van VoetbalNederland), Chaam – SAB rust 1-1 en strafschop; nieuws Tonie Snoeren. Nieuwslink optioneel.

- 2026-12-06: speelronde 6-12: alle 6 uitslagen (4 van screenshots, SVG – Raamsdonk 2-3 en Dussense Boys – SAB 1-3 afgeleid uit de officiële stand, eenduidig), stand Voetbal.nl t/m 6-12 (komt overeen), opstellingen Elshout – GESTA, SVSOS – HHC, Chaam – HZ, EDN – Riel (EDN-kant onvolledig). Nieuw: Mats Loots (Riel), Teun Verhees (SVSOS).

- 2026-12-06: BD-verslag Kees Klijn speelronde 6-12 (alle 6 wedstrijden, minuten en tekst). SVSOS – HHC: maker Rik van de Wiel (krant, bevestigd door gebruiker; eerdere opgave Mees de Fijter vervangen).

- 2026-12-06: afgeschermde nummers gekoppeld (`scripts/link-hidden.mjs`, `data/number-links.json`): SVG #4 Mohamed Habtat (gebruiker), Riel #1 Vincent Hamelers (BD), SAB #10 Jules van de Pol (doelpunt), plus bestaande HHC/Raamsdonk-koppelingen in alle opstellingen (37 plekken). Selectiepagina toont rugnummers met meerdere dragers.
- 2026-12-13: inhaalronde 13-12 (afgelast 29-11): Elshout – Raamsdonk 3-1, EDN – SAB 1-4, SVSOS – GESTA 2-2 met opstellingen (Voetbal.nl); HHC – HZ '75 4-1 (14:00, wedstrijdnr. 76878) en Chaam – Riel 2-2 eerst afgeleid uit de stand, daarna met opstellingen bevestigd. BD 13-12 (alleen doelpunten + eigen samenvatting, auteur niet in beeld): EDN – SAB en SVSOS – GESTA ("Dorus Broers" in de krant = Dorus Boers). Daarna BD-doelpunten Elshout – Raamsdonk, Chaam – Riel en HHC – HZ '75 (zonder minuten; `add-report` accepteert nu `?.` als minuut, rust moet dan in de volgorde passen). HHC – HZ '75: artikel Kees Klijn letterlijk in `articles`. Alias Luc van den Aker (Elshout). VoetbalBrabant 14-12 (eigen woorden, in de samenvatting): HHC – HZ '75 en Elshout – Raamsdonk, assist Mischa Anssems 55'. Overzichtsartikel bevestigd als Kees Klijn: letterlijke tekst bij Elshout – Raamsdonk, Chaam – Riel, EDN – SAB en SVSOS – GESTA (deel, titel niet aangeleverd). Nieuw: Per Timmermans (Riel); BD zegt dat hij in de 80e geblesseerd naar de kant ging, Voetbal.nl toont geen wissel (niet aangepast). Stand Voetbal.nl t/m 13-12; rij HZ '75 viel buiten beeld en is afgeleid (eenduidig). Datum 13-12 bevestigd door gebruiker; aftraptijden onbekend.

## Open (in deze volgorde)
1. ~~RLS-test (e-mailopzet, vervangen)~~ **geslaagd op 2026-11-27** (`supabase/oud-rls-test-email.sql`, door de gebruiker in de SQL Editor gedraaid, alles teruggedraaid): A wijzigt eigen keuze, beide leden lezen alles, B kan rijen/feedback van A niet wijzigen, verwijderen of onder A's id schrijven, 2001 tekens en ongeldige status geweigerd, niet-lid ziet en schrijft niets, anoniem geweigerd. Opnieuw geslaagd na de advisor-fix (2026-11-27, 15/15). Draai dit script opnieuw na elke wijziging aan de `ts_`-policies.
2. ~~Advisor-fix~~ **uitgevoerd 2026-11-27** (`supabase/02-advisor-fix.sql`). Overgebleven bewuste adviezen voor deze site: `ts_members` zonder policies (INFO, ledenlijst niet via API) en `ts_team()` uitvoerbaar voor ingelogden (WARN, nodig voor de site; geeft alleen iets terug aan teamleden). De overige adviezen horen bij andere HHC-apps.
3. **Pincode-opzet live zetten** (Claude mag dit niet zelf: de migratie verwijdert tabellen): in de SQL Editor achter elkaar `supabase/03-pincode.sql`, `supabase/04-teamlijst.sql` (met de echte pincode in de laatste regel) en `supabase/pincode-test.sql` draaien. Daarna spelers toevoegen of weghalen met de regels bovenin `04-teamlijst.sql`.
4. Aanvoerder is bevestigd (2026-11-27): **Jeffrey van der Loo, nr 70**, staat als `aanvoerder` in `04-teamlijst.sql`.
5. Taak 06: repo `joeydf12/voetbalgegevenshhc09` staat op GitHub en live op https://voetbalgegevenshhc09.vercel.app (Vercel bouwt automatisch na elke push naar main). Nog te testen: de wekelijkse GitHub Action (taak 07).
6. Taken 01-05, 07, 08, 12: wachten op invoer van de gebruiker (zie `taken/`).

## Testen
    npm start                 # http://localhost:8080
    npm test && npm run validate
Browsertest: `npm start` en dan in een tweede terminal `npm run browsertest` (headless Chrome, 17 controles, schermafbeeldingen in de temp-map). Wil je opnieuw in de browser testen, gebruik Claude in Chrome op http://localhost:8080 (geen echte inlogmails versturen zonder akkoord).
