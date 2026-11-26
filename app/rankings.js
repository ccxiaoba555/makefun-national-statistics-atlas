/* Orbis rankings: any indicator, any year, both directions. */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const indSel = document.getElementById('rk-ind');
  const yearSel = document.getElementById('rk-year');
  const dirSel = document.getElementById('rk-dir');
  indSel.innerHTML = IND_KEYS.map(k => `<option value="${k}">${INDICATORS[k].label}</option>`).join('');
  const start = qs('ind');
  if (start && INDICATORS[start]) indSel.value = start;

  function median(nums) {
    const s = nums.slice().sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  function draw() {
    const k = indSel.value;
    const yr = yearSel.value;
    const desc = dirSel.value === 'desc';
    document.getElementById('rk-desc').textContent =
      INDICATORS[k].desc + ' Unit: ' + INDICATORS[k].unit + '.';
    document.getElementById('rk-th-val').textContent = INDICATORS[k].short;
    const get = c => yr === 'latest' ? latest(c, k) : atYear(c, k, Number(yr));
    let rows = REAL.map(c => ({ c, p: get(c) })).filter(r => r.p);
    rows.sort((a, b) => desc ? b.p[1] - a.p[1] : a.p[1] - b.p[1]);
    const max = Math.max.apply(null, rows.map(r => Math.abs(r.p[1])));
    const w = get(WORLD);
    let html = '';
    if (w) {
      html += `<tr class="world-row"><td>—</td><td>World (reference)</td><td class="num">${fmtVal(k, w[1])}</td><td class="bar-cell"><div class="rankbar" style="width:${Math.max(2, Math.abs(w[1]) / max * 100)}%;background:#12242f;"></div></td><td class="num">${w[0]}</td></tr>`;
    }
    html += rows.map((r, i) => `<tr>
      <td class="num"><b>${i + 1}</b></td>
      <td><a href="country.html?c=${r.c.code}" style="text-decoration:none;color:inherit;"><span class="code-badge" style="background:${countryColor(r.c.code)};width:26px;height:26px;font-size:10.5px;border-radius:7px;display:inline-grid;margin-right:8px;vertical-align:-7px;">${r.c.code}</span>${esc(r.c.name)}</a></td>
      <td class="num"><b>${fmtVal(k, r.p[1])}</b></td>
      <td class="bar-cell"><div class="rankbar" style="width:${Math.max(2, Math.abs(r.p[1]) / max * 100)}%;background:${countryColor(r.c.code)};"></div></td>
      <td class="num">${r.p[0]}</td></tr>`).join('');
    document.getElementById('rk-body').innerHTML = html;
    const vals = rows.map(r => r.p[1]);
    const lead = desc ? rows[0] : rows[rows.length - 1];
    document.getElementById('rk-summary').innerHTML =
      `${rows.length} countries have a figure. Leader: <b>${esc(lead.c.name)}</b> at <b>${fmtVal(k, lead.p[1])}</b> (${lead.p[0]}). Median: <b>${fmtVal(k, median(vals))}</b>.`;
    const url = new URL(location.href);
    url.searchParams.set('ind', k);
    history.replaceState(null, '', url);
  }
  [indSel, yearSel, dirSel].forEach(s => s.addEventListener('change', draw));
  draw();
});
