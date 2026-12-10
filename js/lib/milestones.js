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

/** Seizoenslabel "2024/2025" (of een vrij label als "eerder" voor een optelling van oude seizoenen). */
export const SEASON_RE = /^\d{4}\/\d{4}$/;

/**
 * Wedstrijden vóór dit seizoen. Met `seasons` (per seizoen) is het de som, maar alleen als elk seizoen bekend is;
 * anders `before` (één getal). null = onbekend.
 */
export function beforeOf(entry) {
  const vals = Object.values(entry?.seasons || {});
  if (vals.length) return vals.some((v) => v == null) ? null : vals.reduce((a, b) => a + b, 0);
  return entry?.before ?? null;
}

/** Seizoenen nieuw → oud, vrije labels (bijv. "eerder") achteraan. */
export function seasonOrder(labels) {
  return [...new Set(labels)].sort((a, b) => (SEASON_RE.test(b) - SEASON_RE.test(a)) || b.localeCompare(a));
}

/**
 * Rijen voor de pagina /aantalwedstrijden.
 * @returns {{photo, seasons, name, nr, before, season, starts, subIns, min, total, next, toGo, reachMatch}[]}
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
    const before = beforeOf(base[r.name]);
    const total = before == null ? null : before + season;
    const next = total == null ? null : nextMilestone(total);
    const toGo = next == null ? null : next - total;
    return {
      photo: base[r.name]?.photo ?? null, seasons: { ...(base[r.name]?.seasons || {}) },
      name: r.name, nr: r.nr ?? null, before, season,
      starts: apps.filter((a) => a.role === 'basis').length, subIns: apps.filter((a) => a.role !== 'basis').length,
      min: p ? playedIsMinimum(p) : false, total, next, toGo,
      reachMatch: toGo != null && toGo <= upcoming.length ? upcoming[toGo - 1] : null,
    };
  });
}
