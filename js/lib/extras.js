// Ideeën 102, 108, 113 en 120. Puur (geen DOM), getest in tests/extras.test.mjs.
// Uitgangspunt: alleen rekenen met bekende uitslagen en eerlijk zeggen waarop iets berust.
import { resolveResult } from './matches.js';
import { computeStandings } from './standings.js';
import { byDateTime } from './util.js';
import { periodOf, mainPosition, playersOfTeam } from './insights.js';

const known = (matches) => matches.filter((m) => resolveResult(m).state === 'ok');
const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

// ---------- Idee 102: voorspelling per wedstrijd ----------
const RECENT = 5; // laatste 5 wedstrijden tellen dubbel (vorm)
const SHRINK = 4; // trek kleine aantallen naar het competitiegemiddelde (alsof er 4 gemiddelde wedstrijden bij komen)
const DAMP = 0.8; // dempt uitschieters: kleine competitie, weinig wedstrijden

function poisson(lambda, maxGoals = 10) {
  const out = []; let p = Math.exp(-lambda);
  for (let k = 0; k <= maxGoals; k++) { out.push(p); p = (p * lambda) / (k + 1); }
  return out;
}

/** Gewogen doelpunten voor/tegen per wedstrijd van één ploeg (recente wedstrijden tellen dubbel). */
function weightedRates(ms, teamId) {
  const own = ms.filter((m) => m.home === teamId || m.away === teamId);
  let w = 0; let gf = 0; let ga = 0;
  own.forEach((m, i) => {
    const r = resolveResult(m);
    const weight = i >= own.length - RECENT ? 2 : 1;
    const isHome = m.home === teamId;
    w += weight; gf += weight * (isHome ? r.home : r.away); ga += weight * (isHome ? r.away : r.home);
  });
  return { w, gf, ga, n: own.length };
}

/**
 * Kans op thuiswinst / gelijk / uitwinst met een eenvoudig Poisson-model:
 * aanvals- en verdedigingskracht uit de doelpunten van dit seizoen (vorm telt dubbel),
 * plus het thuisvoordeel van deze competitie. Geeft null als er te weinig bekend is.
 */
export function predictMatch(matches, home, away, { before = null } = {}) {
  const ms = known(matches).filter((m) => !before || m.date < before).sort(byDateTime);
  if (ms.length < 6) return null;
  const hg = ms.reduce((s, m) => s + resolveResult(m).home, 0) / ms.length;
  const ag = ms.reduce((s, m) => s + resolveResult(m).away, 0) / ms.length;
  const avg = (hg + ag) / 2; // doelpunten per ploeg per wedstrijd
  const H = weightedRates(ms, home); const A = weightedRates(ms, away);
  if (!H.n || !A.n) return null;
  const strength = (x, k) => (((x[k] + SHRINK * avg) / (x.w + SHRINK)) / avg) ** DAMP;
  const lh = Math.max(0.15, hg * strength(H, 'gf') * strength(A, 'ga'));
  const la = Math.max(0.15, ag * strength(A, 'gf') * strength(H, 'ga'));
  const ph = poisson(lh); const pa = poisson(la);
  let win = 0; let draw = 0; let loss = 0; let best = { p: -1 };
  for (let i = 0; i < ph.length; i++) {
    for (let j = 0; j < pa.length; j++) {
      const p = ph[i] * pa[j];
      if (i > j) win += p; else if (i === j) draw += p; else loss += p;
      if (p > best.p) best = { p, home: i, away: j };
    }
  }
  const tot = win + draw + loss;
  const pct = [win, draw, loss].map((x) => Math.round((x / tot) * 100));
  pct[1] = 100 - pct[0] - pct[2]; // altijd precies 100
  return {
    home: pct[0], draw: pct[1], away: pct[2],
    xgHome: round(lh, 1), xgAway: round(la, 1),
    likely: { home: best.home, away: best.away },
    basis: { matches: ms.length, homeN: H.n, awayN: A.n, homeAdv: round(hg - ag, 2) },
  };
}

// ---------- Idee 108: rekenhulp kampioenschap ----------
/**
 * Wie kan nog kampioen worden (totaal of van een periode)?
 * scope: 'totaal' of een periode-id. Nog te spelen = elke wedstrijd in de scope zonder bekende uitslag
 * (ook afgelaste en ontbrekende uitslagen: die tellen als open, dat is de veilige kant).
 * "zekerBij" is een voldoende grens: met zoveel punten erbij ben je zeker, wat de rest ook doet.
 * Door onderlinge duels kan het in werkelijkheid soms met minder.
 */
