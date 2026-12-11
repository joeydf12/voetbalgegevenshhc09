// Hall of Fame (alleen via de directe link, niet in het menu), in eregalerij-stijl:
//   #/aantalwedstrijden                 plaquette per HHC-speler, bovenaan wie bijna een mijlpaal (per 50) haalt
//   #/aantalwedstrijden/seizoenen       tabel per seizoen (wedstrijden, doelpunten, gele of rode kaarten)
//   #/aantalwedstrijden/speler/<naam>   Hall of Fame-profiel; van daaruit door naar het spelersprofiel van de app
import { html, fmtDate } from '../lib/util.js';
import { careerRows, seasonOrder, STEP, NEAR } from '../lib/milestones.js';
import { empty } from './ui.js';
import { playerHref } from './club.js';

const initials = (name) => name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).slice(0, 2).join('') || name[0];
const short = (s) => (/^\d{4}\/\d{4}$/.test(s) ? `${s.slice(2, 4)}/${s.slice(7)}` : s);
const long = (s) => (/^\d{4}\/\d{4}$/.test(s) ? `${s.slice(0, 4)}/${s.slice(7)}` : 'Eerdere seizoenen');
const pic = (r) => (r.photo
  ? html`<img class="ph" src="${r.photo}" alt="Pasfoto ${r.name}" loading="lazy">`
  : html`<span class="ph noimg" aria-hidden="true" title="Nog geen pasfoto">${initials(r.name)}</span>`);
export const hofHref = (name) => `#/aantalwedstrijden/speler/${encodeURIComponent(name)}`;
const reachedOf = (r) => (r.total != null && r.total >= STEP ? Math.floor(r.total / STEP) * STEP : null);
const plus = (b) => (b ? '+' : '');
/** Totaal: exact als alles bekend is (met + als dit seizoen minstens is), anders voorlopig "ondergrens+". */
const tot = (exact, low, min) => (exact != null ? `${exact}${plus(min)}` : `${low}+`);
const sortVal = (exact, low) => exact ?? low;

function load(ctx) {
  const team = ctx.meta.ownTeam;
  const rows = careerRows(ctx, team).sort((a, b) => sortVal(b.total, b.totalLow) - sortVal(a.total, a.totalLow) || b.season - a.season || a.name.localeCompare(b.name, 'nl'));
  const opp = (m) => (m.home === team ? m.away : m.home);
  const when = (r) => (r.reachMatch ? html`<a href="#/match/${r.reachMatch.id}">${fmtDate(r.reachMatch.date)}</a> ${r.reachMatch.home === team ? 'thuis' : 'uit'} tegen ${ctx.tm.get(opp(r.reachMatch)).name}` : 'volgend seizoen');
  return { team, rows, when };
}
const head = (sub) => html`<header><span class="orn">✦ ✦ ✦</span><h1>Hall of Fame</h1><p>${sub}</p></header>`;
const tabs = (on) => html`<nav class="hof-tabs" aria-label="Hall of Fame"><a href="#/aantalwedstrijden" class="${on === 'galerij' ? 'on' : ''}">Eregalerij</a><a href="#/aantalwedstrijden/seizoenen" class="${on === 'seizoenen' ? 'on' : ''}">Per seizoen</a></nav>`;

// ---------- Eregalerij ----------
export function gamesPage(ctx) {
  const { rows, when } = load(ctx);
  const missing = rows.filter((r) => r.total == null).length;
  const near = rows.filter((r) => r.toGo != null && r.toGo <= NEAR).sort((a, b) => a.toGo - b.toGo || b.next - a.next);
  return html`<div class="hof">
    ${head("HHC '09 · Eregalerij")}${tabs('galerij')}
    <section class="alert" role="status"><h2>Op de drempel van de geschiedenis</h2>${near.length
      ? html`<ul>${near.map((r) => html`<li><a href="${hofHref(r.name)}"><b>${r.name}</b></a> nog <b>${r.toGo}</b> tot de <b>${r.next}e</b> <small>vroegst ${when(r)}</small></li>`)}</ul>`
      : html`<p>Niemand zit binnen ${NEAR} wedstrijden van een mijlpaal${missing ? ' (of het totaal is nog niet bekend)' : ''}.</p>`}</section>
    ${rows.length ? html`<ol class="grid">${rows.map((r) => {
      const reached = reachedOf(r);
      return html`<li><a href="${hofHref(r.name)}">
        <div class="frame">${pic(r)}</div>
        ${reached ? html`<span class="seal" title="Mijlpaal gehaald">${reached}</span>` : ''}
        <h3>${r.name}</h3>
        <div class="big">${tot(r.total, r.totalLow)}</div><small>wedstrijden${r.total == null ? ' · voorlopig' : ''}</small>
        <p class="ss">${r.season}${plus(r.min)} dit seizoen${r.toGo != null ? ` · nog ${r.toGo} tot ${r.next}` : ''}</p></a></li>`;
    })}</ol>` : empty('Nog geen selectie bekend.')}
    <p class="how">Dit seizoen = competitiewedstrijden in de basis of ingevallen (opstellingen Voetbal.nl; + = minstens). Totaal = eerdere seizoenen + dit seizoen. Mijlpalen per ${STEP}. Vroegst = als hij vanaf nu elke wedstrijd speelt.${missing ? ` Van ${missing} speler(s) zijn nog niet alle eerdere seizoenen bekend: hun totaal is voorlopig (+ = minstens) en mijlpalen volgen zodra alles er is.` : ''}</p>
  </div>`;
}

