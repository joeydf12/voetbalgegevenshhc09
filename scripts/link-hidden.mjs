#!/usr/bin/env node
// Koppelt afgeschermde rugnummers (Voetbal.nl) aan namen en vult ze in alle opstellingen in.
// Bronnen voor een koppeling ploeg+nummer -> naam:
//  1. al gekoppelde spelers (nameSource) en handmatige koppelingen in data/number-links.json;
//  2. een doelpunt in een verslag van een speler die niet op naam in de opstelling staat,
//     terwijl er van zijn ploeg precies één afgeschermde speler in die wedstrijd stond.
// Een afgeschermde speler heeft die instelling voor alle wedstrijden; wie ergens op naam staat, is
// dus nooit de afgeschermde. Tegenstrijdige koppelingen worden gemeld en niet ingevuld.
// Gebruik: node scripts/link-hidden.mjs [--apply]
import fs from 'node:fs';
import path from 'node:path';
import { norm } from '../js/lib/teams.js';
import { loadAll, ROOT, parseArgs } from './lib/io.mjs';

const args = parseArgs(process.argv.slice(2));
const d = loadAll();
const DATA = path.join(ROOT, 'data');
const manual = fs.existsSync(path.join(DATA, 'number-links.json')) ? JSON.parse(fs.readFileSync(path.join(DATA, 'number-links.json'), 'utf8')) : { links: [] };
const resolve = (team, name) => { const p = (d.players[team] || []).find((x) => [x.name, ...(x.aliases || [])].some((a) => norm(a) === norm(name))); return p ? p.name : name; };
const parts = (l) => [l, l.restant].filter(Boolean);
const sides = (l) => ['home', 'away'].map((k) => l[k]).filter((s) => s && !s.missing);

// Wie staat ergens op naam (zichtbaar op Voetbal.nl, dus nooit afgeschermd)?
const visible = new Set();
for (const l of d.lineups) for (const L of parts(l)) for (const s of sides(L)) for (const p of [...s.starters, ...s.subs]) if (p.name && !p.nameSource) visible.add(`${s.team}|${norm(p.name)}`);

const links = new Map(); // team#nr -> {name, source}
const conflicts = [];
const add = (team, nr, name, source) => {
  const k = `${team}#${nr}`; const n = resolve(team, name);
  if (visible.has(`${team}|${norm(n)}`)) { conflicts.push(`${k}: ${n} staat elders op naam, kan niet de afgeschermde zijn (${source})`); return; }
  const e = links.get(k);
  if (!e) links.set(k, { name: n, source });
  else if (e.name !== n) conflicts.push(`${k}: ${e.name} (${e.source}) of ${n} (${source})?`);
};
for (const m of manual.links) add(m.team, m.nr, m.name, m.source);
for (const l of d.lineups) for (const L of parts(l)) for (const s of sides(L)) for (const p of [...s.starters, ...s.subs]) if (p.nameSource) add(s.team, p.nr, p.name, p.nameSource);
for (const r of d.reports) {
  const l = d.lineups.find((x) => x.matchId === r.matchId); if (!l) continue;
  for (const g of r.goals) {
    if (!g.player || g.og) continue;
    const s = [l.home, l.away].find((x) => x.team === g.playerTeam); if (!s || s.missing) continue;
    const all = [...s.starters, ...s.subs];
    const n = resolve(g.playerTeam, g.player);
    if (all.some((p) => p.name && resolve(s.team, p.name) === n)) continue;
    const hid = all.filter((p) => p.hidden && (s.starters.includes(p) || p.in));
    if (hid.length === 1) add(s.team, hid[0].nr, n, `doelpunt in ${r.matchId} (${r.source.name}); enige afgeschermde speler van de ploeg`);
  }
}
let filled = 0; const changed = new Set();
for (const l of d.lineups) for (const L of parts(l)) for (const s of sides(L)) for (const p of [...s.starters, ...s.subs]) {
  const e = links.get(`${s.team}#${p.nr}`);
  if (!p.hidden || !e) continue;
  if ([...s.starters, ...s.subs].some((x) => x.name === e.name)) continue;
  p.name = e.name; delete p.hidden; p.nameSource = e.source; filled++; changed.add(l.file);
}
console.log('Koppelingen:'); for (const [k, e] of links) console.log(`  ${k} = ${e.name}  (${e.source})`);
if (conflicts.length) { console.log('⚠ Niet gekoppeld (tegenstrijdig, vraag na):'); conflicts.forEach((c) => console.log('  ' + c)); }
console.log(`${filled} afgeschermde plekken in te vullen in ${changed.size} opstellingen.`);
if (!args.apply) { console.log('Controle klaar. Voeg --apply toe om op te slaan.'); process.exit(0); }
for (const l of d.lineups) if (changed.has(l.file)) { const { file, ...rest } = l; fs.writeFileSync(path.join(DATA, 'lineups', file), JSON.stringify(rest, null, 2) + '\n'); }
console.log('Opgeslagen.');
