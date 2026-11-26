/* Orbis country profile: KPI band, indicator explorer vs the world,
   age structure, rankings, neighbours. */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const code = (qs('c') || 'IND').toUpperCase();
  const c = BY_CODE[code];
  if (!c || c.agg) {
    document.getElementById('profile').classList.add('hidden');
    document.getElementById('notfound').classList.remove('hidden');
    return;
  }
  document.title = c.name + ' — Orbis National Statistics Atlas';
  document.getElementById('crumb-name').textContent = c.name;
  const badge = document.getElementById('ch-badge');
  badge.textContent = c.code;
  badge.style.background = countryColor(c.code);
  document.getElementById('ch-name').textContent = c.name;
  const dens = latest(c, 'dens');
  document.getElementById('ch-meta').textContent =
    `Capital ${c.capital} · ${c.region}` +
    (c.land ? ` · Land area ${fmtInt(c.land)} km2` : '') +
    (dens ? ` · Density ${dens[1].toFixed(1)} people/km2 (${dens[0]})` : '');

  /* KPI band: latest value, its year, and change since the first year */
  document.getElementById('kpis').innerHTML = IND_KEYS.map(k => {
    const l = latest(c, k);
    if (!l) return '';
    const ch = change(c, k);
    let d = 'in ' + l[0];
    if (ch) {
      if (INDICATORS[k].kind === 'pct1' || INDICATORS[k].kind === 'pct2' || INDICATORS[k].kind === 'num1' && k === 'life') {
        const pts = ch.points;
        d += ` · <b class="${pts >= 0 ? 'pos' : 'neg'}">${pts >= 0 ? '+' : ''}${pts.toFixed(1)} pts</b> since ${ch.from[0]}`;
      } else if (ch.pct !== null) {
        d += ` · <b class="${ch.pct >= 0 ? 'pos' : 'neg'}">${signedPct(ch.pct)}</b> since ${ch.from[0]}`;
      }
    }
    return `<div class="kpi"><div class="k">${INDICATORS[k].short}</div><div class="v num">${fmtVal(k, l[1])}</div><div class="d">${d}</div></div>`;
  }).join('');

  /* indicator explorer */
  const chipsEl = document.getElementById('ex-chips');
  let current = 'pop';
  function drawExplorer() {
    const k = current;
    document.getElementById('ex-title').textContent = INDICATORS[k].label;
    document.getElementById('ex-desc').textContent = INDICATORS[k].desc + ' Unit: ' + INDICATORS[k].unit + '.';
    document.getElementById('th-country').textContent = c.name;
    document.getElementById('ex-chart').innerHTML = lineChart([
      { label: c.name, color: countryColor(c.code), pts: series(c, k) },
      { label: 'World', color: '#12242f', pts: series(WORLD, k) },
    ], k, { h: 320, endLabels: true });
    document.getElementById('ex-legend').innerHTML =
      `<span><span class="sw" style="background:${countryColor(c.code)}"></span>${esc(c.name)}</span>
       <span><span class="sw" style="background:#12242f"></span>World</span>`;
    const wmap = {};
    series(WORLD, k).forEach(p => { wmap[p[0]] = p[1]; });
    const rows = series(c, k).slice().reverse().map(p => {
      const w = wmap[p[0]];
      let gap = '—';
      if (w !== undefined) {
        gap = (k === 'pop' || k === 'gdp')
          ? (p[1] / w * 100).toFixed(2) + '% of world'
          : (p[1] - w >= 0 ? '+' : '') + (INDICATORS[k].kind.startsWith('pct') || k === 'life' ? (p[1] - w).toFixed(1) + ' pts' : fmtVal(k, p[1] - w));
      }
      return `<tr><td class="num">${p[0]}</td><td class="num"><b>${fmtVal(k, p[1])}</b></td><td class="num">${w !== undefined ? fmtVal(k, w) : '—'}</td><td class="num">${gap}</td></tr>`;
    }).join('');
    document.getElementById('ex-table').innerHTML = rows;
    chipsEl.querySelectorAll('.chip').forEach(ch => ch.classList.toggle('on', ch.dataset.k === k));
  }
  chipsEl.innerHTML = IND_KEYS.map(k => `<button class="chip" data-k="${k}">${INDICATORS[k].short}</button>`).join('');
  chipsEl.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (b) { current = b.dataset.k; drawExplorer(); }
  });
  drawExplorer();

  /* age structure */
  function ageBlock(el, titleEl, year) {
    const y = atYear(c, 'age014', year), o = atYear(c, 'age65', year);
    if (!y || !o) { el.innerHTML = '<p class="cap">No age data for that year.</p>'; return; }
    if (titleEl) titleEl.textContent = 'Latest (' + Math.min(y[0], o[0]) + ')';
    el.innerHTML = ageBar(y[1], o[1]);
  }
  ageBlock(document.getElementById('age-now'), document.getElementById('age-now-t'), 2100);
  ageBlock(document.getElementById('age-then'), null, 2000);

  /* ranks */
  document.getElementById('ranks').innerHTML = IND_KEYS.map(k => {
    const rows = REAL.map(x => ({ x, l: latest(x, k) })).filter(r => r.l);
    rows.sort((a, b) => b.l[1] - a.l[1]);
    const idx = rows.findIndex(r => r.x.code === c.code);
    if (idx < 0) return '';
    return `<a class="chip" style="text-decoration:none;" href="rankings.html?ind=${k}">#${idx + 1} · ${INDICATORS[k].short}</a>`;
  }).join('');

  /* neighbours by population + compare link */
  const byPop = REAL.slice().sort((a, b) => latest(b, 'pop')[1] - latest(a, 'pop')[1]);
  const i = byPop.findIndex(x => x.code === c.code);
  const prev = byPop[(i - 1 + byPop.length) % byPop.length];
  const next = byPop[(i + 1) % byPop.length];
  const pc = document.getElementById('prev-c'), nc = document.getElementById('next-c');
  pc.href = 'country.html?c=' + prev.code; pc.textContent = '← ' + prev.name;
  nc.href = 'country.html?c=' + next.code; nc.textContent = next.name + ' →';
  document.getElementById('cmp-link').href = 'compare.html?a=' + c.code + '&b=USA&c=CHN';
});
