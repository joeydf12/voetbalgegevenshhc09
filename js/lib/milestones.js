// Mijlpalen: totaal aantal wedstrijden per speler (eerdere seizoenen + dit seizoen).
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

/**
 * Rijen voor de pagina /aantalwedstrijden.
 * @returns {{photo, name, nr, before, season, starts, subIns, min, total, next, toGo, reachMatch}[]}
 */
export function careerRows({ career, players, playerIdx, matches, today }, team) {
  const roster = players?.[team] || [];
  const base = career?.players || {};
  const since = career?.seasonStart ?? '0000-00-00';
  // Komende wedstrijden van de ploeg (afgelaste tellen niet: datum onbekend).
  const upcoming = matches
    .filter((m) => (m.home === team || m.away === team) && m.date >= since && resolveResult(m).state !== 'ok' && m.status !== 'afgelast' && m.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  return roster.map((r) => {
    const p = [...playerIdx.values()].find((x) => x.team === team && norm(x.name) === norm(r.name));
    const apps = (p?.apps || []).filter((a) => !a.date || a.date >= since);
    const season = p ? playedCount({ ...p, apps }) : 0;
    const before = base[r.name]?.before ?? null;
    const total = before == null ? null : before + season;
    const next = total == null ? null : nextMilestone(total);
    const toGo = next == null ? null : next - total;
    return {
      photo: base[r.name]?.photo ?? null,
      name: r.name, nr: r.nr ?? null, before, season,
      starts: apps.filter((a) => a.role === 'basis').length, subIns: apps.filter((a) => a.role !== 'basis').length,
      min: p ? playedIsMinimum(p) : false, total, next, toGo,
      reachMatch: toGo != null && toGo <= upcoming.length ? upcoming[toGo - 1] : null,
    };
  });
}
