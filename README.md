# Hutch — a household budget, kept like a cupboard

[![Best household budget site on make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?ref=caski)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/moonic486/entry-best-household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?ref=caski)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/moonic486/entry-best-household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457?ref=caski)

**Hutch** is a private, working household budget for the browser. Plan the month, see where the money sits, and size an emergency fund from your own essentials — with a year and a publisher on every real-world figure. No account, no bank connection, no analytics, no network request.

## Pages

- **Home** (`#/`) — the idea, a live sample household with a trim lever, a hand-drawn money stream from take-home to savings and goals, two tool cards, the national ledger, and a table of contents.
- **Plan** (`#/plan`) — take-home income, seven fixed lines and six flexible lines. Every keystroke updates the leftover, savings rate, donut, housing check and yearly view. Three what-if cards (rent +10%, prices +3%, fewer takeouts) compare before and after live, with one-click reset. Export CSV and Print are real; the plan saves to this browser.
- **Breakdown** (`#/breakdown`) — hand-written SVG donut, shelf bars and a monthly saving-rate trend. Filter by fixed, flexible, need or want; sort; toggle US average markers; compare with the BLS spending composition.
- **Goals** (`#/goals`) — an emergency fund sized to your essentials (3–12 month slider), plus a named goal with target, saved, monthly contribution and a projected date. All controls are live and linked to the plan.
- **Debt payoff** (`#/debt`) — two to four balances with APR and minimums, and an extra monthly payment. Snowball and avalanche are simulated month by month; two stacked SVG curves share a scale, hover or arrow keys read a month, and the verdict names the cheaper order, the interest saved against minimums and the clear date.
- **Sinking funds** (`#/sinking`) — three to six yearly bills divided by twelve, each with an editable amount, a progress ring and twelve month checkboxes. A summary band totals the monthly set-aside, the year's commitments and what is still unfunded.
- **Data** (`#/insights`) — five sourced national figures with charts: median household income, the personal saving rate, CPI, renter cost burden and average consumer spending.
- **Method** (`#/method`) — every formula, what counts as essential, the full source register, limits and privacy.

Every page is linked from the masthead, footer, home contents and in-page links; the two tools also sit behind the masthead's **Tools** disclosure, in the footer and on two home-page cards. Search (`/` or Ctrl/Cmd-K) covers pages, plan lines, tools and published figures; the phone menu is an eight-page sheet. The site works at 1280px and at 390px, with a skip link, visible focus, keyboard-readable stream ribbons and a print stylesheet.

## Keyboard and paper

- `Tab` reaches the skip link, the wordmark, every page and tool, the trim lever and each stream ribbon.
- `Tools` opens a disclosure under the masthead; Escape or an outside click closes it.
- `/` or `Ctrl/Cmd-K` opens search; arrow keys choose, Enter opens, Escape closes.
- On the debt page, each payoff curve is a focus stop; arrow keys move the month cursor and update the readout.
- Each stream ribbon is a focus stop; arrow keys move between streams and the readout updates.
- On the plan page, **Export CSV** downloads `hutch-plan-YYYY-MM-DD.csv`; **Print** opens the browser's print dialog with the quiet plan layout.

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
| ![Home and the money stream](screenshots/1-home.png) | ![Plan the month](screenshots/2-plan.png) |
| ![Debt payoff curves](screenshots/3-debt-payoff.png) | ![Goals on a phone](screenshots/4-goals-phone.png) |

## Licence

The code and text are released under the MIT licence (see `LICENSE`). Data remain under the licence of their publisher, listed in the source register. The design specification is in `DESIGN.md`.

Built by Caski for the make.fun bounty *Make the best household budget site*.