export function titleMath(matches, teams, today, meta, scope = 'totaal') {
  const inScope = scope === 'totaal' ? matches : matches.filter((m) => periodOf(m, meta) === scope);
  const rows = computeStandings(inScope, teams, today);
  const open = inScope.filter((m) => resolveResult(m).state !== 'ok');
  const left = new Map(teams.map((t) => [t.id, open.filter((m) => m.home === t.id || m.away === t.id).length]));
  const list = rows.map((r) => ({ team: r.team, pts: r.pts, gd: r.gd, left: left.get(r.team), max: r.pts + 3 * left.get(r.team) }));
  const leaderPts = list[0]?.pts ?? 0;
  for (const r of list) {
    const othersMax = Math.max(...list.filter((x) => x.team !== r.team).map((x) => x.max));
    r.clinched = r.pts > othersMax;
    r.out = r.max < leaderPts;
    // Punten die r nog nodig heeft om zeker te zijn (meer dan elke ander maximaal kan halen).
    const need = othersMax + 1 - r.pts;
    r.zekerBij = r.clinched ? 0 : need <= 3 * r.left ? need : null; // null = niet op eigen kracht
    r.achter = leaderPts - r.pts;
    r.status = r.clinched ? 'zeker' : r.out ? 'kansloos' : r.zekerBij !== null ? 'eigen hand' : 'kan nog';
  }
  /** Maximum van de anderen als `team` al zijn open wedstrijden wint (onderlinge duels kosten de ander dan 3 punten). */
  const rivalsIfWinsAll = (team) => list.filter((x) => x.team !== team)
    .map((x) => ({ team: x.team, max: x.max - 3 * open.filter((m) => (m.home === team && m.away === x.team) || (m.away === team && m.home === x.team)).length }))
    .sort((a, b) => b.max - a.max);
  return { scope, rows: list, rivalsIfWinsAll, open: open.length, finished: open.length === 0, champion: open.length === 0 ? list[0]?.team ?? null : list.find((r) => r.clinched)?.team ?? null };
}

// ---------- Idee 113: punten tegen boven en onder ----------
/** Punten tegen de huidige bovenste zes en onderste zes (zonder de ploeg zelf). standRows = huidige stand. */
export function topBottom(matches, standRows, size = 6) {
  const pos = new Map(standRows.map((r, i) => [r.team, i + 1]));
  const n = standRows.length;
  const half = Math.min(size, Math.floor(n / 2));
  const blank = () => ({ n: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 });
  return standRows.map((row) => {
    const out = { team: row.team, pos: pos.get(row.team), top: blank(), bottom: blank() };
    for (const m of known(matches)) {
      if (m.home !== row.team && m.away !== row.team) continue;
      const opp = m.home === row.team ? m.away : m.home;
      const p = pos.get(opp);
      const bucket = p <= half ? out.top : p > n - half ? out.bottom : null;
      if (!bucket) continue;
      const r = resolveResult(m);
      const gf = m.home === row.team ? r.home : r.away; const ga = m.home === row.team ? r.away : r.home;
      bucket.n++; bucket.gf += gf; bucket.ga += ga;
      if (gf > ga) { bucket.w++; bucket.pts += 3; } else if (gf === ga) { bucket.d++; bucket.pts++; } else bucket.l++;
    }
    for (const b of [out.top, out.bottom]) b.ppg = b.n ? round(b.pts / b.n) : null;
    return out;
  });
}

// ---------- Idee 120: doelpunten per linie ----------
export const LINES = ['Aanvaller', 'Middenvelder', 'Verdediger', 'Keeper'];
export const LINE_LABEL = { Aanvaller: 'Aanval', Middenvelder: 'Middenveld', Verdediger: 'Verdediging', Keeper: 'Keeper', onbekend: 'Positie onbekend' };

/**
 * Doelpunten per linie: de linie is de vaste positie van de maker (meest gespeelde positie
 * in de opstellingen; "Teamspeler" telt niet). Eigen doelpunten tellen niet mee.
 * reports zijn nodig om doelpunten zonder bekende maker apart te tellen.
 */
export function goalsByLine(playerIdx, reports, teamId = null) {
  const counts = Object.fromEntries([...LINES, 'onbekend'].map((k) => [k, 0]));
  const players = teamId ? playersOfTeam(playerIdx, teamId) : [...playerIdx.values()];
  const top = Object.fromEntries([...LINES, 'onbekend'].map((k) => [k, []]));
  for (const p of players) {
    if (!p.goals.length) continue;
    const line = mainPosition(p);
    const k = LINES.includes(line) ? line : 'onbekend';
    counts[k] += p.goals.length;
    top[k].push({ name: p.name, team: p.team, goals: p.goals.length });
  }
  for (const k of Object.keys(top)) top[k].sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name, 'nl'));
  const noScorer = (reports || []).flatMap((r) => (r.goals || []).filter((g) => !g.player && !g.og && (!teamId || g.playerTeam === teamId || g.team === teamId))).length;
  const named = Object.values(counts).reduce((a, b) => a + b, 0);
  return { counts, top, named, noScorer };
}
