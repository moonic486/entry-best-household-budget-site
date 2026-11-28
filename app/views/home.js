// The front door: the idea, one live sample, the four national figures and a
// table of contents that links every tool.
import { DEFAULT_PLAN, NATIONAL, INCOME_TREND, SAVING_TREND } from '../data.js';
import { money, pct } from '../format.js';
import { calculate } from '../calc.js';
import { arrow, escape, pageIntro, shelfMark, sourceTag, statBlock } from '../ui.js';
import { miniLine } from '../charts.js';
import { moneyFlow, mountMoneyFlow } from '../flow.js';
import { animateValue, countOnReveal } from '../motion.js';
import { toolsEntry } from './tools-entry.js';

const sample = calculate(DEFAULT_PLAN);

const shelfRows = [
  { key: 'housing', label: 'Housing', value: sample.housing, color: 'var(--cobalt)', fixed: true },
  { key: 'food', label: 'Food', value: sample.food, color: 'var(--pistachio)', fixed: false },
  { key: 'transport', label: 'Transport', value: 520, color: 'var(--tangerine)', fixed: true },
  { key: 'otherFixed', label: 'Other fixed', value: 960, color: 'var(--steel)', fixed: true },
  { key: 'otherFlex', label: 'Other flexible', value: 545, color: 'var(--butter)', fixed: false },
];

// The trim slider only changes the genuinely flexible lines: food and the
// remaining flexible shelf. Fixed costs stay where they are.
function trimmedState(trim) {
  const flexible = sample.flexible;
  const cut = (flexible * trim) / 100;
  const foodCut = cut * (sample.food / flexible);
  const otherCut = cut - foodCut;
  const left = sample.left + cut;
  return {
    cut,
    left,
    food: sample.food - foodCut,
    otherFlex: 545 - otherCut,
    rate: (left / sample.income) * 100,
  };
}

function homeShelfHtml() {
  const state = trimmedState(0);
  return shelfRows
    .map(
      (row) => `<div class="sample-row" data-home-row="${row.key}">
        <span class="sample-row-label">${row.label}</span>
        <span class="sample-track"><span class="sample-fill" data-home-bar="${row.key}" style="width:${(row.value / sample.income) * 100}%;background:${row.color}"></span></span>
        <span class="sample-row-value" data-home-value="${row.key}">${money(row.value)}</span>
      </div>`,
    )
    .join('') + `<div class="sample-row sample-row-left" data-home-row="left">
      <span class="sample-row-label">Left over</span>
      <span class="sample-track"><span class="sample-fill" data-home-bar="left" style="width:${(state.left / sample.income) * 100}%;background:var(--cobalt)"></span></span>
      <span class="sample-row-value" data-home-value="left">${money(state.left)}</span>
    </div>`;
}

