// Pagina /aantalwedstrijden: hoeveel wedstrijden elke HHC-speler in totaal speelde, en wanneer de volgende mijlpaal valt.
import { html, fmtDate } from '../lib/util.js';
import { careerRows, STEP } from '../lib/milestones.js';
import { section, empty, logo } from './ui.js';
import { plink } from './club.js';

export function gamesPage(ctx) {
  const team = ctx.meta.ownTeam;
  const rows = careerRows(ctx, team).sort((a, b) => (b.total ?? -1) - (a.total ?? -1) || b.season - a.season || a.name.localeCompare(b.name, 'nl'));
  const missing = rows.filter((r) => r.before == null).length;
  const soon = rows.filter((r) => r.toGo != null && r.toGo <= 3).sort((a, b) => a.toGo - b.toGo);
  const opp = (m) => (m.home === team ? m.away : m.home);
  const when = (r) => (r.reachMatch ? html`<a href="#/match/${r.reachMatch.id}">${fmtDate(r.reachMatch.date)}</a> <small>${r.reachMatch.home === team ? 'thuis' : 'uit'} tegen ${ctx.tm.get(opp(r.reachMatch)).name}</small>` : r.toGo != null ? html`<small>volgend seizoen</small>` : '–');
  return html`<h1>${logo(team, 28)} Aantal wedstrijden</h1>
    ${soon.length ? section('Binnenkort een mijlpaal', html`<ul class="milestones">${soon.map((r) => html`<li><b>${r.name}</b>: nog <b>${r.toGo}</b> tot de <b>${r.next}e</b> wedstrijd · vroegst ${when(r)}</li>`)}</ul>`,
      'Vroegst = als hij vanaf nu elke wedstrijd speelt. Afgelaste wedstrijden zonder nieuwe datum tellen nog niet mee.') : ''}
    ${section('Alle spelers', rows.length ? html`<div class="tw"><table class="sortable"><thead><tr>
        <th data-type="num" class="hs">Nr</th><th>Speler</th><th data-type="num" title="Wedstrijden vóór dit seizoen">Eerder</th><th data-type="num" title="Dit seizoen: basis + ingevallen">Dit seizoen</th><th data-type="num" aria-sort="descending">Totaal</th><th data-type="num">Volgende</th><th data-type="num">Nog</th><th class="hs">Vroegst</th></tr></thead><tbody>
      ${rows.map((r) => html`<tr class="${r.toGo != null && r.toGo <= 3 ? 'mine' : ''}">
        <td class="hs" data-v="${r.nr ?? 999}">${r.nr ?? '–'}</td>
        <td>${plink(ctx, team, r.name)}</td>
        <td data-v="${r.before ?? -1}">${r.before ?? html`<small title="Nog in te vullen in data/career.json">?</small>`}</td>
        <td data-v="${r.season}">${r.season}${r.min ? '+' : ''} <small>(${r.starts} basis · ${r.subIns} in)</small></td>
        <td data-v="${r.total ?? -1}"><b>${r.total ?? '–'}</b></td>
        <td data-v="${r.next ?? 9999}">${r.next ?? '–'}</td>
        <td data-v="${r.toGo ?? 9999}">${r.toGo ?? '–'}</td>
        <td class="hs">${when(r)}</td></tr>`)}
    </tbody></table></div>` : empty('Nog geen selectie bekend.'),
      `Dit seizoen = competitiewedstrijden waarin hij in de basis stond of inviel (uit de opstellingen van Voetbal.nl). Mijlpalen per ${STEP} wedstrijden.${missing ? ` Van ${missing} speler(s) ontbreekt nog het aantal van eerdere seizoenen; dan is het totaal nog niet bekend.` : ''}`)}`;
}
