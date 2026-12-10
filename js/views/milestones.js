// Pagina /aantalwedstrijden (alleen via de directe link, niet in het menu): Hall of Fame als eregalerij.
// Per HHC-speler een plaquette met pasfoto, totaal en dit seizoen; bovenaan wie bijna een mijlpaal (per 50) haalt.
import { html, fmtDate } from '../lib/util.js';
import { careerRows, STEP, NEAR } from '../lib/milestones.js';
import { empty } from './ui.js';
import { playerHref } from './club.js';

const initials = (name) => name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).slice(0, 2).join('') || name[0];
const pic = (r) => (r.photo
  ? html`<img class="ph" src="${r.photo}" alt="Pasfoto ${r.name}" loading="lazy">`
  : html`<span class="ph noimg" aria-hidden="true" title="Nog geen pasfoto">${initials(r.name)}</span>`);

export function gamesPage(ctx) {
  const team = ctx.meta.ownTeam;
  const rows = careerRows(ctx, team).sort((a, b) => (b.total ?? -1) - (a.total ?? -1) || b.season - a.season || a.name.localeCompare(b.name, 'nl'));
  const missing = rows.filter((r) => r.total == null).length;
  const near = rows.filter((r) => r.toGo != null && r.toGo <= NEAR).sort((a, b) => a.toGo - b.toGo || b.next - a.next);
  const opp = (m) => (m.home === team ? m.away : m.home);
  const when = (r) => (r.reachMatch ? html`<a href="#/match/${r.reachMatch.id}">${fmtDate(r.reachMatch.date)}</a> ${r.reachMatch.home === team ? 'thuis' : 'uit'} tegen ${ctx.tm.get(opp(r.reachMatch)).name}` : 'volgend seizoen');
  return html`<div class="hof">
    <header><span class="orn">✦ ✦ ✦</span><h1>Hall of Fame</h1><p>HHC '09 · Eregalerij</p></header>
    <section class="alert" role="status"><h2>Op de drempel van de geschiedenis</h2>${near.length
      ? html`<ul>${near.map((r) => html`<li><b>${r.name}</b> nog <b>${r.toGo}</b> tot de <b>${r.next}e</b> <small>vroegst ${when(r)}</small></li>`)}</ul>`
      : html`<p>Niemand zit binnen ${NEAR} wedstrijden van een mijlpaal${missing ? ' (of het totaal is nog niet bekend)' : ''}.</p>`}</section>
    ${rows.length ? html`<ol class="grid">${rows.map((r) => {
      const reached = r.total != null && r.total >= STEP ? Math.floor(r.total / STEP) * STEP : null;
      return html`<li><a href="${playerHref(team, r.name)}">
        <div class="frame">${pic(r)}</div>
        ${reached ? html`<span class="seal" title="Mijlpaal gehaald">${reached}</span>` : ''}
        <h3>${r.name}</h3>
        <div class="big">${r.total ?? '?'}</div><small>wedstrijden</small>
        <p class="ss">${r.season}${r.min ? '+' : ''} dit seizoen${r.toGo != null ? ` · nog ${r.toGo} tot ${r.next}` : ' · eerdere seizoenen onbekend'}</p></a></li>`;
    })}</ol>` : empty('Nog geen selectie bekend.')}
    <p class="how">Dit seizoen = competitiewedstrijden in de basis of ingevallen (opstellingen Voetbal.nl; + = minstens). Totaal = eerdere seizoenen + dit seizoen. Mijlpalen per ${STEP}. Vroegst = als hij vanaf nu elke wedstrijd speelt.${missing ? ` Van ${missing} speler(s) ontbreekt nog het aantal van eerdere seizoenen.` : ''}</p>
  </div>`;
}
