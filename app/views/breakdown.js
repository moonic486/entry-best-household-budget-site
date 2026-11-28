// The visual argument: what share of the month each category takes, how it
// compares with a published national share, and where your saving rate sits
// against the national rate. Filters and sort are real; the figures re-read
// the same plan as the ledger.
import { CE_SHARES, CE_FACTS, SAVING_TREND } from '../data.js';
import { money, pct, monthShort } from '../format.js';
import { calculate, mapFilter } from '../calc.js';
import { plan } from '../store.js';
import { arrow, escape, legend, pageIntro } from '../ui.js';
import { donut, lineChart, shelfBars, stackedBar } from '../charts.js';

const FILTERS = [
  { id: 'all', label: 'All spending' },
  { id: 'fixed', label: 'Fixed' },
  { id: 'flexible', label: 'Flexible' },
  { id: 'need', label: 'Needs' },
  { id: 'want', label: 'Wants' },
];

const state = { filter: 'all', sort: 'amount', benchmark: true };

function visibleRows(result) {
  const rows = mapFilter(result.byCategory, state.filter);
  const sorted = [...rows];
  if (state.sort === 'amount') sorted.sort((a, b) => b.value - a.value);
  else sorted.sort((a, b) => a.label.localeCompare(b.label));
  return sorted;
}

function donutFor(result) {
  const rows = visibleRows(result);
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return donut(
    rows.map((row) => ({ label: row.label, value: row.value, color: row.color, display: money(row.value) })),
    {
      size: 300,
      stroke: 34,
      centerValue: money(total),
      centerLabel: state.filter === 'all' ? 'spent each month' : `${FILTERS.find((f) => f.id === state.filter)?.label.toLowerCase()} each month`,
      ariaLabel: `Spending by category: ${money(total)} in view`,
    },
  );
}

function legendFor(result) {
  const rows = visibleRows(result);
  return legend(
    rows.slice(0, 7).map((row) => ({
      label: row.label,
      color: row.color,
      display: `${money(row.value)} · ${pct(row.spendShare, 0)}`,
    })),
  );
}

function barsFor(result) {
  const rows = visibleRows(result);
  return shelfBars(
    rows.map((row) => ({
      label: row.label,
      value: row.value,
      share: row.spendShare,
      display: money(row.value),
      color: row.color,
      benchmark: state.benchmark ? row.benchmark : undefined,
      benchmarkLabel: row.benchmarkLabel,
    })),
    { rowHeight: 30, ariaLabel: 'Category amounts, with their share of total spending' },
  );
}

function renderCharts() {
  const result = calculate(plan);
  const rows = visibleRows(result);
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  const donutNode = document.getElementById('breakdown-donut');
  const legendNode = document.getElementById('breakdown-legend');
  const barsNode = document.getElementById('breakdown-bars');
  const countNode = document.getElementById('filter-count');
  const subNode = document.getElementById('breakdown-sub');
  if (donutNode) donutNode.innerHTML = donutFor(result);
  if (legendNode) legendNode.innerHTML = legendFor(result);
  if (barsNode) barsNode.innerHTML = barsFor(result);
  if (countNode) countNode.textContent = `${rows.length} ${rows.length === 1 ? 'line' : 'lines'} · ${money(total)}`;
  if (subNode) {
    const label = FILTERS.find((filter) => filter.id === state.filter)?.label ?? 'All spending';
    subNode.textContent = `${label} is ${pct(result.spent ? (total / result.spent) * 100 : 0, 0)} of the ${money(result.spent)} you spend. Shares below are of all spending.`;
  }
  const yourRate = document.getElementById('your-rate');
  if (yourRate) yourRate.textContent = pct(result.savingsRate, 1);
  const trendSub = document.getElementById('trend-sub');
  if (trendSub) {
    trendSub.textContent =
      result.savingsRate >= 5.4
        ? `Your plan leaves ${pct(result.savingsRate, 1)} — ${(result.savingsRate - 5.4).toFixed(1)} points above the 2025 national average.`
        : `Your plan leaves ${pct(result.savingsRate, 1)} — ${(5.4 - result.savingsRate).toFixed(1)} points below the 2025 national average.`;
  }
}

