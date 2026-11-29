import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadAll } from '../scripts/lib/io.mjs';
import { computeStandings } from '../js/lib/standings.js';
import { buildPlayerIndex } from '../js/lib/insights.js';
import { resolveResult } from '../js/lib/matches.js';
import { predictMatch, titleMath, topBottom, goalsByLine } from '../js/lib/extras.js';

const data = loadAll(fileURLToPath(new URL('../data', import.meta.url)));
const today = '2026-11-28';
const stand = computeStandings(data.matches, data.teams, today);
const T = (id, name = id) => ({ id, name });
const M = (id, date, home, away, h, a) => ({ id, date, time: '14:00', home, away, status: h == null ? 'gepland' : 'gespeeld', evidence: h == null ? [] : [{ source: 'voetbalnl', home: h, away: a }] });

test('voorspelling: kansen tellen op tot 100 en sterkere ploeg is favoriet', () => {
  const p = predictMatch(data.matches, stand[0].team, stand.at(-1).team);
  assert.ok(p);
  assert.equal(p.home + p.draw + p.away, 100);
  assert.ok(p.home > p.away, 'koploper thuis tegen de laatste is favoriet');
  const q = predictMatch(data.matches, stand.at(-1).team, stand[0].team);
  assert.ok(q.away > q.home);
});

test('voorspelling: te weinig uitslagen = geen voorspelling', () => {
  const ms = [M('a', '2026-09-01', 'x', 'y', 1, 0)];
  assert.equal(predictMatch(ms, 'x', 'y'), null);
});

test('rekenhulp: kampioen zeker als niemand meer kan inhalen', () => {
  const teams = [T('a'), T('b'), T('c')];
  const ms = [
    M('1', '2026-09-01', 'a', 'b', 2, 0), M('2', '2026-09-08', 'a', 'c', 2, 0), M('3', '2026-09-15', 'b', 'a', 0, 1),
    M('4', '2026-09-22', 'c', 'a', 0, 3), M('5', '2026-09-29', 'b', 'c', null, null),
  ];
  const t = titleMath(ms, teams, '2026-09-25', {}, 'totaal');
  const a = t.rows.find((r) => r.team === 'a');
  assert.equal(a.pts, 12);
  assert.equal(a.clinched, true);
  assert.equal(t.champion, 'a');
  assert.equal(t.rows.find((r) => r.team === 'b').status, 'kansloos');
});

test('rekenhulp: open wedstrijden houden het spannend', () => {
  const teams = [T('a'), T('b')];
  const ms = [M('1', '2026-09-01', 'a', 'b', 1, 0), M('2', '2026-09-08', 'b', 'a', null, null)];
  const t = titleMath(ms, teams, '2026-09-02', {}, 'totaal');
  const a = t.rows.find((r) => r.team === 'a'); const b = t.rows.find((r) => r.team === 'b');
  assert.equal(a.clinched, false);
  assert.equal(b.out, false);
  assert.equal(a.zekerBij, 1); // b kan max 3, a heeft 3: met 1 punt erbij zeker
  assert.equal(t.champion, null);
});

test('rekenhulp: echte data, maximum klopt en periodes werken', () => {
  for (const scope of ['totaal', 1, 2, 3]) {
    const t = titleMath(data.matches, data.teams, today, data.meta, scope);
    assert.equal(t.rows.length, data.teams.length);
    for (const r of t.rows) assert.equal(r.max, r.pts + 3 * r.left);
  }
  // Periode 1 is afgelopen behalve eventuele inhaal; totaal is nog lang niet beslist.
  assert.equal(titleMath(data.matches, data.teams, today, data.meta, 'totaal').champion, null);
});

test('boven/onder: telt alleen tegen top 6 en onderste 6, samen alle wedstrijden', () => {
  const tb = topBottom(data.matches, stand);
  for (const r of tb) {
    const played = data.matches.filter((m) => (m.home === r.team || m.away === r.team) && resolveResult(m).state === 'ok').length;
    assert.equal(r.top.n + r.bottom.n, played, `${r.team}: bij 12 ploegen valt elke tegenstander in top of onder`);
  }
  const pts = tb.reduce((s, r) => s + r.top.pts + r.bottom.pts, 0);
  assert.equal(pts, stand.reduce((s, r) => s + r.pts, 0));
});

test('linies: som per linie = doelpunten met bekende maker', () => {
  const idx = buildPlayerIndex(data);
  const g = goalsByLine(idx, data.reports);
  const named = data.reports.flatMap((r) => r.goals || []).filter((x) => x.player && !x.og).length;
  assert.equal(g.named, named);
  const own = goalsByLine(idx, data.reports, data.meta.ownTeam);
  assert.ok(own.named <= g.named);
});

test('rekenhulp: onderling duel telt mee als de eigen ploeg alles wint', () => {
  const teams = [T('a'), T('b'), T('c')];
  const ms = [M('1', '2026-09-01', 'a', 'c', 0, 1), M('2', '2026-09-08', 'b', 'c', 1, 0), M('3', '2026-09-15', 'a', 'b', null, null)];
  const t = titleMath(ms, teams, '2026-09-10', {}, 'totaal');
  const b = t.rows.find((r) => r.team === 'b');
  assert.equal(b.max, 6);
  const r = t.rivalsIfWinsAll('a');
  assert.equal(r.find((x) => x.team === 'b').max, 3, 'wint a van b, dan blijft b op 3');
  assert.equal(r.find((x) => x.team === 'c').max, 3);
});
