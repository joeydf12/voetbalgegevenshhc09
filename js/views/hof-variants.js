// Vijf ontwerpvarianten van de Hall of Fame (#/aantalwedstrijden?v=1..5), om uit te kiezen.
// Zelfde gegevens als de standaardpagina; alleen vormgeving verschilt.
import { html, fmtDate } from '../lib/util.js';
import { careerRows, STEP, NEAR } from '../lib/milestones.js';
import { logo } from './ui.js';
import { playerHref } from './club.js';

const initials = (name) => name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).slice(0, 2).join('') || name[0];
const pic = (r, cls) => (r.photo ? html`<img class="${cls}" src="${r.photo}" alt="Pasfoto ${r.name}" loading="lazy">` : html`<span class="${cls} noimg" aria-hidden="true">${initials(r.name)}</span>`);
const tot = (r) => r.total ?? '?';
const seas = (r) => `${r.season}${r.min ? '+' : ''}`;

function data(ctx) {
  const team = ctx.meta.ownTeam;
  let rank = 0;
  const rows = careerRows(ctx, team)
    .sort((a, b) => (b.total ?? -1) - (a.total ?? -1) || b.season - a.season || a.name.localeCompare(b.name, 'nl'))
    .map((r) => {
      const prev = r.next != null ? r.next - STEP : null;
      return {
        ...r, href: playerHref(team, r.name), rank: r.total != null ? ++rank : null,
        pct: r.total != null ? Math.round(((r.total - prev) / STEP) * 100) : 0,
        reached: r.total != null && r.total >= STEP ? Math.floor(r.total / STEP) * STEP : null,
      };
    });
  const near = rows.filter((r) => r.toGo != null && r.toGo <= NEAR).sort((a, b) => a.toGo - b.toGo || b.next - a.next);
  const opp = (m) => (m.home === team ? m.away : m.home);
  const when = (r) => (r.reachMatch ? html`<a href="#/match/${r.reachMatch.id}">${fmtDate(r.reachMatch.date)}</a> ${r.reachMatch.home === team ? 'thuis' : 'uit'} tegen ${ctx.tm.get(opp(r.reachMatch)).name}` : 'volgend seizoen');
  return { team, rows, near, when, missing: rows.some((r) => r.total == null) };
}
const nearText = (r) => html`<b>${r.name}</b> nog <b>${r.toGo}</b> tot de <b>${r.next}e</b>`;
const noNear = (d) => `Niemand zit binnen ${NEAR} wedstrijden van een mijlpaal${d.missing ? ' (of het totaal is nog niet bekend)' : ''}.`;

// 1. Eregalerij: klassiek museum, zwart met goud, plaquettes.
function v1(d) {
  return html`<div class="hv hv1">
    <header><span class="orn">✦ ✦ ✦</span><h1>Hall of Fame</h1><p>HHC '09 · Eregalerij</p></header>
    <section class="alert"><h2>Op de drempel van de geschiedenis</h2>${d.near.length ? html`<ul>${d.near.map((r) => html`<li>${nearText(r)} <small>vroegst ${d.when(r)}</small></li>`)}</ul>` : html`<p>${noNear(d)}</p>`}</section>
    <ol class="grid">${d.rows.map((r) => html`<li><a href="${r.href}">
      <div class="frame">${pic(r, 'ph')}</div>
      ${r.reached ? html`<span class="seal">${r.reached}</span>` : ''}
      <h3>${r.name}</h3>
      <div class="big">${tot(r)}</div><small>wedstrijden</small>
      <p class="ss">${seas(r)} dit seizoen${r.toGo != null ? ` · nog ${r.toGo} tot ${r.next}` : ''}</p></a></li>`)}</ol></div>`;
}

// 2. Scorebord: stadionbord met ledlampjes en lichtkrant.
function v2(d) {
  const tick = d.near.length ? d.near.map((r) => `★ ${r.name.toUpperCase()}: NOG ${r.toGo} TOT ${r.next} `).join('   ') : noNear(d).toUpperCase();
  return html`<div class="hv hv2">
    <header><h1>HALL OF FAME</h1><span>HHC '09 · WEDSTRIJDEN</span></header>
    <div class="ticker" role="status" aria-label="Bijna een mijlpaal"><div><span>${tick}</span><span aria-hidden="true">${tick}</span></div></div>
    <div class="board"><div class="hdr"><span>#</span><span></span><span>SPELER</span><span>SZN</span><span>TOT</span></div>
    ${d.rows.map((r) => html`<a class="row ${r.toGo != null && r.toGo <= NEAR ? 'hot' : ''}" href="${r.href}"><span class="rk">${r.rank ?? '–'}</span>${pic(r, 'ph')}<span class="nm">${r.name.toUpperCase()}<small>${r.next ? `NOG ${r.toGo} → ${r.next}` : 'TOTAAL ONBEKEND'}</small></span><span class="n">${seas(r)}</span><span class="n t">${tot(r)}</span></a>`)}</div></div>`;
}