export function breakdownView() {
  const result = calculate(plan);
  const trend = SAVING_TREND.map((point) => ({ ...point, label: monthShort(point.month) }));
  const ceBar = stackedBar(CE_SHARES, { ariaLabel: 'US average spending shares, 2025' });

  return `${pageIntro(
    'The shape of the month',
    'Where the money sits.',
    `A household budget is a composition, not a single number. Filter the plan by fixed, flexible, need or want;
     compare each share with a published national share; then see your saving rate against the national one.`,
    `<div class="page-intro-links"><a href="#/plan">Back to the ledger ${arrow()}</a><a href="#/method">Sources ${arrow()}</a></div>`,
  )}
  <section class="breakdown-controls" aria-label="Chart controls">
    <div class="filter-chips" role="group" aria-label="Filter categories">
      ${FILTERS.map(
        (filter) => `<button type="button" class="chip${filter.id === state.filter ? ' is-active' : ''}" data-filter="${filter.id}" aria-pressed="${filter.id === state.filter}">${filter.label}</button>`,
      ).join('')}
    </div>
    <div class="breakdown-tools">
      <label class="select-label" for="sort">Order
        <select id="sort">
          <option value="amount"${state.sort === 'amount' ? ' selected' : ''}>Biggest first</option>
          <option value="label"${state.sort === 'label' ? ' selected' : ''}>A to Z</option>
        </select>
      </label>
      <label class="switch-label" for="benchmark-toggle">
        <span>US average markers</span>
        <input id="benchmark-toggle" type="checkbox"${state.benchmark ? ' checked' : ''} role="switch">
        <span class="switch" aria-hidden="true"></span>
      </label>
    </div>
  </section>

  <section class="breakdown-grid">
    <div class="chart-panel">
      <div class="chart-head">
        <div><p class="kicker">The whole circle</p><h2>Every dollar you spend</h2></div>
        <p class="chart-sub" id="breakdown-sub">All spending is 100% of the ${money(result.spent)} you spend.</p>
      </div>
      <div class="donut-layout">
        <div id="breakdown-donut">${donutFor(result)}</div>
        <ul class="legend breakdown-legend" id="breakdown-legend">${legendFor(result)}</ul>
      </div>
    </div>

    <div class="chart-panel">
      <div class="chart-head">
        <div><p class="kicker">On the shelf</p><h2>Plank by plank</h2></div>
        <p class="chart-sub" id="filter-count">${visibleRows(result).length} lines</p>
      </div>
      <div class="bars-wrap" id="breakdown-bars">${barsFor(result)}</div>
      <p class="legend-note"><span class="diamond" aria-hidden="true"></span> Diamond marks the published US average share of total spending, 2025. Hover any plank for its exact figures.</p>
    </div>
  </section>

  <section class="trend-panel">
    <div class="chart-head">
      <div><p class="kicker">The national weather</p><h2>Your saving rate, and everyone else’s</h2></div>
      <div class="rate-compare"><span><em id="your-rate">${pct(result.savingsRate, 1)}</em> your plan</span><span><em>5.4%</em> US average, 2025</span></div>
    </div>
    <div class="trend-layout">
      <div class="trend-chart">
        ${lineChart(trend, {
          min: 3,
          max: 7,
          average: 5.4,
          ariaLabel: 'US personal saving rate, monthly, January 2025 to October 2026',
        })}
        <p class="chart-source">BEA / FRED, PSAVERT, retrieved 28 November 2026. Monthly, seasonally adjusted annual rate.</p>
      </div>
      <div class="trend-note">
        <p class="trend-big">${pct(result.savingsRate, 1)}</p>
        <p>of your take-home is left this month.</p>
        <p id="trend-sub">Your plan leaves ${pct(result.savingsRate, 1)} — the comparison is with the 2025 national average.</p>
        <p class="small-print">The national rate covers every household: retirees, students, two-income families and people between jobs. It is a reference point, not a target. Your own essential costs and income shape the right rate.</p>
        <a class="text-link" href="#/goals">Turn the rate into a cushion ${arrow()}</a>
      </div>
    </div>
  </section>

  <section class="ce-panel">
    <div class="chart-head">
      <div><p class="kicker">A wider frame</p><h2>What the average US household spends</h2></div>
      <p class="chart-sub">BLS Consumer Expenditure Survey, 2025 · ${money(CE_FACTS.total)} average annual spending</p>
    </div>
    <div class="ce-bar">${ceBar}</div>
    <ul class="ce-legend">${CE_SHARES.map((item) => `<li><span class="legend-swatch" style="background:${item.color}"></span>${escape(item.label)}<em>${item.value}%</em></li>`).join('')}</ul>
    <div class="ce-facts">
      <div><strong>${money(CE_FACTS.housing)}</strong><span>average housing spend a year</span></div>
      <div><strong>${money(CE_FACTS.incomeBeforeTax)}</strong><span>average income before tax</span></div>
      <div><strong>33.9%</strong><span>of the average budget went to housing</span></div>
      <div><strong>12.4%</strong><span>went to pensions and personal insurance</span></div>
    </div>
    <p class="legend-note">Averages are pulled up by high-spending households. The Census median household income for 2025 was ${money(87460)}; the two figures measure different things and should not be read as the same household. <a href="#/insights">Read the data page ${arrow()}</a></p>
  </section>`;
}

export function mountBreakdown() {
  document.querySelectorAll('[data-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      state.filter = button.dataset.filter;
      document.querySelectorAll('[data-filter]').forEach((node) => {
        const active = node === button;
        node.classList.toggle('is-active', active);
        node.setAttribute('aria-pressed', String(active));
      });
      renderCharts();
    });
  });

  const sort = document.getElementById('sort');
  sort?.addEventListener('change', () => {
    state.sort = sort.value;
    renderCharts();
  });

  const benchmark = document.getElementById('benchmark-toggle');
  benchmark?.addEventListener('change', () => {
    state.benchmark = benchmark.checked;
    renderCharts();
  });

  renderCharts();
}
