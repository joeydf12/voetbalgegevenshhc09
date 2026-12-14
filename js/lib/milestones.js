// Hall of Fame: wedstrijden en doelpunten per HHC-speler (eerdere seizoenen uit data/career.json + dit seizoen uit de app).
import { resolveResult } from './matches.js';
import { playedCount, playedIsMinimum } from './insights.js';
import { norm } from './teams.js';

export const STEP = 50;
/** "Bijna een mijlpaal": zoveel wedstrijden of minder te gaan. */
export const NEAR = 5;

/** Eerstvolgende mijlpaal boven n (50, 100, 150, ...); bij precies op een mijlpaal: de volgende. */
export function nextMilestone(n, step = STEP) {
  return (Math.floor(n / step) + 1) * step;
}

/** Seizoenslabel "2024/2025" (of "eerder" voor een optelling van oude seizoenen). */
export const SEASON_RE = /^\d{4}\/\d{4}$/;

/** Wat je per eerder seizoen invult. */
export const KEYS = ['games', 'goals', 'yellow', 'red'];

/**
 * Som van `key` ('games', 'goals', 'yellow' of 'red') over de eerdere seizoenen; null zodra één seizoen onbekend is.
 * Zonder seizoenen: voor wedstrijden het losse getal `before`, de rest onbekend.
 */
export function sumOf(entry, key) {
  const vals = Object.values(entry?.seasons || {}).map((v) => v?.[key] ?? null);
  if (vals.length) return vals.some((v) => v == null) ? null : vals.reduce((a, b) => a + b, 0);
  return key === 'games' ? entry?.before ?? null : null;
}
export const beforeOf = (entry) => sumOf(entry, 'games');
/** Som van alleen de bekende eerdere seizoenen (ondergrens; voor een voorlopig totaal "minstens"). */
export function knownSum(entry, key) {
  const vals = Object.values(entry?.seasons || {}).map((v) => v?.[key]).filter((v) => v != null);
  if (!Object.keys(entry?.seasons || {}).length && key === 'games') return entry?.before ?? 0;
  return vals.reduce((a, b) => a + b, 0);
}

/** Kaarten: dit seizoen (zelfde telling als de app: 2x geel in één wedstrijd = rood), eerder en totaal. */
function cardsOf(e, apps, cup) {
  const yellowSeason = apps.filter((a) => a.yellow === 1).length + (cup?.yellow ?? 0);
  const redSeason = apps.filter((a) => a.red).length + (cup?.red ?? 0);
  const yellowBefore = sumOf(e, 'yellow'); const redBefore = sumOf(e, 'red');
  return {
    yellowSeason, redSeason, yellowBefore, redBefore,
    yellowLow: knownSum(e, 'yellow') + yellowSeason, redLow: knownSum(e, 'red') + redSeason,
    yellowTotal: yellowBefore == null ? null : yellowBefore + yellowSeason, redTotal: redBefore == null ? null : redBefore + redSeason,
  };
}

/** Seizoenen nieuw → oud, "eerder" achteraan. */
export function seasonOrder(labels) {
  return [...new Set(labels)].sort((a, b) => (SEASON_RE.test(b) - SEASON_RE.test(a)) || b.localeCompare(a));
}

/**
 * Rijen voor de Hall of Fame.
 * goalsMin = dit seizoen zijn niet alle HHC-doelpunten aan een maker gekoppeld, dus "minstens".
 * cardsMin = van een gespeelde HHC-wedstrijd ontbreekt de (volledige) opstelling, dus kaarten "minstens".
 */
export function careerRows({ career, players, playerIdx, matches, reports, lineups, today }, team) {
  const roster = players?.[team] || [];
  const base = career?.players || {};
  const since = career?.seasonStart ?? '0000-00-00';
  const own = matches.filter((m) => (m.home === team || m.away === team) && m.date >= since);
  // Komende wedstrijden van de ploeg (afgelaste tellen niet: datum onbekend).
  const upcoming = own
    .filter((m) => resolveResult(m).state !== 'ok' && m.status !== 'afgelast' && m.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  // Dekking doelpunten dit seizoen: HHC-doelpunten volgens de uitslagen tegen doelpunten met een bekende maker.
  const rep = new Map((reports || []).map((r) => [r.matchId, r]));
  let teamGoals = 0; let named = 0;
  for (const m of own) {
    const res = resolveResult(m);
    if (res.state !== 'ok') continue;
    teamGoals += m.home === team ? res.home : res.away;
    named += (rep.get(m.id)?.goals || []).filter((g) => g.team === team && g.player).length;
  }
  const goalsMin = named < teamGoals;
  const sideOf = new Map((lineups || []).map((l) => [l.matchId, l.home?.team === team ? l.home : l.away?.team === team ? l.away : null]));
  const cardsMin = own.some((m) => resolveResult(m).state === 'ok' && (() => { const sd = sideOf.get(m.id); return !sd || sd.missing || sd.incomplete; })());
  // Oud-spelers (archive: true) staan alleen in career.json, niet in de selectie.
  const archived = Object.entries(base).filter(([n, e]) => e?.archive && !roster.some((r) => r.name === n)).map(([name]) => ({ name, nr: null, archive: true }));
  return [...roster, ...archived].map((r) => {
    const p = r.archive ? null : [...playerIdx.values()].find((x) => x.team === team && norm(x.name) === norm(r.name));
    const apps = (p?.apps || []).filter((a) => !a.date || a.date >= since);
    const goals = (p?.goals || []).filter((g) => !g.date || g.date >= since);
    // Beker dit seizoen (Sportlink; de app kent alleen competitie).
    const cup = career?.cup?.players?.[r.name] ?? null;
    const cupGames = cup?.games ?? 0;
    const season = (p ? playedCount({ ...p, apps, goals }) : 0) + cupGames;
    const e = base[r.name];
    const before = sumOf(e, 'games');
    const goalsBefore = sumOf(e, 'goals');
    const total = before == null ? null : before + season;
    const next = total == null ? null : nextMilestone(total);
    const toGo = next == null ? null : next - total;
    return {
      photo: e?.photo ?? null, seasons: structuredClone(e?.seasons || {}),
      name: r.name, nr: r.nr ?? null, before, season,
      // Huidige selectie = speelde dit seizoen (basis of ingevallen); de rest staat in het archief.
      current: season > 0, inRoster: !r.archive,
      starts: apps.filter((a) => a.role === 'basis').length, subIns: apps.filter((a) => a.role !== 'basis').length,
      min: p ? playedIsMinimum(p) : false, total, next, toGo,
      ...cardsOf(e, apps, cup), cardsMin, cupGames,
      goalsSeason: goals.length, goalsMin, goalsBefore, goalsTotal: goalsBefore == null ? null : goalsBefore + goals.length,
      totalLow: knownSum(e, 'games') + season, goalsLow: knownSum(e, 'goals') + goals.length,
      reachMatch: toGo != null && toGo <= upcoming.length ? upcoming[toGo - 1] : null,
    };
  });
}
