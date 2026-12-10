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

test('eerdere seizoenen: som per seizoen, onbekend zodra één seizoen onbekend is', async () => {
  const { beforeOf, seasonOrder } = await import('../js/lib/milestones.js');
  assert.equal(beforeOf({ before: 12 }), 12);
  assert.equal(beforeOf({ before: null, seasons: { '2025/2026': 20, '2024/2025': 18, eerder: 40 } }), 78);
  assert.equal(beforeOf({ before: null, seasons: { '2025/2026': 20, '2024/2025': null } }), null);
  assert.equal(beforeOf(undefined), null);
  assert.deepEqual(seasonOrder(['2023/2024', 'eerder', '2025/2026', '2023/2024']), ['2025/2026', '2023/2024', 'eerder']);
  const [a] = careerRows({ career: { players: { A: { before: null, seasons: { '2025/2026': 48 } } } }, players: { t: [{ name: 'A' }] }, playerIdx: new Map([['t|a', { team: 't', name: 'A', apps: [{ date: '2026-09-01', role: 'basis' }], goals: [] }]]), matches: [], today: '2026-12-10' }, 't');
  assert.deepEqual([a.before, a.total, a.next, a.toGo, a.seasons], [48, 49, 50, 1, { '2025/2026': 48 }]);
});
