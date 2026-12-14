import test from 'node:test';
import assert from 'node:assert/strict';
import { nextMilestone, careerRows } from '../js/lib/milestones.js';

test('mijlpaal: eerstvolgende veelvoud van 50', () => {
  assert.equal(nextMilestone(0), 50);
  assert.equal(nextMilestone(49), 50);
  assert.equal(nextMilestone(50), 100);
  assert.equal(nextMilestone(97), 100);
});

test('aantal wedstrijden: eerder + dit seizoen, mijlpaal en vroegste wedstrijd', () => {
  const players = { t: [{ name: 'A', nr: 9 }, { name: 'B', nr: 4 }] };
  const playerIdx = new Map([['t|a', { team: 't', name: 'A', apps: [{ matchId: 'm1', date: '2026-09-01', role: 'basis' }, { matchId: 'm2', date: '2026-09-08', role: 'wissel' }], goals: [] }]]);
  const matches = [
    { id: 'm3', home: 't', away: 'x', date: '2026-12-01', status: 'scheduled', evidence: [] },
    { id: 'm4', home: 'y', away: 't', date: '2026-12-08', status: 'scheduled', evidence: [] },
    { id: 'm5', home: 't', away: 'z', date: '2026-11-29', status: 'afgelast', evidence: [] },
  ];
  const career = { seasonStart: '2026-08-01', players: { A: { before: 96 }, B: { before: null } } };
  const [a, b] = careerRows({ career, players, playerIdx, matches, today: '2026-11-29' }, 't');
  assert.deepEqual([a.season, a.starts, a.subIns, a.total, a.next, a.toGo, a.reachMatch.id], [2, 1, 1, 98, 100, 2, 'm4']);
  assert.deepEqual([b.season, b.total, b.next, b.reachMatch], [0, null, null, null]);
});

test('aantal wedstrijden: pasfoto uit career.json, anders null', () => {
  const players = { t: [{ name: 'A' }, { name: 'B' }] };
  const career = { players: { A: { before: 10, photo: 'assets/spelers/a.jpg' }, B: { before: null } } };
  const [a, b] = careerRows({ career, players, playerIdx: new Map(), matches: [], today: '2026-12-10' }, 't');
  assert.equal(a.photo, 'assets/spelers/a.jpg');
  assert.equal(b.photo, null);
});

test('eerdere seizoenen: wedstrijden en doelpunten per seizoen, onbekend zodra één seizoen onbekend is', async () => {
  const { sumOf, beforeOf, seasonOrder } = await import('../js/lib/milestones.js');
  assert.equal(beforeOf({ before: 12 }), 12);
  const e = { before: null, seasons: { '2025/2026': { games: 20, goals: 3 }, '2024/2025': { games: 18, goals: 1 }, eerder: { games: 40, goals: null } } };
  assert.equal(sumOf(e, 'games'), 78);
  assert.equal(sumOf(e, 'goals'), null);
  assert.equal(sumOf({ seasons: { '2025/2026': { games: 20, goals: null } } }, 'games'), 20);
  assert.equal(sumOf({ before: 12 }, 'goals'), null);
  assert.equal(beforeOf(undefined), null);
  assert.deepEqual(seasonOrder(['2023/2024', 'eerder', '2025/2026', '2023/2024']), ['2025/2026', '2023/2024', 'eerder']);
  const players = { t: [{ name: 'A' }] };
  const playerIdx = new Map([['t|a', { team: 't', name: 'A', apps: [{ matchId: 'm1', date: '2026-09-01', role: 'basis' }], goals: [{ matchId: 'm1', date: '2026-09-01' }] }]]);
  const matches = [{ id: 'm1', home: 't', away: 'x', date: '2026-09-01', status: 'played', evidence: [{ source: 'voetbalnl', home: 2, away: 0 }] }];
  const reports = [{ matchId: 'm1', goals: [{ team: 't', player: 'A' }, { team: 't', player: null }] }];
  const career = { seasonStart: '2026-08-01', players: { A: { before: null, seasons: { '2025/2026': { games: 48, goals: 7 } } } } };
  const [a] = careerRows({ career, players, playerIdx, matches, reports, today: '2026-12-10' }, 't');
  assert.deepEqual([a.before, a.total, a.next, a.toGo, a.goalsSeason, a.goalsBefore, a.goalsTotal], [48, 49, 50, 1, 1, 7, 8]);
  assert.equal(a.goalsMin, true, 'één HHC-doelpunt zonder maker');
});

