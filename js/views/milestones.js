// Pagina /aantalwedstrijden (alleen via de directe link, niet in het menu): Hall of Fame met per HHC-speler
// pasfoto, wedstrijden dit seizoen en in totaal, en een melding wie bijna een mijlpaal (per 50) haalt.
import { html, fmtDate } from '../lib/util.js';
import { careerRows, STEP, NEAR } from '../lib/milestones.js';
import { section, empty, logo } from './ui.js';
import { plink } from './club.js';
import { VARIANTS, variantPage } from './hof-variants.js';

const initials = (name) => name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).slice(0, 2).join('') || name[0];

function photo(r) {
  return r.photo
    ? html`<img class="hof-photo" src="${r.photo}" alt="Pasfoto ${r.name}" loading="lazy" width="96" height="96">`
    : html`<span class="hof-photo hof-none" aria-hidden="true" title="Nog geen pasfoto">${initials(r.name)}</span>`;
}

export function gamesPage(ctx, params) {
  const v = Number(params?.get('v'));
  if (VARIANTS[v]) return variantPage(ctx, v);
  const team = ctx.meta.ownTeam;
  const rows = careerRows(ctx, team).sort((a, b) => (b.total ?? -1) - (a.total ?? -1) || b.season - a.season || a.name.localeCompare(b.name, 'nl'));
  const missing = rows.filter((r) => r.before == null).length;
  const near = rows.filter((r) => r.toGo != null && r.toGo <= NEAR).sort((a, b) => a.toGo - b.toGo || b.next - a.next);
  const opp = (m) => (m.home === team ? m.away : m.home);
  const when = (r) => (r.reachMatch ? html`vroegst <a href="#/match/${r.reachMatch.id}">${fmtDate(r.reachMatch.date)}</a> ${r.reachMatch.home === team ? 'thuis' : 'uit'} tegen ${ctx.tm.get(opp(r.reachMatch)).name}` : 'vroegst volgend seizoen');
  let rank = 0;
  return html`<div class="hof">
    <header class="hof-head">${logo(team, 44)}<div><small>HHC '09 · alle wedstrijden</small><h1>Hall of Fame</h1></div></header>
    ${near.length ? html`<section class="hof-alert" role="status"><h2>🎯 Bijna een mijlpaal</h2><ul>${near.map((r) => html`<li><b>${r.name}</b> nog <b>${r.toGo}</b> ${r.toGo === 1 ? 'wedstrijd' : 'wedstrijden'} tot de <b>${r.next}e</b> <small>(${when(r)})</small></li>`)}</ul></section>`
      : html`<p class="banner">Niemand zit binnen ${NEAR} wedstrijden van een mijlpaal${missing ? ', of het totaal is nog niet bekend' : ''}.</p>`}
    ${rows.length ? html`<ol class="hof-grid">${rows.map((r) => {
      const prev = r.next != null ? r.next - STEP : null;
      const pct = r.total != null ? Math.round(((r.total - prev) / STEP) * 100) : 0;
      const reached = r.total != null && r.total >= STEP ? Math.floor(r.total / STEP) * STEP : null;
      return html`<li class="hof-card ${r.toGo != null && r.toGo <= NEAR ? 'near' : ''}">
        <span class="hof-rank">${r.total != null ? `#${++rank}` : ''}</span>
        ${photo(r)}
        <div class="hof-name">${plink(ctx, team, r.name)}${r.nr != null ? html` <small>#${r.nr}</small>` : ''}</div>
        ${reached ? html`<span class="hof-badge" title="Mijlpaal gehaald">${reached}+ club</span>` : ''}
        <div class="hof-nums">
          <div><b>${r.total ?? '?'}</b><small>totaal</small></div>
          <div><b>${r.season}${r.min ? '+' : ''}</b><small>dit seizoen</small></div>
        </div>
        ${r.total != null
          ? html`<div class="hof-bar" role="progressbar" aria-valuemin="${prev}" aria-valuemax="${r.next}" aria-valuenow="${r.total}" aria-label="Op weg naar ${r.next}"><i style="width:${pct}%"></i></div><small>nog ${r.toGo} tot ${r.next}</small>`
          : html`<small title="Eerdere seizoenen nog in te vullen in data/career.json">eerdere seizoenen onbekend</small>`}
      </li>`;
    })}</ol>` : empty('Nog geen selectie bekend.')}
    ${section('Hoe wordt er geteld?', html`<p class="note">Dit seizoen = competitiewedstrijden waarin hij in de basis stond of inviel (uit de opstellingen van Voetbal.nl; + = minstens). Totaal = eerdere seizoenen + dit seizoen. Mijlpalen per ${STEP}: 50, 100, 150, 200, 250 enzovoort. Vroegst = als hij vanaf nu elke wedstrijd speelt.${missing ? ` Van ${missing} speler(s) ontbreekt nog het aantal van eerdere seizoenen.` : ''}</p>`)}
  </div>`;
}