// 3. Spelerskaarten: verzamelkaarten met tier (brons, zilver, goud, icoon).
function tier(r) { return r.total == null ? 'none' : r.total >= 300 ? 'icon' : r.total >= 200 ? 'gold' : r.total >= 100 ? 'silver' : 'bronze'; }
const TIER = { none: 'Onbekend', bronze: 'Brons', silver: 'Zilver', gold: 'Goud', icon: 'Icoon' };
function v3(d) {
  return html`<div class="hv hv3">
    <header>${logo(d.team, 40)}<div><h1>Hall of Fame</h1><p>De collectie van HHC '09</p></div></header>
    ${d.near.length ? html`<div class="near">${d.near.map((r) => html`<div class="pill"><span class="ring" style="--p:${r.pct}">${r.toGo}</span><div>${r.name}<small>tot ${r.next} · ${d.when(r)}</small></div></div>`)}</div>` : html`<p class="nonear">${noNear(d)}</p>`}
    <div class="grid">${d.rows.map((r) => html`<a class="card t-${tier(r)}" href="${r.href}">
      <div class="top"><div class="rating">${tot(r)}<small>WED</small></div><div class="tier">${TIER[tier(r)]}${r.nr != null ? html`<b>#${r.nr}</b>` : ''}</div></div>
      ${pic(r, 'ph')}
      <div class="nm">${r.name}</div>
      <div class="hstats"><div><b>${seas(r)}</b>SZN</div><div><b>${r.next ?? '–'}</b>DOEL</div><div><b>${r.toGo ?? '–'}</b>NOG</div></div></a>`)}</div></div>`;
}

// 4. Magazine: licht, redactioneel, grote cijfers.
function v4(d) {
  const [a, ...rest] = d.rows;
  return html`<div class="hv hv4">
    <header><p class="kicker">HHC '09 · Seizoen 2026/27</p><h1>De Eregalerij</h1><p class="lead">Wie droeg het shirt het vaakst? Alle wedstrijden, van eerdere seizoenen tot afgelopen zondag.</p></header>
    <aside><h2>Op de drempel</h2>${d.near.length ? html`<ol>${d.near.map((r) => html`<li><span class="g">${r.toGo}</span><div>${r.name}<small>naar ${r.next} · ${d.when(r)}</small></div></li>`)}</ol>` : html`<p>${noNear(d)}</p>`}</aside>
    ${a ? html`<a class="feat" href="${a.href}">${pic(a, 'ph')}<div><span class="no">${a.rank ? String(a.rank).padStart(2, '0') : '—'}</span><h2>${a.name}</h2><p><b>${tot(a)}</b> wedstrijden · ${seas(a)} dit seizoen</p></div></a>` : ''}
    <ol class="list">${rest.map((r) => html`<li><a href="${r.href}"><span class="no">${r.rank ? String(r.rank).padStart(2, '0') : '—'}</span>${pic(r, 'ph')}<span class="nm">${r.name}<small>${seas(r)} dit seizoen${r.toGo != null ? ` · nog ${r.toGo} tot ${r.next}` : ''}</small></span><span class="tt">${tot(r)}</span></a></li>`)}</ol></div>`;
}

// 5. Clubs: per mijlpaal gegroepeerd, glas en neon, voortgangsring om de foto.
function v5(d) {
  const groups = new Map();
  for (const r of d.rows) {
    const k = r.total == null ? 'onbekend' : r.reached ?? 0;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  const title = (k) => (k === 'onbekend' ? ['?', 'Totaal nog onbekend'] : k === 0 ? ['<50', 'Onderweg naar de 50'] : [k, `${k} Club`]);
  return html`<div class="hv hv5">
    <header><h1>Hall <i>of</i> Fame</h1><p>Elke ${STEP} wedstrijden een nieuwe club.</p></header>
    ${d.near.length ? html`<section class="near"><h2>⚡ Bijna binnen</h2>${d.near.map((r) => html`<div class="nr"><span class="ringph" style="--p:${r.pct}">${pic(r, 'ph')}</span><div><b>${r.name}</b><small>nog ${r.toGo} tot de ${r.next} Club · ${d.when(r)}</small></div></div>`)}</section>` : html`<p class="nonear">${noNear(d)}</p>`}
    ${[...groups].map(([k, rs]) => { const [n, t] = title(k); return html`<section class="hclub"><div class="ch"><span class="cn">${n}</span><h2>${t}</h2><small>${rs.length} ${rs.length === 1 ? 'speler' : 'spelers'}</small></div>
      <div class="members">${rs.map((r) => html`<a href="${r.href}"><span class="ringph" style="--p:${r.pct}">${pic(r, 'ph')}</span><b>${r.name}</b><small><em>${tot(r)}</em> totaal · ${seas(r)} dit seizoen</small></a>`)}</div></section>`; })}</div>`;
}

export const VARIANTS = { 1: v1, 2: v2, 3: v3, 4: v4, 5: v5 };
const NAMES = { 1: 'Eregalerij', 2: 'Scorebord', 3: 'Kaarten', 4: 'Magazine', 5: 'Clubs' };

export function variantPage(ctx, v) {
  const d = data(ctx);
  return html`<nav class="hv-pick" aria-label="Ontwerp kiezen">${Object.keys(VARIANTS).map((k) => html`<a href="#/aantalwedstrijden?v=${k}" class="${Number(k) === v ? 'on' : ''}">${k}. ${NAMES[k]}</a>`)}</nav>${VARIANTS[v](d)}`;
}