test('kaarten: dit seizoen uit de opstellingen, minstens als een opstelling ontbreekt', () => {
  const players = { t: [{ name: 'A' }] };
  const playerIdx = new Map([['t|a', { team: 't', name: 'A', apps: [{ matchId: 'm1', date: '2026-09-01', role: 'basis', yellow: 1, red: 0 }, { matchId: 'm2', date: '2026-09-08', role: 'basis', yellow: 2, red: 1 }], goals: [] }]]);
  const ev = [{ source: 'voetbalnl', home: 1, away: 0 }];
  const matches = [{ id: 'm1', home: 't', away: 'x', date: '2026-09-01', evidence: ev }, { id: 'm2', home: 't', away: 'y', date: '2026-09-08', evidence: ev }, { id: 'm3', home: 't', away: 'z', date: '2026-09-15', evidence: ev }];
  const lineups = [{ matchId: 'm1', home: { team: 't' }, away: { team: 'x' } }, { matchId: 'm2', home: { team: 't' }, away: { team: 'y' } }];
  const career = { seasonStart: '2026-08-01', players: { A: { before: null, seasons: { '2025/2026': { games: 20, goals: 1, yellow: 4, red: null } } } } };
  const [a] = careerRows({ career, players, playerIdx, matches, reports: [], lineups, today: '2026-12-10' }, 't');
  assert.deepEqual([a.yellowSeason, a.redSeason, a.yellowTotal, a.redTotal, a.cardsMin], [1, 1, 5, null, true]);
});

test('voorlopig totaal: som van bekende seizoenen + dit seizoen, ook als "eerder" onbekend is', () => {
  const players = { t: [{ name: 'A' }] };
  const playerIdx = new Map([['t|a', { team: 't', name: 'A', apps: [{ matchId: 'm1', date: '2026-09-01', role: 'basis', yellow: 1, red: 0 }], goals: [] }]]);
  const career = { seasonStart: '2026-08-01', players: { A: { before: null, seasons: { '2025/2026': { games: 16, goals: null, yellow: 2, red: 0 }, eerder: { games: null, goals: null, yellow: null, red: null } } } } };
  const [a] = careerRows({ career, players, playerIdx, matches: [], reports: [], lineups: [], today: '2026-12-10' }, 't');
  assert.deepEqual([a.total, a.totalLow, a.next, a.goalsLow, a.yellowLow, a.redLow], [null, 17, null, 0, 3, 0]);
});

test('Hall of Fame: huidige selectie = speelde dit seizoen, de rest (ook oud-spelers) in het archief', () => {
  const players = { t: [{ name: 'A' }, { name: 'B' }] };
  const playerIdx = new Map([['t|a', { team: 't', name: 'A', apps: [{ matchId: 'm1', date: '2026-09-01', role: 'basis' }], goals: [] }]]);
  const career = { seasonStart: '2026-08-01', players: {
    A: { before: null, seasons: { '2025/2026': { games: 10, goals: null, yellow: 0, red: 0 } } },
    B: { before: null, seasons: {} },
    C: { archive: true, before: null, seasons: { '2012/2013': { games: 20, goals: null, yellow: 3, red: 0 } } },
  } };
  const rows = careerRows({ career, players, playerIdx, matches: [], today: '2026-12-10' }, 't');
  const by = Object.fromEntries(rows.map((r) => [r.name, r]));
  assert.deepEqual([by.A.current, by.B.current, by.C.current], [true, false, false]);
  assert.deepEqual([by.A.inRoster, by.B.inRoster, by.C.inRoster], [true, true, false]);
  assert.deepEqual([by.C.season, by.C.total, by.C.yellowTotal], [0, 20, 3]);
});

test('Hall of Fame: bekerwedstrijden dit seizoen (Sportlink) tellen mee, ook voor een oud-speler', () => {
  const players = { t: [{ name: 'A' }] };
  const playerIdx = new Map([['t|a', { team: 't', name: 'A', apps: [{ matchId: 'm1', date: '2026-09-01', role: 'basis', yellow: 1 }], goals: [] }]]);
  const career = { seasonStart: '2026-08-01', cup: { season: '2026/2027', asOf: '2026-12-14', players: { A: { games: 2, yellow: 1, red: 0 }, C: { games: 1, yellow: 0, red: 0 } } }, players: {
    A: { before: null, seasons: {} }, C: { archive: true, before: null, seasons: {} } } };
  const by = Object.fromEntries(careerRows({ career, players, playerIdx, matches: [], today: '2026-12-14' }, 't').map((r) => [r.name, r]));
  assert.deepEqual([by.A.season, by.A.cupGames, by.A.yellowSeason, by.A.current], [3, 2, 2, true]);
  assert.deepEqual([by.C.season, by.C.current, by.C.inRoster], [1, true, false]);
});
