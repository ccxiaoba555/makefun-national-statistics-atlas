/* Orbis home page: headline stats, world charts, top-10 bars, country grid. */
'use strict';

function median(nums) {
  const s = nums.slice().sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

document.addEventListener('DOMContentLoaded', () => {
  /* headline stats */
  const wp = latest(WORLD, 'pop'), wg = latest(WORLD, 'gdp');
  countUp(document.getElementById('hs-pop'), wp[1], v => fmtCompact(v));
  document.getElementById('hs-pop-d').innerHTML = `people on Earth in <b>${wp[0]}</b>`;
  countUp(document.getElementById('hs-gdp'), wg[1], v => fmtUSDmillions(v));
  document.getElementById('hs-gdp-d').innerHTML = `of output in <b>${wg[0]}</b>, current US$`;
  const lives = REAL.map(c => latest(c, 'life')).filter(Boolean).map(p => p[1]);
  countUp(document.getElementById('hs-life'), median(lives), v => v.toFixed(1) + ' yrs');
  countUp(document.getElementById('hs-n'), REAL.length, v => String(Math.round(v)));
  const covered = REAL.reduce((a, c) => a + latest(c, 'pop')[1], 0);
  document.getElementById('hs-share').textContent =
    (covered / wp[1] * 100).toFixed(0) + '% of humanity lives in them';

  /* world charts */
  document.getElementById('ch-worldpop').innerHTML =
    lineChart([{ label: 'World', color: '#12242f', pts: series(WORLD, 'pop') }], 'pop', { h: 260 });
  document.getElementById('ch-worldgdp').innerHTML =
    lineChart([{ label: 'World', color: '#0d7a5f', pts: series(WORLD, 'gdp') }], 'gdp', { h: 260 });

  /* top 10 by population */
  const top = REAL.slice().sort((a, b) => latest(b, 'pop')[1] - latest(a, 'pop')[1]).slice(0, 10);
  document.getElementById('top10').innerHTML = hbars(top.map(c => ({
    label: c.name, value: latest(c, 'pop')[1], color: countryColor(c.code),
    href: 'country.html?c=' + c.code,
  })), 'pop');

  /* indicator chips */
  document.getElementById('ind-chips').innerHTML = IND_KEYS.map(k =>
    `<a class="chip" href="rankings.html?ind=${k}" style="text-decoration:none;">${INDICATORS[k].label}</a>`).join('');

  /* country grid */
  const grid = document.getElementById('grid');
  const note = document.getElementById('grid-note');
  function card(c) {
    const p = latest(c, 'pop'), g = latest(c, 'gdp'), l = latest(c, 'life');
    return `<a class="country-card" href="country.html?c=${c.code}">
      <div class="top">
        <span class="code-badge" style="background:${countryColor(c.code)}">${c.code}</span>
        <span><span class="nm">${esc(c.name)}</span><br><span class="meta">${esc(c.capital)} · ${esc(c.region)}</span></span>
      </div>
      <div class="figs">
        <div><div class="fk">Population ${p[0]}</div><div class="fv num">${fmtCompact(p[1])}</div></div>
        <div><div class="fk">GDP ${g[0]}</div><div class="fv num">${fmtUSDmillions(g[1])}</div></div>
        <div><div class="fk">Life exp. ${l[0]}</div><div class="fv num">${l[1].toFixed(1)} yrs</div></div>
      </div>
      <div class="spark">${sparkline(series(c, 'pop'), countryColor(c.code))}</div>
    </a>`;
  }
  function render() {
    const q = document.getElementById('cq').value.trim().toLowerCase();
    const sort = document.getElementById('csort').value;
    let list = REAL.filter(c => !q || c.name.toLowerCase().includes(q) || (c.capital || '').toLowerCase().includes(q));
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => (latest(b, sort) || [0, -1])[1] - (latest(a, sort) || [0, -1])[1]);
    grid.innerHTML = list.map(card).join('');
    note.textContent = list.length === REAL.length
      ? 'Population sparklines run 2000 to the latest year. Click a card for the full profile.'
      : `Showing ${list.length} of ${REAL.length} countries.`;
  }
  document.getElementById('cq').addEventListener('input', render);
  document.getElementById('csort').addEventListener('change', render);
  render();
});
