/* Orbis compare: up to three countries on one indicator, absolute or indexed. */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const sels = ['sel-a', 'sel-b', 'sel-c'].map(id => document.getElementById(id));
  const indSel = document.getElementById('sel-ind');
  const modeSel = document.getElementById('sel-mode');
  const options = sel => {
    const withNone = sel.id === 'sel-c';
    return (withNone ? '<option value="">— none —</option>' : '') +
      REAL.map(c => `<option value="${c.code}">${c.name}</option>`).join('');
  };
  sels.forEach(s => { s.innerHTML = options(s); });
  indSel.innerHTML = IND_KEYS.map(k => `<option value="${k}">${INDICATORS[k].label}</option>`).join('');

  /* defaults from the URL, de-duplicated */
  let a = (qs('a') || 'CHN').toUpperCase();
  let b = (qs('b') || 'USA').toUpperCase();
  let cc = (qs('c') || 'IND').toUpperCase();
  if (!BY_CODE[a] || BY_CODE[a].agg) a = 'CHN';
  if (!BY_CODE[b] || BY_CODE[b].agg || b === a) b = a === 'USA' ? 'CHN' : 'USA';
  if (!BY_CODE[cc] || BY_CODE[cc].agg || cc === a || cc === b) cc = ['IND', 'DEU', 'JPN'].find(x => x !== a && x !== b);
  sels[0].value = a; sels[1].value = b; sels[2].value = cc;
  indSel.value = 'gdp';

  function picked() {
    return sels.map(s => BY_CODE[s.value]).filter(Boolean);
  }

  function draw() {
    const k = indSel.value;
    const list = picked();
    const indexed = modeSel.value === 'idx';
    document.getElementById('cmp-title').textContent =
      INDICATORS[k].label + (indexed ? ' — indexed' : '');
    document.getElementById('cmp-cap').textContent = INDICATORS[k].desc + ' Unit: ' + INDICATORS[k].unit + '.';
    const chartSeries = list.map(c => {
      let pts = series(c, k);
      if (indexed && pts.length) {
        const base = pts[0][1];
        pts = base !== 0 ? pts.map(p => [p[0], p[1] / base * 100]) : [];
      }
      return { label: c.name, color: countryColor(c.code), pts };
    });
    document.getElementById('cmp-chart').innerHTML = lineChart(chartSeries, k, {
      h: 330, endLabels: true,
      fmtY: indexed ? (v => String(Math.round(v))) : undefined,
      fmtEnd: indexed ? (v => v.toFixed(0)) : undefined,
    });
    document.getElementById('cmp-legend').innerHTML = list.map(c =>
      `<span><span class="sw" style="background:${countryColor(c.code)}"></span><a href="country.html?c=${c.code}" style="color:inherit;">${esc(c.name)}</a></span>`).join('');
    document.getElementById('cmp-table').innerHTML = list.map(c => {
      const f = first(c, k), l = latest(c, k);
      if (!f || !l) return `<tr><td>${esc(c.name)}</td><td colspan="5">No data for this indicator.</td></tr>`;
      const ch = change(c, k);
      const yrs = l[0] - f[0];
      let chg = '—', per = '—';
      if (ch) {
        if (INDICATORS[k].kind.startsWith('pct') || k === 'life') {
          chg = `<span class="${ch.points >= 0 ? 'pos' : 'neg'}">${ch.points >= 0 ? '+' : ''}${ch.points.toFixed(1)} pts</span>`;
          per = yrs > 0 ? (ch.points / yrs).toFixed(2) + ' pts/yr' : '—';
        } else if (ch.pct !== null) {
          chg = `<span class="${ch.pct >= 0 ? 'pos' : 'neg'}">${signedPct(ch.pct)}</span>`;
          per = yrs > 0 && f[1] > 0 ? ((Math.pow(l[1] / f[1], 1 / yrs) - 1) * 100).toFixed(2) + '%/yr' : '—';
        }
      }
      return `<tr>
        <td><span class="code-badge" style="background:${countryColor(c.code)};width:26px;height:26px;font-size:10.5px;border-radius:7px;display:inline-grid;margin-right:8px;vertical-align:-7px;">${c.code}</span><a href="country.html?c=${c.code}" style="color:inherit;text-decoration:none;"><b>${esc(c.name)}</b></a></td>
        <td class="num"><b>${fmtVal(k, l[1])}</b></td><td class="num">${l[0]}</td>
        <td class="num">${fmtVal(k, f[1])} (${f[0]})</td>
        <td class="num">${chg}</td><td class="num">${per}</td></tr>`;
    }).join('');
    const url = new URL(location.href);
    url.search = '';
    if (list[0]) url.searchParams.set('a', list[0].code);
    if (list[1]) url.searchParams.set('b', list[1].code);
    if (list[2]) url.searchParams.set('c', list[2].code);
    history.replaceState(null, '', url);
  }
  sels.concat([indSel, modeSel]).forEach(s => s.addEventListener('change', draw));
  document.getElementById('presets').addEventListener('click', e => {
    const btn = e.target.closest('[data-p]');
    if (!btn) return;
    const [x, y, z] = btn.dataset.p.split(',');
    sels[0].value = x; sels[1].value = y; sels[2].value = z;
    draw();
  });
  draw();
});
