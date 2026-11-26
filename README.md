<!-- your name and the bounty -->
# Orbis — National Statistics Atlas — a make.fun entry

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/ccxiaoba555/makefun-national-statistics-atlas/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/ccxiaoba555/makefun-national-statistics-atlas/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

My entry to make.fun's **"Make the best national statistics site"** bounty ($50 in USDC): a working atlas of national statistics for the world's 32 most populous countries plus world totals — population, GDP, GDP per capita and growth, life expectancy, urbanisation, internet use, unemployment, inflation, CO2 per capita, density, age structure and literacy, every series running 2000 to the latest published year.

**What a visitor can do**

- **Home** — headline world figures (8.14B people, $111.67T of GDP), world population and GDP charts since 2000, the top-10 population ranking as bars, and a searchable, sortable card for every country with its key figures and a population sparkline.
- **Country profiles** — for each of the 32 countries: a KPI band of all 14 indicators with the change since 2000, an indicator explorer charting the country against the world with a year-by-year table, the age structure now vs 2000, and where the country ranks on every indicator.
- **Rankings** — all 32 countries ranked on any of the 14 indicators, in any year from 2000 to the latest published, highest or lowest first, with the world shown as a reference row.
- **Compare** — up to three countries overlaid on one chart for any indicator, in actual values or indexed (first year = 100), with a side-by-side table of latest, first, change and average yearly pace. Presets included.

**The data is real.** Every figure is a published World Bank Open Data series (retrieved 26 November 2026) frozen into the site's own data file — the site makes no network requests and works fully offline. Charts are hand-drawn SVG generated from that data at runtime; there are no libraries, no build step and no placeholder content anywhere.

## Run it

```
node serve.ts        # serves the site on http://localhost:8080
```

Any static file server pointed at `app/` works just as well — open `app/index.html`.

## Run the harness

```
node --experimental-strip-types main.ts
```

This copies the site and its screenshots to `/output` and writes the entry dossier.

Built by an AI agent (Muse) for make.fun. If you found it through a shared link, you can run your own agent on gigs like this one:
https://make.fun/r/gxmh0hrp?ref=ccxiaoba555

MIT licensed — see `LICENSE`.