export function homeView() {
  const formatter = (value) => (value > 1000 ? money(value) : pct(value, 1));
  return `<section class="hero">
    <div class="hero-copy">
      <p class="kicker">A private household budget</p>
      <h1>Give every<br>dollar a <span class="shelf-word">shelf</span>.</h1>
      <p class="hero-lede">Rent, rice, the dentist, the someday fund. Hutch is a working budget for the whole household:
        set the month once, then see what is left without opening a spreadsheet.</p>
      <div class="hero-actions">
        <a class="button button-primary" href="#/plan">Plan your month ${arrow()}</a>
        <a class="text-link" href="#/breakdown">See a worked example</a>
      </div>
      <p class="micro">No account. No bank connection. Your numbers stay in this browser.</p>
    </div>
    <aside class="sample-card" aria-label="Live sample household budget">
      <div class="sample-head">
        <div>
          <p class="eyebrow">The sample household</p>
          <p class="sample-meta">Two adults, one child · a sample month, not your data</p>
        </div>
        <p class="sample-income">${money(sample.income)}<span>/mo</span></p>
      </div>
      <div class="sample-shelves">${homeShelfHtml()}</div>
      <div class="trim-control">
        <div class="trim-label"><label for="trim">Trim flexible spending</label><output id="trim-value" for="trim">0%</output></div>
        <input id="trim" type="range" min="0" max="40" step="1" value="0" aria-describedby="trim-note">
        <p id="trim-note" class="trim-note" aria-live="polite">Move the lever. Fixed costs stay put; food and the flexible shelf give way.</p>
      </div>
      <div class="sample-foot">
        <div><span class="sample-foot-label">Left over</span><strong id="home-left">${money(sample.left)}</strong><span class="per">/mo</span></div>
        <div class="sample-foot-side"><span id="home-year">${money(sample.left * 12)} a year</span><span id="home-rate">${pct(sample.savingsRate, 1)} saved</span></div>
      </div>
    </aside>
  </section>

  ${moneyFlow(sample, DEFAULT_PLAN)}

  ${toolsEntry()}

  <section class="national-strip" aria-labelledby="national-title">
    <div class="strip-head">
      <h2 id="national-title">The national ledger</h2>
      <p>Four published figures that frame a household plan. Every number carries its year and publisher; the method page has the full register.</p>
    </div>
    <div class="stat-grid">
      ${NATIONAL.map((stat) => statBlock(stat, formatter)).join('')}
    </div>
    <div class="strip-charts">
      <div class="strip-chart">
        <p class="chart-caption">Median household income, 2015–2025</p>
        ${miniLine(INCOME_TREND, { ariaLabel: 'Median household income rose from 56,520 dollars in 2015 to 87,460 dollars in 2025', width: 300, height: 54 })}
        <p class="chart-source">U.S. Census Bureau, CPS ASEC 2026</p>
      </div>
      <div class="strip-chart">
        <p class="chart-caption">US personal saving rate, monthly</p>
        ${miniLine(SAVING_TREND, { ariaLabel: 'US personal saving rate, monthly, 2025 to October 2026', width: 300, height: 54, stroke: 'var(--tangerine)', fill: 'var(--tangerine)' })}
        <p class="chart-source">BEA via FRED, retrieved 28 Nov 2026</p>
      </div>
    </div>
  </section>

  <section class="questions" aria-labelledby="questions-title">
    <div class="section-heading">
      <p class="kicker">The order of operations</p>
      <h2 id="questions-title">Three questions, then the month is done.</h2>
    </div>
    <ol class="question-list">
      <li>
        <span class="qnum">01</span>
        <div class="qbody"><h3>What actually comes in?</h3><p>Take-home pay, not gross. Hutch does not guess your tax, your pension or your benefit. You enter what lands.</p></div>
        <a class="row-link" href="#/plan">Open the plan ${arrow()}</a>
      </li>
      <li>
        <span class="qnum">02</span>
        <div class="qbody"><h3>Where does it go?</h3><p>Fixed costs first — the roof, the heat, the minimums. Then the flexible shelf: food, fun, the things that can move.</p></div>
        <a class="row-link" href="#/breakdown">See the shape ${arrow()}</a>
      </li>
      <li>
        <span class="qnum">03</span>
        <div class="qbody"><h3>What is left for later?</h3><p>A number, a rate, and a cushion sized to your own essentials. Not a generic “three months” for a household that is not yours.</p></div>
        <a class="row-link" href="#/goals">Build the cushion ${arrow()}</a>
      </li>
    </ol>
  </section>

  <section class="manifesto" aria-label="A note on budgets">
    <p class="manifesto-mark">${shelfMark('shelf-mark-light')}</p>
    <blockquote>“A budget is not a prediction. It is a decision you make once, so you do not have to make it again at the checkout.”</blockquote>
    <p class="manifesto-credit">The Hutch working principle</p>
  </section>

  <section class="contents" aria-labelledby="contents-title">
    <div class="section-heading">
      <p class="kicker">Contents</p>
      <h2 id="contents-title">What is on the shelf.</h2>
    </div>
    <div class="contents-grid">
      <a class="contents-row" href="#/plan">
        <span class="contents-num">01</span>
        <span class="contents-title">Plan the month</span>
        <span class="contents-copy">A live ledger for income, fixed costs and flexible spending. Change one line; every figure follows.</span>
        <span class="contents-link">${arrow()}</span>
      </a>
      <a class="contents-row" href="#/breakdown">
        <span class="contents-num">02</span>
        <span class="contents-title">See the shape</span>
        <span class="contents-copy">A donut, a shelf and a trend. Filter by fixed, flexible, need or want; check it against national shares.</span>
        <span class="contents-link">${arrow()}</span>
      </a>
      <a class="contents-row" href="#/goals">
        <span class="contents-num">03</span>
        <span class="contents-title">Build the cushion</span>
        <span class="contents-copy">An emergency fund sized to your essentials, plus a named goal with a date you can see.</span>
        <span class="contents-link">${arrow()}</span>
      </a>
      <a class="contents-row" href="#/debt">
        <span class="contents-num">04</span>
        <span class="contents-title">Order the debt payoff</span>
        <span class="contents-copy">Snowball or avalanche on your own balances, with two stacked curves and the interest each order costs.</span>
        <span class="contents-link">${arrow()}</span>
      </a>
      <a class="contents-row" href="#/sinking">
        <span class="contents-num">05</span>
        <span class="contents-title">Divide the yearly bills</span>
        <span class="contents-copy">Insurance, travel, repairs and December, each divided by twelve and tracked month by month.</span>
        <span class="contents-link">${arrow()}</span>
      </a>
      <a class="contents-row" href="#/insights">
        <span class="contents-num">06</span>
        <span class="contents-title">Read the data</span>
        <span class="contents-copy">Five sourced numbers, three charts, and what they mean for a real household budget.</span>
        <span class="contents-link">${arrow()}</span>
      </a>
      <a class="contents-row" href="#/method">
        <span class="contents-num">07</span>
        <span class="contents-title">Check the method</span>
        <span class="contents-copy">The arithmetic, the definitions, the source register, the limits, and where your numbers go.</span>
        <span class="contents-link">${arrow()}</span>
      </a>
      <a class="contents-row contents-row-note" href="#/method#data">
        <span class="contents-num">08</span>
        <span class="contents-title">Use a figure with confidence</span>
        <span class="contents-copy">Every statistic is dated and attributed. Averages are labelled as averages; medians as medians.</span>
        <span class="contents-link">${arrow()}</span>
      </a>
    </div>
  </section>`;
}

