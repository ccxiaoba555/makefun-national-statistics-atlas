/* Orbis — National Statistics Atlas. Shared library: data access, number
   formatting, hand-drawn SVG charts, site chrome. No libraries, no network:
   every figure comes from data.js (World Bank Open Data, retrieved 2026-11-26). */
'use strict';

/* ---------------- indicator catalogue ---------------- */
const INDICATORS = {
  pop:    { label: 'Population',            short: 'Population',   kind: 'compact', unit: 'people',            desc: 'Total population, all residents regardless of legal status or citizenship.' },
  gdp:    { label: 'GDP (current US$)',     short: 'GDP',          kind: 'usd',     unit: 'current US$',       desc: 'Gross domestic product at market prices, in current US dollars.' },
  gdppc:  { label: 'GDP per capita',        short: 'GDP / capita', kind: 'usdint',  unit: 'US$ per person',    desc: 'GDP divided by midyear population, current US dollars.' },
  gdpg:   { label: 'GDP growth',            short: 'GDP growth',   kind: 'pct2',    unit: '% per year',        desc: 'Annual percentage growth rate of GDP at market prices, constant local currency.' },
  life:   { label: 'Life expectancy',       short: 'Life expect.', kind: 'num1',    unit: 'years',             desc: 'Life expectancy at birth, total years.' },
  urban:  { label: 'Urban population',      short: 'Urban',        kind: 'pct1',    unit: '% of population',   desc: 'People living in urban areas, as a share of the total population.' },
  net:    { label: 'Internet users',        short: 'Internet',     kind: 'pct1',    unit: '% of population',   desc: 'Individuals who have used the internet in the last three months.' },
  unemp:  { label: 'Unemployment',          short: 'Unemployment', kind: 'pct2',    unit: '% of labour force', desc: 'Share of the labour force that is without work but available for and seeking employment (ILO estimate).' },
  infl:   { label: 'Inflation (CPI)',       short: 'Inflation',    kind: 'pct2',    unit: '% per year',        desc: 'Annual change in consumer prices, as measured by the consumer price index.' },
  co2:    { label: 'CO2 per capita',        short: 'CO2 / capita', kind: 'num2',    unit: 'tonnes per person', desc: 'Carbon dioxide emissions per capita, excluding land use (AR5 metrics).' },
  dens:   { label: 'Population density',    short: 'Density',      kind: 'num1',    unit: 'people per km2',    desc: 'Midyear population divided by land area in square kilometres.' },
  age014: { label: 'Population aged 0-14',  short: 'Aged 0-14',    kind: 'pct1',    unit: '% of population',   desc: 'Share of the population aged 0 to 14.' },
  age65:  { label: 'Population aged 65+',   short: 'Aged 65+',     kind: 'pct1',    unit: '% of population',   desc: 'Share of the population aged 65 and above.' },
  lit:    { label: 'Adult literacy',        short: 'Literacy',     kind: 'pct1',    unit: '% of adults',       desc: 'Share of people aged 15+ who can read and write a short simple statement (UNESCO).' },
};
const IND_KEYS = Object.keys(INDICATORS);

/* ---------------- data access ---------------- */
const DB = window.ORBIS;
const COUNTRIES = DB.countries;
const BY_CODE = {};
COUNTRIES.forEach(c => { BY_CODE[c.code] = c; });
const WORLD = BY_CODE.WLD;
const REAL = COUNTRIES.filter(c => !c.agg);

function series(c, key) { return (c && c.series[key]) || []; }
function latest(c, key) {
  const s = series(c, key);
  return s.length ? s[s.length - 1] : null;
}
function first(c, key) {
  const s = series(c, key);
  return s.length ? s[0] : null;
}
/* value in a given year, else the most recent earlier year; returns [year, value] or null */
function atYear(c, key, year) {
  const s = series(c, key);
  let best = null;
  for (const p of s) { if (p[0] <= year) best = p; else break; }
  return best;
}
function change(c, key) {
  const a = first(c, key), b = latest(c, key);
  if (!a || !b || a[0] === b[0]) return null;
  return { from: a, to: b, pct: a[1] !== 0 ? (b[1] - a[1]) / Math.abs(a[1]) * 100 : null, points: b[1] - a[1] };
}

