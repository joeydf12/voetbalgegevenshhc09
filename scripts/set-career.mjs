#!/usr/bin/env node
// Wedstrijden in eerdere seizoenen per HHC-speler (voor de Hall of Fame, #/aantalwedstrijden). Zonder --apply = controle.
//
//   Eén seizoen:  node scripts/set-career.mjs --player "Rik van de Wiel" --season 2024/2025 --games 18
//   Onbekend:     --games ?            Oude seizoenen samen:  --season eerder --games 40
//   Hele lijst:   node scripts/set-career.mjs --file seizoenen.txt
//                 met per regel:  Rik van de Wiel: 2025/2026=22, 2024/2025=18, eerder=40
// Dit seizoen telt de app zelf uit de opstellingen; niet invullen.
import { todayNL } from '../js/lib/util.js';
import { norm } from '../js/lib/teams.js';
import { beforeOf } from '../js/lib/milestones.js';
import { loadAll, writeJson, parseArgs } from './lib/io.mjs';
import { validateData } from './lib/validate-data.mjs';
import fs from 'node:fs';

const a = parseArgs(process.argv.slice(2));
const fail = (m) => { console.error(`✗ ${m}`); process.exit(1); };
const data = loadAll();
if (!data.career) fail('data/career.json ontbreekt');
const career = structuredClone(data.career);

const entries = [];
if (a.file) {
  for (const [i, line] of fs.readFileSync(a.file, 'utf8').split(/\r?\n/).entries()) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const m = line.match(/^([^:]+):(.*)$/);
    if (!m) fail(`regel ${i + 1}: verwacht "Naam: 2025/2026=22, 2024/2025=18"`);
    for (const part of m[2].split(',').map((x) => x.trim()).filter(Boolean)) {
      const pm = part.match(/^(\S+)\s*=\s*(\S*)$/);
      if (!pm) fail(`regel ${i + 1}: "${part}" begrijp ik niet (seizoen=aantal)`);
      entries.push([m[1].trim(), pm[1], pm[2]]);
    }
  }
} else if (a.player && a.season && a.games !== undefined) entries.push([a.player, a.season, String(a.games)]);
else fail('gebruik --player "Naam" --season JJJJ/JJJJ --games N, of --file <bestand>');

const changes = [];
for (const [who, season, raw] of entries) {
  const name = Object.keys(career.players).find((n) => norm(n) === norm(who));
  if (!name) fail(`${who} staat niet in data/career.json (eerst in de selectie zetten)`);
  const games = raw === '' || raw === '?' || raw === true || raw === 'true' ? null : Number(raw);
  if (games !== null && !(Number.isInteger(games) && games >= 0)) fail(`${name}: "${raw}" is geen aantal`);
  const p = career.players[name];
  p.seasons = { ...(p.seasons || {}), [season]: games };
  if (p.before != null) { changes.push(`${name}: los totaal ${p.before} vervalt (nu per seizoen)`); }
  p.before = null;
  changes.push(`${name}: ${season} = ${games ?? 'onbekend'}`);
}
for (const n of new Set(entries.map(([w]) => Object.keys(career.players).find((x) => norm(x) === norm(w))))) {
  const b = beforeOf(career.players[n]);
  changes.push(`  → ${n}: eerdere seizoenen samen ${b ?? 'nog onbekend (niet elk seizoen ingevuld)'}`);
}
const v = validateData({ ...data, career }, { today: todayNL() });
changes.forEach((c) => console.log(c));
if (v.errors.length) { v.errors.forEach((e) => console.error(`✗ ${e}`)); process.exit(1); }
if (!a.apply) { console.log('Controle gelukt. Voeg --apply toe om op te slaan.'); process.exit(0); }
writeJson('career.json', career);
console.log('Opgeslagen in data/career.json.');
