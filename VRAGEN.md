# Open vragen (stand 27 november 2026)

Vul je antwoord in achter **Antwoord:**, of zet een `x` in `[ ]`. Daarna in Claude: *"Verwerk de antwoorden in VRAGEN.md"*. Beantwoorde vragen haalt Claude hier weg.

Losse lijsten: `ONTBREKENDE-DOELPUNTEN.md` (makers en minuten), `SCREENSHOTS-OPNIEUW.md` (wat nog mist van de opstellingen), `VERSLAGEN-CHECK.md` (verslagen goed- of afkeuren).

---

## Te doen in Supabase (SQL Editor > plakken > Run)

**S1. Scouting per tegenstander.** Draai `supabase/05-scouting.sql` één keer.
- [ ] gedraaid


---

## Wedstrijden

**W1. SC Elshout – VV SVG (restant van de gestaakte wedstrijd, 3-3).** Hollandse Velden zet het restant op **donderdag 26 november 20:15**, eerder kreeg ik door **donderdag 3 december**. Op Hollandse Velden staat (nog) geen uitslag. Wat klopt?
- [ ] 26 november gespeeld, eindstand: ……
- [ ] wordt 3 december gespeeld

---

## Kaarten

**F2. Gele kaarten van HHC-spelers.** Je weet ze van HHC. Zet per speler het aantal gele (en eventuele rode) kaarten hier; dan klopt "op scherp" ook voor wedstrijden waarin spelers op Voetbal.nl afgeschermd zijn.
- Antwoord:

---

## Zelf bijhouden (vul je later zelf in)

De app toont dit zodra het is ingevuld. Doorgeven mag ook in de Claude-app ("de scheidsrechter van HHC – Riel was …"); Claude zet het erin met `scripts/set-info.mjs`.

**G1. Sportpark en veldsoort per club** (kunstgras of natuurgras):

| Club | Sportpark | Plaats | Kunstgras / gras |
|---|---|---|---|
| HHC '09 | | Oudheusden | |
| Dussense Boys | | | |
| VV HZ '75 | | | |
| EDN '56 | | | |
| VV Raamsdonk | | | |
| SVSOS | | | |
| VV Riel | | | |
| RKVV GESTA | | | |
| SC Elshout | | | |
| VV Chaam | | | |
| VV SVG | | | |
| SAB | | | |

**G2. Scheidsrechters van onze wedstrijden:**

| Wedstrijd | Scheidsrechter |
|---|---|
| 20 sep · SC Elshout – HHC '09 | |
| 27 sep · HHC '09 – VV Chaam | |
| 4 okt · VV SVG – HHC '09 | |
| 11 okt · HHC '09 – EDN '56 | |
| 25 okt · VV Raamsdonk – HHC '09 | |
| 1 nov · HHC '09 – SAB | |
| 8 nov · RKVV GESTA – HHC '09 | |
| 15 nov · HHC '09 – VV Riel | |
| 22 nov · HHC '09 – Dussense Boys | |

**G3. Assists.** Je houdt ze vanaf nu bij. Geef per doelpunt door: wedstrijd, minuut en wie de assist gaf (bijv. "HHC – HZ '75, 34', assist Timo Willemsen").

---

## Aantal wedstrijden (voor /aantalwedstrijden)

**M3. Pasfoto's voor de Hall of Fame.** Stuur per speler een pasfoto (vierkant, liefst 300×300 of groter). Ik zet ze in `assets/spelers/` en koppel ze in `data/career.json`. Zonder foto staan de initialen.

**M1. Oudere seizoenen.** 2018/19 t/m 2025/26 staan erin (Sportlink, wedstrijden met speeltijd, competitie + beker; 2021/22 en 2022/23 geen eerste elftal). Nog open:
- **2018/19 is niet helemaal in beeld.** Tussen Pim Kivits (14 met speeltijd) en Bram Vermeulen (13) kan een regel weggevallen zijn, en de lijst stopt na Barry Buys (competitie, 1). Stuur dat stuk nog (alles met 1 of meer speeltijd). Tot dan staat 2018/19 op onbekend voor iedereen behalve Rik van de Wiel, Dandy Lommers en Bram Vermeulen. Koen Kops: competitie 1 staat erin, een bekerregel kan nog in het ontbrekende stuk staan.
- **Doelpunten 2019/20 en beker 2020/21.** Sportlink heeft in 2019/20 maar 2 van de 15 competitiedoelpunten op naam; die zet ik op onbekend. 2020/21 competitie was 0-9 (dus 0); de bekerdoelpunten (Dandy Lommers, Koen Kops, Jeffrey Fitters) zijn onbekend. Weet je ze, of klopt Sportlink daar (0)?
- **Vóór 2018/19** ("eerder"): stuur je nog. Wie toen nog niet in HHC'09 1 speelde, kan op 0: zeg welke spelers.

**M2. Bekerwedstrijden 2026/27.** Beker telt mee voor de Hall of Fame, maar de app kent van dit seizoen alleen competitiewedstrijden (opstellingen). Stuur de bekerwedstrijden van dit seizoen (uitslag + opstelling of Sportlink-screenshot met speeltijd), dan tel ik ze erbij. Tot dan is dit seizoen alleen competitie.

## Verwerkt op 28 november (ter info)

- **Doelpunten:** bij verschillen tussen bronnen houden we onze eigen gegevens aan (krant, clubsite, opgave en VoetbalNederland samen). Dat geldt voor GESTA – SAB, SAB – HZ '75, HZ '75 – Raamsdonk, de topscorerverschillen (Teun Reijrink 5, Remco v.d. Hooven 4, Jordi van de Korput 2) en de volgorde van doelpunten in dezelfde minuut.
- **Chaam:** onbekende makers blijven onbekend; Luuk Oomen (Chaam – SAB) klopt.
- **SAB – SVG:** makers volgens VoetbalNederland.

## Verwerkt op 27 november (ter info)

- **A1 stand:** jouw screenshot van Voetbal.nl komt precies overeen met de stand in de app; bron is Voetbal.nl.
- **B1 namen:** telkens de schrijfwijze die het vaakst voorkomt, de andere is een bijnaam: Nassreddine el Haddadi, Brahum Saoud, Henryc van Dongen, Remco v.d. Hooven, Sam van Bokhoven, Tom Verschueren, Ruud van Dijck, Lucas van der Bruggen, Valentijn de Klerk.
- **B2:** Maarten en Joris Wesdorp zijn twee spelers (zo stond het al).
- **B3:** Sem van Tilborg blijft Tilborg.
- **F1 periodes:** periode 2 loopt t/m 7 maart 2027, periode 3 vanaf 14 maart (48 / 42 / 42 wedstrijden).
- **G4 voorkeursbeen:** niet nodig.
- **T1 wekelijkse update:** op 27 november gestart en groen. Hollandse Velden bevestigt nu alle uitslagen en vulde de aftraptijden aan. Wedstrijden met een toelichting (inhaal of gestaakt) past het ophaalscript niet meer automatisch aan.
