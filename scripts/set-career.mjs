#!/usr/bin/env node
// Eerdere seizoenen per HHC-speler: wedstrijden en doelpunten (Hall of Fame, #/aantalwedstrijden). Zonder --apply = controle.
//
//   Eén seizoen:  node scripts/set-career.mjs --player "Rik van de Wiel" --season 2024/2025 --games 18 --goals 4
//                 (alleen --games of alleen --goals mag ook; de andere waarde blijft staan)
//   Onbekend:     --games ? / --goals ?        Oude seizoenen samen:  --season eerder --games 40 --goals 6
//   Hele lijst:   node scripts/set-career.mjs --file seizoenen.txt
//                 per regel:  Rik van de Wiel: 2025/2026=22/5, 2024/2025=18/?, eerder=40
//                 (wedstrijden/doelpunten; zonder /doelpunten blijven de doelpunten zoals ze waren)
// Dit seizoen telt de app zelf uit de opstellingen en verslagen; niet invullen.
import fs from 'node:fs';
import { todayNL } from '../js/lib/util.js';
import { norm } from '../js/lib/teams.js';
import { sumOf } from '../js/lib/milestones.js';
import { loadAll, writeJson, parseArgs } from './lib/io.mjs';
import { validateData } from './lib/validate-data.mjs';

const a = parseArgs(process.argv.slice(2));
const fail = (m) => { console.error(`✗ ${m}`); process.exit(1); };
const data = loadAll();
if (!data.career) fail('data/career.json ontbreekt');
const career = structuredClone(data.career);

// entries: [speler, seizoen, {games?, goals?}] met ruwe tekst als waarde
const entries = [];
if (a.file) {
  for (const [i, line] of fs.readFileSync(a.file, 'utf8').split(/\r?\n/).entries()) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const m = line.match(/^([^:]+):(.*)$/);
    if (!m) fail(`regel ${i + 1}: verwacht "Naam: 2025/2026=22/5, 2024/2025=18"`);
    for (const part of m[2].split(',').map((x) => x.trim()).filter(Boolean)) {
      const pm = part.match(/^(\S+)\s*=\s*([^/\s]*)(?:\s*\/\s*(\S*))?$/);
      if (!pm) fail(`regel ${i + 1}: "${part}" begrijp ik niet (seizoen=wedstrijden/doelpunten)`);
      entries.push([m[1].trim(), pm[1], { games: pm[2], ...(pm[3] !== undefined ? { goals: pm[3] } : {}) }]);
    }
  }
} else if (a.player && a.season && (a.games !== undefined || a.goals !== undefined)) {
  entries.push([a.player, a.season, { ...(a.games !== undefined ? { games: String(a.games) } : {}), ...(a.goals !== undefined ? { goals: String(a.goals) } : {}) }]);
} else fail('gebruik --player "Naam" --season JJJJ/JJJJ --games N [--goals N], of --file <bestand>');

const num = (name, raw) => {
  if (raw === '' || raw === '?' || raw === 'true') return null;
  const n = Number(raw);
  if (!(Number.isInteger(n) && n >= 0)) fail(`${name}: "${raw}" is geen aantal`);
  return n;
};
const changes = [];
const touched = new Set();
for (const [who, season, vals] of entries) {
  const name = Object.keys(career.players).find((n) => norm(n) === norm(who));
  if (!name) fail(`${who} staat niet in data/career.json (eerst in de selectie zetten)`);
  const p = career.players[name];
  const cur = { games: null, goals: null, ...(p.seasons?.[season] || {}) };
  for (const k of Object.keys(vals)) cur[k] = num(name, vals[k]);
  p.seasons = { ...(p.seasons || {}), [season]: cur };
  if (p.before != null) changes.push(`${name}: los totaal ${p.before} vervalt (nu per seizoen)`);
  p.before = null;
  touched.add(name);
  changes.push(`${name}: ${season} = ${cur.games ?? '?'} wedstrijden, ${cur.goals ?? '?'} doelpunten`);
}
for (const n of touched) {
  const g = sumOf(career.players[n], 'games'); const d = sumOf(career.players[n], 'goals');
  changes.push(`  → ${n}: eerdere seizoenen samen ${g ?? '? (niet elk seizoen bekend)'} wedstrijden, ${d ?? '?'} doelpunten`);
}
const v = validateData({ ...data, career }, { today: todayNL() });
changes.forEach((c) => console.log(c));
if (v.errors.length) { v.errors.forEach((e) => console.error(`✗ ${e}`)); process.exit(1); }
if (!a.apply) { console.log('Controle gelukt. Voeg --apply toe om op te slaan.'); process.exit(0); }
writeJson('career.json', career);
console.log('Opgeslagen in data/career.json.');
