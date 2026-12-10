// Hall of Fame (alleen via de directe link, niet in het menu), in eregalerij-stijl:
//   #/aantalwedstrijden                 plaquette per HHC-speler, bovenaan wie bijna een mijlpaal (per 50) haalt
//   #/aantalwedstrijden/seizoenen       tabel per seizoen (wedstrijden of doelpunten)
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

function load(ctx) {
  const team = ctx.meta.ownTeam;
  const rows = careerRows(ctx, team).sort((a, b) => (b.total ?? -1) - (a.total ?? -1) || b.season - a.season || a.name.localeCompare(b.name, 'nl'));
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
        <div class="big">${r.total ?? '?'}</div><small>wedstrijden</small>
        <p class="ss">${r.season}${plus(r.min)} dit seizoen${r.toGo != null ? ` · nog ${r.toGo} tot ${r.next}` : ' · eerdere seizoenen onbekend'}</p></a></li>`;
    })}</ol>` : empty('Nog geen selectie bekend.')}
    <p class="how">Dit seizoen = competitiewedstrijden in de basis of ingevallen (opstellingen Voetbal.nl; + = minstens). Totaal = eerdere seizoenen + dit seizoen. Mijlpalen per ${STEP}. Vroegst = als hij vanaf nu elke wedstrijd speelt.${missing ? ` Van ${missing} speler(s) zijn de eerdere seizoenen nog niet (helemaal) bekend.` : ''}</p>
  </div>`;
}

// ---------- Per seizoen ----------
export function seasonsPage(ctx, params) {
  const { rows } = load(ctx);
  const goals = params?.get('k') === 'doelpunten';
  const key = goals ? 'goals' : 'games';
  const cols = seasonOrder(rows.flatMap((r) => Object.keys(r.seasons)));
  const now = (r) => (goals ? html`${r.goalsSeason}${plus(r.goalsMin)}` : html`${r.season}${plus(r.min)}`);
  const total = (r) => (goals ? r.goalsTotal : r.total);
  const sorted = goals ? [...rows].sort((a, b) => (b.goalsTotal ?? -1) - (a.goalsTotal ?? -1) || b.goalsSeason - a.goalsSeason || a.name.localeCompare(b.name, 'nl')) : rows;
  const cell = (r, c) => {
    if (!(c in r.seasons)) return html`<td class="unk" data-v="-1">–</td>`;
    const n = r.seasons[c]?.[key];
    return n == null ? html`<td class="unk" data-v="-1">?</td>` : html`<td data-v="${n}">${n}</td>`;
  };
  return html`<div class="hof">
    ${head("HHC '09 · Per seizoen")}${tabs('seizoenen')}
    <nav class="hof-kind" aria-label="Wat tonen"><a href="#/aantalwedstrijden/seizoenen" class="${goals ? '' : 'on'}">Wedstrijden</a><a href="#/aantalwedstrijden/seizoenen?k=doelpunten" class="${goals ? 'on' : ''}">Doelpunten</a></nav>
    ${rows.length ? html`<section class="seasons"><div class="tw"><table class="sortable"><thead><tr><th>Speler</th>
        <th data-type="num" title="${ctx.meta.season}, uit de app">${short(ctx.meta.season)}</th>${cols.map((c) => html`<th data-type="num">${short(c)}</th>`)}<th data-type="num" aria-sort="descending">Totaal</th></tr></thead>
      <tbody>${sorted.map((r) => html`<tr><th scope="row"><a href="${hofHref(r.name)}">${r.name}</a></th><td data-v="${goals ? r.goalsSeason : r.season}">${now(r)}</td>${cols.map((c) => cell(r, c))}<td data-v="${total(r) ?? -1}"><b>${total(r) ?? '?'}</b></td></tr>`)}</tbody></table></div></section>` : empty('Nog geen selectie bekend.')}
    <p class="how">– = nog niet ingevuld, ? = onbekend; het totaal staat er pas als elk ingevuld seizoen bekend is. ${short(ctx.meta.season)} komt uit de app: ${goals ? 'doelpunten uit de verslagen' : 'opstellingen van Voetbal.nl'}${goals && rows[0]?.goalsMin ? ', nog niet van elk doelpunt is de maker bekend (+ = minstens)' : ''}.</p>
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
        <div><span class="big">${r.total ?? '?'}</span><small>wedstrijden</small></div>
        <div><span class="big">${r.goalsTotal ?? '?'}${r.goalsTotal != null ? plus(r.goalsMin) : ''}</span><small>doelpunten</small></div>
      </div>
      ${r.total != null
        ? html`<div class="bar" role="progressbar" aria-valuemin="${prev}" aria-valuemax="${r.next}" aria-valuenow="${r.total}" aria-label="Op weg naar ${r.next}"><i style="width:${pct}%"></i></div>
          <p class="ss">Nog <b>${r.toGo}</b> tot de <b>${r.next}e</b> wedstrijd · vroegst ${when(r)}</p>`
        : html`<p class="ss">Totaal volgt zodra alle eerdere seizoenen bekend zijn.</p>`}
    </div>
    <section class="seasons"><h2>Loopbaan bij HHC '09</h2>
      <div class="tw"><table><thead><tr><th>Seizoen</th><th>Wedstrijden</th><th>Doelpunten</th></tr></thead><tbody>
        <tr class="cur"><th scope="row">${long(ctx.meta.season)} <small>(nu)</small></th><td>${r.season}${plus(r.min)} <small>(${r.starts} basis · ${r.subIns} in)</small></td><td>${r.goalsSeason}${plus(r.goalsMin)}</td></tr>
        ${cols.map((c) => html`<tr><th scope="row">${long(c)}</th><td>${v(r.seasons[c]?.games)}</td><td>${v(r.seasons[c]?.goals)}</td></tr>`)}
        ${cols.length ? '' : html`<tr><td colspan="3" class="unk">Eerdere seizoenen nog niet ingevuld.</td></tr>`}
        <tr class="sum"><th scope="row">Totaal</th><td>${r.total ?? '?'}</td><td>${r.goalsTotal ?? '?'}${r.goalsTotal != null ? plus(r.goalsMin) : ''}</td></tr>
      </tbody></table></div></section>
    <p class="cta"><a class="gold-btn" href="${playerHref(team, r.name)}">Naar het spelersprofiel in de app →</a></p>
    <p class="how">${long(ctx.meta.season)} komt uit de app (opstellingen en verslagen; + = minstens). Eerdere seizoenen zijn handmatig ingevuld.</p>
  </div>`;
}