// ---------- Per seizoen ----------
const KINDS = {
  wedstrijden: { key: 'games', label: 'Wedstrijden', now: (r) => [r.season, r.min], total: (r) => r.total, low: (r) => r.totalLow, from: 'opstellingen van Voetbal.nl' },
  doelpunten: { key: 'goals', label: 'Doelpunten', now: (r) => [r.goalsSeason, r.goalsMin], total: (r) => r.goalsTotal, low: (r) => r.goalsLow, from: 'doelpunten uit de verslagen' },
  geel: { key: 'yellow', label: 'Gele kaarten', now: (r) => [r.yellowSeason, r.cardsMin], total: (r) => r.yellowTotal, low: (r) => r.yellowLow, from: 'kaarten uit de opstellingen' },
  rood: { key: 'red', label: 'Rode kaarten', now: (r) => [r.redSeason, r.cardsMin], total: (r) => r.redTotal, low: (r) => r.redLow, from: 'kaarten uit de opstellingen; 2x geel in één wedstrijd = rood' },
};
export function seasonsPage(ctx, params) {
  const { rows } = load(ctx);
  const kind = KINDS[params?.get('k')] ? params.get('k') : 'wedstrijden';
  const K = KINDS[kind];
  const cols = seasonOrder(rows.flatMap((r) => Object.keys(r.seasons)));
  const sorted = [...rows].sort((a, b) => sortVal(K.total(b), K.low(b)) - sortVal(K.total(a), K.low(a)) || K.now(b)[0] - K.now(a)[0] || a.name.localeCompare(b.name, 'nl'));
  const cell = (r, c) => {
    if (!(c in r.seasons)) return html`<td class="unk" data-v="-1">–</td>`;
    const n = r.seasons[c]?.[K.key];
    return n == null ? html`<td class="unk" data-v="-1">?</td>` : html`<td data-v="${n}">${n}</td>`;
  };
  const anyMin = rows.some((r) => K.now(r)[1]);
  return html`<div class="hof">
    ${head("HHC '09 · Per seizoen")}${tabs('seizoenen')}
    <nav class="hof-kind" aria-label="Wat tonen">${Object.entries(KINDS).map(([k, x]) => html`<a href="#/aantalwedstrijden/seizoenen${k === 'wedstrijden' ? '' : `?k=${k}`}" class="${k === kind ? 'on' : ''}">${x.label}</a>`)}</nav>
    ${rows.length ? html`<section class="seasons"><div class="tw"><table class="sortable"><thead><tr><th>Speler</th>
        <th data-type="num" title="${ctx.meta.season}, uit de app">${short(ctx.meta.season)}</th>${cols.map((c) => html`<th data-type="num">${short(c)}</th>`)}<th data-type="num" aria-sort="descending">Totaal</th></tr></thead>
      <tbody>${sorted.map((r) => { const [n, min] = K.now(r); const t = K.total(r); return html`<tr><th scope="row"><a href="${hofHref(r.name)}">${r.name}</a></th><td data-v="${n}">${n}${plus(min)}</td>${cols.map((c) => cell(r, c))}<td data-v="${sortVal(t, K.low(r))}"><b>${tot(t, K.low(r), min)}</b></td></tr>`; })}</tbody></table></div></section>` : empty('Nog geen selectie bekend.')}
    <p class="how">– = nog niet ingevuld, ? = onbekend; het totaal staat er pas als elk ingevuld seizoen bekend is. ${short(ctx.meta.season)} komt uit de app (${K.from}, alleen competitie)${anyMin ? '; + = minstens, niet alles is bekend' : ''}. Eerdere seizoenen: Sportlink, wedstrijden met speeltijd in competitie en beker${K.key === 'goals' ? '; doelpunten registreert Sportlink niet' : ''}.</p>
  </div>`;
}

