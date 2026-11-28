// The data page: published figures, with a year and a publisher on every one,
// set beside the household decisions they inform. No live feed, no hidden
// denominator: averages are called averages and medians are called medians.
import { INCOME_TREND, SAVING_TREND, CPI_TREND, CE_SHARES, NATIONAL, CE_FACTS, INSIGHT_TIPS } from '../data.js';
import { money, pct, monthShort } from '../format.js';
import { arrow, escape, pageIntro, sourceTag } from '../ui.js';
import { columnChart, lineChart, ringGauge, stackedBar } from '../charts.js';

function trendData() {
  return SAVING_TREND.map((point) => ({ ...point, label: monthShort(point.month) }));
}

function tipList() {
  return INSIGHT_TIPS.map(
    (tip) => `<article class="tip">
      <p class="tip-rule" aria-hidden="true"></p>
      <h3>${escape(tip.title)}</h3>
      <p>${escape(tip.body)}</p>
      <a class="text-link" href="${tip.link}">${escape(tip.linkLabel)} ${arrow()}</a>
    </article>`,
  ).join('');
}

export function insightsView() {
  const income = NATIONAL[0];
  const saving = NATIONAL[1];
  const cpi = NATIONAL[2];
  const rent = NATIONAL[3];

  return `${pageIntro(
    'The data',
    'Five numbers, one household.',
    `A budget is local: your rent, your commute, your child’s shoes. These are the published figures that give those
     local decisions a frame — each with its year and publisher, and each with the caveat that makes it honest.`,
    `<div class="page-intro-links"><a href="#/method#data">Full source register ${arrow()}</a><a href="#/plan">Test them against your month ${arrow()}</a></div>`,
  )}

  <section class="insight-lead">
    <div class="lead-number">
      <p class="kicker">The median household</p>
      <p class="lead-value">${money(income.value)}</p>
      <p class="lead-caption">money income before taxes, 2025. Up 2.6% from $85,210 in 2024 — the highest on record in the series back to 1967.</p>
      <p class="lead-source">${sourceTag('2025', 'U.S. Census Bureau, CPS ASEC')}</p>
    </div>
    <div class="lead-chart">
      ${lineChart(
        INCOME_TREND.map((point) => ({ ...point, label: String(point.year) })),
        {
          min: 50000,
          max: 95000,
          width: 520,
          height: 300,
          yFormat: (value) => `$${Math.round(value / 1000)}k`,
          ariaLabel: 'Median household income, 2015 to 2025',
        },
      )}
      <p class="chart-source">Median household income, nominal dollars, 2015–2025. U.S. Census Bureau, CPS ASEC 2026; historical series via FRED (MEHOINUSA646N).</p>
    </div>
    <div class="lead-note">
      <p><strong>After tax and credits</strong>, the 2025 median was ${money(76060)}. That is closer to a number a household can budget with, though it is still a median across all household sizes.</p>
      <p>The average income before taxes in the BLS spending survey was ${money(CE_FACTS.incomeBeforeTax)} — much higher than the median, because a small number of high-income households pull the average up. Hutch does not treat the two as interchangeable.</p>
    </div>
  </section>

  <section class="insight-grid" aria-label="Key national figures">
    <article class="data-block data-block-wide">
      <div class="data-head">
        <div><p class="kicker">The saving rate</p><h2>${pct(saving.value, 1)} <span>average, 2025</span></h2></div>
        <p class="data-status">Latest month: <strong>${pct(SAVING_TREND[SAVING_TREND.length - 1].value, 1)}</strong> · Oct 2026</p>
      </div>
      <div class="data-chart">
        ${lineChart(trendData(), {
          min: 3,
          max: 7,
          average: 5.4,
          width: 900,
          height: 250,
          ariaLabel: 'US personal saving rate monthly, January 2025 to October 2026',
        })}
      </div>
      <p class="data-copy">Personal saving as a share of disposable personal income. The monthly series ran from 6.2% in April 2025 to 3.6% in September 2026, then 4.1% in October. A national average is a weather report, not a household instruction.</p>
      <p class="chart-source">BEA, Personal Saving Rate (PSAVERT), via FRED; retrieved 28 November 2026.</p>
    </article>

    <article class="data-block">
      <div class="data-head">
        <div><p class="kicker">Prices</p><h2>${pct(cpi.value, 1)} <span>Dec–Dec 2025</span></h2></div>
      </div>
      ${columnChart(CPI_TREND.map((point) => ({ ...point, label: String(point.year) })), {
        height: 210,
        color: 'var(--tangerine)',
        ariaLabel: 'CPI-U December to December change, 2021 to 2025',
      })}
      <p class="data-copy">All items, not seasonally adjusted. Food rose 3.1% over the year; energy rose 2.3%. On a $5,900 monthly plan, 2.7% is about ${money(5900 * 0.027)} a month.</p>
      <p class="chart-source">BLS, Consumer Price Index: 2025 in review.</p>
    </article>

    <article class="data-block">
      <div class="data-head">
        <div><p class="kicker">Housing</p><h2>${pct(rent.value, 1)} <span>of renters, 2023</span></h2></div>
      </div>
      <div class="rent-ring">
        ${ringGauge(rent.value, {
          size: 210,
          stroke: 18,
          color: 'var(--cobalt)',
          centerValue: pct(rent.value, 1),
          centerLabel: 'cost-burdened',
          ariaLabel: '49.7 percent of renter households are cost-burdened',
        })}
        <div class="rent-copy">
          <p><strong>21 million</strong> renter households spent more than 30% of income on housing in 2023.</p>
          <p>The median renter spent <strong>31.0%</strong>; the median homeowner with a mortgage spent 21.1%.</p>
        </div>
      </div>
      <p class="chart-source">U.S. Census Bureau, 2023 ACS 1-year estimates; HUD defines cost burden at more than 30% of income.</p>
    </article>

    <article class="data-block data-block-wide">
      <div class="data-head">
        <div><p class="kicker">The average budget</p><h2>${money(CE_FACTS.total)} <span>a year, 2025</span></h2></div>
        <p class="data-status">Average consumer unit, not median household</p>
      </div>
      <div class="ce-bar">${stackedBar(CE_SHARES, { ariaLabel: 'US average spending shares, 2025' })}</div>
      <ul class="ce-legend">${CE_SHARES.map((item) => `<li><span class="legend-swatch" style="background:${item.color}"></span>${escape(item.label)}<em>${item.value}%</em></li>`).join('')}</ul>
      <p class="data-copy">Housing was ${money(CE_FACTS.housing)} of that average year; food ${money(CE_FACTS.food)}; transport ${money(CE_FACTS.transport)}; health care ${money(CE_FACTS.health)}. Pensions and personal insurance took another ${money(CE_FACTS.pensions)}. The shares do not sum to 100 because of rounding and the “everything else” lines.</p>
      <p class="chart-source">BLS Consumer Expenditure Survey, 2025, Tables 1 and 2. Average annual expenditures: ${money(CE_FACTS.total)}.</p>
    </article>
  </section>

  <section class="insight-tips" aria-labelledby="tips-title">
    <div class="section-heading">
      <p class="kicker">What to do with it</p>
      <h2 id="tips-title">Four decisions the data can inform.</h2>
    </div>
    <div class="tips-grid">${tipList()}</div>
  </section>

  <section class="insight-close">
    <div>
      <p class="kicker">Now the useful part</p>
      <h2>Your household is not the average.</h2>
      <p>Use the national figures as a frame, then replace every one of them with your own line. The plan takes two minutes; the cushion takes as long as it takes.</p>
    </div>
    <div class="insight-close-actions">
      <a class="button button-primary" href="#/plan">Plan your month ${arrow()}</a>
      <a class="text-link" href="#/goals">Size the cushion ${arrow()}</a>
    </div>
  </section>`;
}