/* ---------------- formatting ---------------- */
function fmtInt(v) { return Math.round(v).toLocaleString('en-US'); }
function fmtCompact(v) {
  const a = Math.abs(v);
  if (a >= 1e9) return (v / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B';
  if (a >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (a >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(Math.round(v));
}
function fmtUSDmillions(v) { /* gdp stored in US$ millions */
  const dollars = v * 1e6, a = Math.abs(dollars);
  if (a >= 1e12) return '$' + (dollars / 1e12).toFixed(2) + 'T';
  if (a >= 1e9) return '$' + (dollars / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
  return '$' + fmtCompact(dollars);
}
function fmtVal(key, v) {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  switch (INDICATORS[key].kind) {
    case 'compact': return fmtCompact(v);
    case 'usd': return fmtUSDmillions(v);
    case 'usdint': return '$' + fmtInt(v);
    case 'pct1': return v.toFixed(1) + '%';
    case 'pct2': return v.toFixed(2) + '%';
    case 'num1': return v.toFixed(1);
    case 'num2': return v.toFixed(2);
    default: return String(v);
  }
}
function fmtAxis(key, v) {
  switch (INDICATORS[key].kind) {
    case 'compact': return fmtCompact(v);
    case 'usd': return fmtUSDmillions(v);
    case 'usdint': return '$' + fmtCompact(v);
    case 'pct1': case 'pct2': return v.toFixed(0) + '%';
    default: return String(Math.round(v * 10) / 10);
  }
}
function signedPct(p) { return (p > 0 ? '+' : '') + p.toFixed(1) + '%'; }

/* ---------------- colours ---------------- */
const PALETTE = ['#0d7a5f', '#dd9425', '#3366a3', '#b8443a', '#6a4fa3', '#1f8a9e', '#7a9a2e', '#c25e8a', '#4a6b2f', '#8a6d1f'];
function colorFor(code) {
  let h = 0;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}
const CODE_COLORS = {
  CHN: '#b8443a', IND: '#dd9425', USA: '#3366a3', WLD: '#12242f', JPN: '#6a4fa3',
  DEU: '#4a6b2f', GBR: '#1f8a9e', BRA: '#0d7a5f', RUS: '#5c6a72', KOR: '#c25e8a',
};
function countryColor(code) { return CODE_COLORS[code] || colorFor(code); }

/* ---------------- SVG charts ---------------- */
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

/* Multi-series line chart. seriesList: [{label, color, pts:[[year, value], ...]}] */
function lineChart(seriesList, key, opts) {
  opts = opts || {};
  const W = opts.w || 720, H = opts.h || 300;
  const padL = 58, padR = opts.endLabels ? 118 : 64, padT = 14, padB = 30;
  const iw = W - padL - padR, ih = H - padT - padB;
  let min = Infinity, max = -Infinity, x0 = Infinity, x1 = -Infinity;
  seriesList.forEach(s => s.pts.forEach(p => {
    if (p[1] < min) min = p[1];
    if (p[1] > max) max = p[1];
    if (p[0] < x0) x0 = p[0];
    if (p[0] > x1) x1 = p[0];
  }));
  if (!isFinite(min)) return '<p class="cap">No data.</p>';
  if (min > 0) min = Math.min(0, min); /* keep a zero baseline when data is positive */
  if (min === max) { max = min + 1; }
  const pad = (max - min) * 0.08;
  max += pad; if (min < 0) min -= pad;
  const X = yr => padL + (x1 === x0 ? iw / 2 : (yr - x0) / (x1 - x0) * iw);
  const Y = v => padT + ih - (v - min) / (max - min) * ih;
  const fmtY = opts.fmtY || (v => fmtAxis(key, v));
  const fmtEnd = opts.fmtEnd || (v => fmtVal(key, v));
  let out = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(INDICATORS[key].label)} chart">`;
  /* gridlines + y labels */
  for (let i = 0; i <= 4; i++) {
    const v = min + (max - min) * i / 4, y = Y(v);
    out += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e3dcc9" stroke-width="1"/>`;
    out += `<text x="${padL - 8}" y="${y + 4}" font-size="11.5" fill="#62707a" text-anchor="end">${esc(fmtY(v))}</text>`;
  }
  if (min < 0 && max > 0) {
    const y = Y(0);
    out += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#c9bc9e" stroke-width="1.4"/>`;
  }
  /* x ticks */
  const years = [];
  for (let y = Math.ceil(x0 / 5) * 5; y <= x1; y += 5) years.push(y);
  if (years[0] !== x0) years.unshift(x0);
  if (years[years.length - 1] !== x1) years.push(x1);
  years.forEach(y => {
    out += `<text x="${X(y)}" y="${H - 8}" font-size="11.5" fill="#62707a" text-anchor="middle">${y}</text>`;
  });
  /* series */
  seriesList.forEach(s => {
    if (s.pts.length < 2) return;
    const d = s.pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
    out += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    const last = s.pts[s.pts.length - 1];
    out += `<circle cx="${X(last[0])}" cy="${Y(last[1])}" r="3.6" fill="${s.color}"/>`;
    out += `<text x="${X(last[0]) + 8}" y="${Y(last[1]) + 4}" font-size="12.5" font-weight="700" fill="${s.color}">${esc(fmtEnd(last[1]))}</text>`;
    if (opts.endLabels) {
      out += `<text x="${X(last[0]) + 8}" y="${Y(last[1]) - 12}" font-size="11" fill="#62707a">${esc(s.label)}</text>`;
    }
  });
  out += '</svg>';
  return out;
}

/* Horizontal bars as HTML: items [{label, value, color, href}] */
function hbars(items, key, maxVal) {
  const max = maxVal || Math.max.apply(null, items.map(i => Math.abs(i.value)));
  return '<div>' + items.map(i => {
    const w = max > 0 ? Math.max(1.2, Math.abs(i.value) / max * 100) : 0;
    const inner = `<div style="display:flex;align-items:center;gap:10px;padding:4.5px 0;">
      <div style="flex:0 0 118px;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(i.label)}</div>
      <div style="flex:1;background:#efe9d8;border-radius:5px;height:15px;"><div style="width:${w}%;background:${i.color};height:15px;border-radius:5px;"></div></div>
      <div class="num" style="flex:0 0 86px;text-align:right;font-weight:700;font-size:14px;">${esc(fmtVal(key, i.value))}</div></div>`;
    return i.href ? `<a href="${i.href}" style="text-decoration:none;color:inherit;">${inner}</a>` : inner;
  }).join('') + '</div>';
}

/* Tiny population sparkline */
function sparkline(pts, color) {
  if (!pts || pts.length < 2) return '';
  const W = 220, H = 30;
  let min = Infinity, max = -Infinity;
  pts.forEach(p => { if (p[1] < min) min = p[1]; if (p[1] > max) max = p[1]; });
  if (min === max) max = min + 1;
  const d = pts.map((p, i) => (i ? 'L' : 'M') + (i / (pts.length - 1) * (W - 4) + 2).toFixed(1) + ' ' + (H - 3 - (p[1] - min) / (max - min) * (H - 6)).toFixed(1)).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="100%" height="30" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="2"/></svg>`;
}

/* Stacked 100% bar for age structure */
function ageBar(young, old) {
  const mid = Math.max(0, 100 - young - old);
  return `<div style="display:flex;height:22px;border-radius:6px;overflow:hidden;border:1px solid var(--line2);">
    <div style="width:${young}%;background:#dd9425;" title="Aged 0-14"></div>
    <div style="width:${mid}%;background:#0d7a5f;" title="Aged 15-64"></div>
    <div style="width:${old}%;background:#3366a3;" title="Aged 65+"></div></div>
  <div class="legend">
    <span><span class="sw" style="background:#dd9425"></span>Aged 0-14 · ${young.toFixed(1)}%</span>
    <span><span class="sw" style="background:#0d7a5f"></span>Aged 15-64 · ${mid.toFixed(1)}%</span>
    <span><span class="sw" style="background:#3366a3"></span>Aged 65+ · ${old.toFixed(1)}%</span>
  </div>`;
}

/* ---------------- site chrome ---------------- */
function renderHeader(active) {
  const el = document.getElementById('site-header');
  if (!el) return;
  const link = (href, name, key) => `<a href="${href}"${active === key ? ' class="active"' : ''}>${name}</a>`;
  el.innerHTML = `<div class="bar">
    <a class="brand" href="index.html"><span class="mark">O</span><span><span class="name">ORBIS</span><span class="tag">National Statistics Atlas</span></span></a>
    <nav class="main-nav">
      ${link('index.html', 'Home', 'home')}
      ${link('index.html#countries', 'Countries', 'countries')}
      ${link('rankings.html', 'Rankings', 'rankings')}
      ${link('compare.html', 'Compare', 'compare')}
      ${link('index.html#method', 'Method', 'method')}
    </nav>
    <div class="header-search">
      <input id="hdr-q" type="search" placeholder="Search 32 countries..." autocomplete="off" aria-label="Search countries">
      <div class="search-results" id="hdr-results"></div>
    </div>
  </div>`;
  const input = document.getElementById('hdr-q');
  const box = document.getElementById('hdr-results');
  function run() {
    const q = input.value.trim().toLowerCase();
    if (!q) { box.classList.remove('open'); box.innerHTML = ''; return; }
    const hits = REAL.filter(c => c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q || (c.capital || '').toLowerCase().includes(q)).slice(0, 7);
    box.innerHTML = hits.length
      ? hits.map(c => `<a href="country.html?c=${c.code}"><span>${esc(c.name)}</span><span class="r">${esc(c.capital)} · pop. ${fmtCompact(latest(c, 'pop')[1])}</span></a>`).join('')
      : '<a href="index.html#countries"><span>No match — browse all countries</span></a>';
    box.classList.add('open');
  }
  input.addEventListener('input', run);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { const a = box.querySelector('a'); if (a) location.href = a.getAttribute('href'); }
    if (e.key === 'Escape') box.classList.remove('open');
  });
  document.addEventListener('click', e => { if (!el.contains(e.target)) box.classList.remove('open'); });
}
function renderFooter() {
  const el = document.getElementById('site-footer');
  if (!el) return;
  el.innerHTML = `<div class="in">
    <div>
      <h4>ORBIS — NATIONAL STATISTICS ATLAS</h4>
      <p>An independent atlas of national statistics: population, economies, health, cities and the environment for the world's 32 most populous countries, plus world totals. Every figure is real, drawn from the World Bank's Open Data and frozen into this site on 26 November 2026, so it works fully offline.</p>
    </div>
    <div>
      <h4>EXPLORE</h4>
      <a href="index.html">Home</a><a href="index.html#countries">All countries</a>
      <a href="rankings.html">Rankings</a><a href="compare.html">Compare countries</a>
    </div>
    <div>
      <h4>READING THE FIGURES</h4>
      <a href="index.html#method">Method &amp; sources</a><a href="rankings.html?ind=pop">Largest populations</a>
      <a href="rankings.html?ind=gdp">Largest economies</a><a href="rankings.html?ind=life">Longest lives</a>
    </div>
  </div>`;
}
function qs(name) { return new URLSearchParams(location.search).get(name); }
function countUp(el, target, fmt) {
  /* Headline figures render at their final values immediately: a statistics
     site must never show a half-counted number, in any render, ever. */
  if (el) el.textContent = fmt(target);
}
document.addEventListener('DOMContentLoaded', () => { renderHeader(document.body.dataset.page || ''); renderFooter(); });