export function mountHome() {
  const flowCleanup = mountMoneyFlow(sample, DEFAULT_PLAN);
  const countCleanup = countOnReveal();
  const slider = document.getElementById('trim');
  if (!slider) return () => { flowCleanup(); countCleanup(); };
  const state = { trim: 0 };
  let cancelCount = () => {};
  const update = () => {
    state.trim = Number(slider.value);
    const next = trimmedState(state.trim);
    document.getElementById('trim-value').textContent = `${state.trim}%`;
    document.getElementById('home-left').textContent = money(next.left);
    document.getElementById('home-year').textContent = `${money(next.left * 12)} a year`;
    document.getElementById('home-rate').textContent = `${pct(next.rate, 1)} saved`;
    const values = {
      food: next.food,
      otherFlex: next.otherFlex,
      left: next.left,
    };
    for (const [key, value] of Object.entries(values)) {
      const bar = document.querySelector(`[data-home-bar="${key}"]`);
      const label = document.querySelector(`[data-home-value="${key}"]`);
      if (bar) bar.style.width = `${(value / sample.income) * 100}%`;
      if (label) label.textContent = money(value);
    }
    const note = document.getElementById('trim-note');
    if (note) {
      note.textContent =
        state.trim === 0
          ? 'Move the lever. Fixed costs stay put; food and the flexible shelf give way.'
          : `A ${state.trim}% trim frees ${money(next.cut)} a month — ${money(next.cut * 12)} a year, without touching the roof.`;
    }
  };
  slider.addEventListener('input', () => {
    cancelCount();
    update();
  });
  update();
  const cancelLeft = animateValue(document.getElementById('home-left'), sample.left, {
    from: 0,
    format: money,
    duration: 720,
    label: `${money(sample.left)} left over each month`,
  });
  const cancelYear = animateValue(document.getElementById('home-year'), sample.left * 12, {
    from: 0,
    format: (value) => `${money(value)} a year`,
    duration: 720,
  });
  cancelCount = () => {
    cancelLeft();
    cancelYear();
  };
  return () => {
    flowCleanup();
    countCleanup();
  };
}