// ---------- Hall of Fame-profiel ----------
export function hofPlayerPage(ctx, name) {
  const { team, rows, when } = load(ctx);
  const r = rows.find((x) => x.name === name);
  if (!r) return html`<div class="hof">${head('Speler niet gevonden')}<p class="how"><a href="#/aantalwedstrijden">Terug naar de eregalerij</a></p></div>`;
  const rank = r.total == null ? null : rows.filter((x) => x.total != null && x.total > r.total).length + 1;
  const reached = reachedOf(r);
  const prev = r.next != null ? r.next - STEP : null;
  const pct = r.total != null ? Math.round(((r.total - prev) / STEP) * 100) : 0;
  const cols = seasonOrder(Object.keys(r.seasons));
  const v = (n) => (n == null ? html`<span class="unk">?</span>` : n);
  return html`<div class="hof hof-profile">
    <header><span class="orn">✦ ✦ ✦</span><p>Hall of Fame${rank ? html` · nr. ${rank}` : ''}</p></header>
    <div class="plaque">
      <div class="frame big-frame">${pic(r)}</div>
      ${reached ? html`<span class="seal">${reached}</span>` : ''}
      <h1>${r.name}</h1>${r.nr != null ? html`<p class="nr">Rugnummer ${r.nr}</p>` : ''}
      <div class="duo">
        <div><span class="big">${tot(r.total, r.totalLow)}</span><small>wedstrijden</small></div>
        <div><span class="big">${tot(r.goalsTotal, r.goalsLow, r.goalsMin)}</span><small>doelpunten</small></div>
      </div>
      <p class="cards"><span class="yc" aria-hidden="true"></span> ${tot(r.yellowTotal, r.yellowLow, r.cardsMin)} geel <span class="rc" aria-hidden="true"></span> ${tot(r.redTotal, r.redLow, r.cardsMin)} rood</p>
      ${r.total != null
        ? html`<div class="bar" role="progressbar" aria-valuemin="${prev}" aria-valuemax="${r.next}" aria-valuenow="${r.total}" aria-label="Op weg naar ${r.next}"><i style="width:${pct}%"></i></div>
          <p class="ss">Nog <b>${r.toGo}</b> tot de <b>${r.next}e</b> wedstrijd · vroegst ${when(r)}</p>`
        : html`<p class="ss">Voorlopig totaal (+ = minstens): seizoenen vóór 2023/24 volgen nog. Mijlpalen tellen pas als alles bekend is.</p>`}
    </div>
    <section class="seasons"><h2>Loopbaan bij HHC '09</h2>
      <div class="tw"><table><thead><tr><th>Seizoen</th><th>Wed.</th><th>Goals</th><th title="Gele kaarten"><span class="yc"></span><span class="sr">Geel</span></th><th title="Rode kaarten"><span class="rc"></span><span class="sr">Rood</span></th></tr></thead><tbody>
        <tr class="cur"><th scope="row">${long(ctx.meta.season)} <small>(nu)</small></th><td>${r.season}${plus(r.min)}</td><td>${r.goalsSeason}${plus(r.goalsMin)}</td><td>${r.yellowSeason}${plus(r.cardsMin)}</td><td>${r.redSeason}${plus(r.cardsMin)}</td></tr>
        ${cols.map((c) => html`<tr><th scope="row">${long(c)}</th><td>${v(r.seasons[c]?.games)}</td><td>${v(r.seasons[c]?.goals)}</td><td>${v(r.seasons[c]?.yellow)}</td><td>${v(r.seasons[c]?.red)}</td></tr>`)}
        ${cols.length ? '' : html`<tr><td colspan="5" class="unk">Eerdere seizoenen nog niet ingevuld.</td></tr>`}
        <tr class="sum"><th scope="row">Totaal</th><td>${tot(r.total, r.totalLow, r.min)}</td><td>${tot(r.goalsTotal, r.goalsLow, r.goalsMin)}</td><td>${tot(r.yellowTotal, r.yellowLow, r.cardsMin)}</td><td>${tot(r.redTotal, r.redLow, r.cardsMin)}</td></tr>
      </tbody></table></div></section>
    <p class="cta"><a class="gold-btn" href="${playerHref(team, r.name)}">Naar het spelersprofiel in de app →</a></p>
    <p class="how">${long(ctx.meta.season)} komt uit de app (opstellingen en verslagen; + = minstens). Basis/ingevallen dit seizoen: ${r.starts}/${r.subIns}. Eerdere seizoenen: Sportlink (wedstrijden met speeltijd, competitie + beker; doelpunten registreert Sportlink niet).</p>
  </div>`;
}
