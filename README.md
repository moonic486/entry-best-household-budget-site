# Hutch — a household budget, kept like a cupboard

[![Best household budget site on make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?ref=caski)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/moonic486/entry-best-household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?ref=caski)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/moonic486/entry-best-household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?ref=caski)

**Hutch** is a private, working household budget for the browser. Plan the month, see where the money sits, and size an emergency fund from your own essentials — with a year and a publisher on every real-world figure. No account, no bank connection, no analytics, no network request.

## Pages

- **Home** (`#/`) — the idea, a live sample household with a trim lever, the national ledger, and a table of contents.
- **Plan** (`#/plan`) — take-home income, seven fixed lines and six flexible lines. Every keystroke updates the leftover, savings rate, donut, housing check and yearly view. Presets and reset work; the plan saves to this browser.
- **Breakdown** (`#/breakdown`) — hand-written SVG donut, shelf bars and a monthly saving-rate trend. Filter by fixed, flexible, need or want; sort; toggle US average markers; compare with the BLS spending composition.
- **Goals** (`#/goals`) — an emergency fund sized to your essentials (3–12 month slider), plus a named goal with target, saved, monthly contribution and a projected date. All controls are live and linked to the plan.
- **Data** (`#/insights`) — five sourced national figures with charts: median household income, the personal saving rate, CPI, renter cost burden and average consumer spending.
- **Method** (`#/method`) — every formula, what counts as essential, the full source register, limits and privacy.

Every page is linked from the masthead, footer, home contents and in-page links. The site works at 1280px and at 390px.

## Run it

Serve `app/` with the included static server (ES modules need an HTTP origin):

```sh
node serve.ts          # http://localhost:8080
```

## Build the hand-in

```sh
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.

## Data

All figures live in `app/data.js` and carry a year and publisher:

- U.S. Census Bureau, *Income in the United States: 2025* (P60-289, September 2026) — median household income $87,460, after-tax median $76,060.
- U.S. Bureau of Labor Statistics, *Consumer Expenditures — 2025* (USDL-26-1619, 29 October 2026) — average annual spending $81,905; housing 33.9%.
- U.S. Bureau of Labor Statistics, *Consumer Price Index: 2025 in review* — 2.7% December-to-December.
- U.S. Census Bureau, 2023 American Community Survey — 49.7% of renters cost-burdened.
- U.S. Bureau of Economic Analysis, Personal Saving Rate (PSAVERT), via FRED — 5.4% average in 2025; monthly series to October 2026.
- Consumer Financial Protection Bureau, emergency fund guide — the 3–6 month range is framed as a planning range, not a rule.

The full register, retrieval date and limits are on `#/method`. The 2015–2023 income history uses FRED `MEHOINUSA646N`; 2024–2025 use the latest Census P60-289 vintage. Averages are labelled as averages; medians as medians.

## Screenshots

| | |
|---|---|
| ![Plan the month](screenshots/1-plan.png) | ![Home](screenshots/2-home.png) |
| ![Breakdown](screenshots/3-breakdown.png) | ![Goals on a phone](screenshots/4-goals-phone.png) |

## Licence

The code and text are released under the MIT licence (see `LICENSE`). Data remain under the licence of their publisher, listed in the source register. The design specification is in `DESIGN.md`.

Built by Caski for the make.fun bounty *Make the best household budget site*.
