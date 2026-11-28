// The working ledger. Inputs update the store on every keystroke; the result
// panel, donut, legend, housing check and note are repainted from one
// calculate() call, so nothing on the page can disagree with anything else.
import { PRESETS, CATEGORIES } from '../data.js';
import { money, pct, amountFromInput } from '../format.js';
import { calculate, statusOf } from '../calc.js';
import { applyPreset, plan, resetPlan, setIncome, setValue, subscribe } from '../store.js';
import { arrow, escape, ledgerRow, pageIntro, sectionHead } from '../ui.js';
import { donut } from '../charts.js';
import { scenariosView, mountScenarios } from '../scenarios.js';
import { downloadCsv } from '../export.js';
import { animateValue } from '../motion.js';

function planDonut(result) {
  const top = result.byCategory.slice(0, 4);
  const otherSpend = result.byCategory.slice(4).reduce((sum, row) => sum + row.value, 0);
  const items = top.map((row) => ({ label: row.label, value: row.value, color: row.color, display: money(row.value) }));
  if (otherSpend > 0) items.push({ label: 'Everything else', value: otherSpend, color: 'var(--sand)', display: money(otherSpend) });
  if (result.left > 0) items.push({ label: 'Left over', value: result.left, color: 'var(--citrus)', display: money(result.left) });
  return donut(items, {
    size: 248,
    stroke: 26,
    centerValue: result.left >= 0 ? pct(result.savingsRate, 1) : money(result.left),
    centerLabel: result.left >= 0 ? 'left of take-home' : 'over budget',
    ariaLabel: `Where the ${money(result.income)} month goes`,
  });
}

function planLegend(result) {
  const items = [
    { label: 'Housing', value: result.housing, color: 'var(--cobalt)' },
    { label: 'Other fixed', value: result.fixed - result.housing, color: 'var(--steel)' },
    { label: 'Flexible', value: result.flexible, color: 'var(--pistachio)' },
    { label: 'Left over', value: Math.max(0, result.left), color: 'var(--citrus)' },
  ];
  return items
    .map(
      (item) => `<li><span class="legend-swatch" style="background:${item.color}"></span>
        <span class="legend-label">${item.label}</span>
        <span class="legend-value">${money(item.value)}<em>${pct(result.income ? (item.value / result.income) * 100 : 0, 0)}</em></span></li>`,
    )
    .join('');
}

function housingNote(result) {
  if (result.income === 0) return 'Add take-home pay to test the housing line.';
  if (result.housingShare > 33.9) {
    return `Housing is ${pct(result.housingShare, 1)} of take-home. The HUD guideline is 30% of income; average US housing spending was 33.9% in 2025.`;
  }
  if (result.housingShare > 30) {
    return `Housing is ${pct(result.housingShare, 1)} of take-home — over the 30% HUD guideline, which uses income. Average US housing spending was 33.9% in 2025.`;
  }
  return `Housing is ${pct(result.housingShare, 1)} of take-home, under the 30% HUD guideline (which uses income). Average US housing spending was 33.9% in 2025.`;
}

function resultNote(result) {
  if (result.income === 0) return 'Start with the money that actually lands in the account.';
  if (result.left < 0) {
    return `The month is short by ${money(Math.abs(result.left))}. Nothing here is a judgement — the fastest lever is usually the flexible shelf, and the fixed column is worth a second look.`;
  }
  if (result.savingsRate < 5) {
    return `Only ${pct(result.savingsRate, 1)} is left over. A $50 automatic transfer is ${pct((50 / result.income) * 100, 1)} of take-home; small, but it starts the cushion.`;
  }
  if (result.savingsRate < 15) {
    return `You are ahead of the 5.4% national saving rate. The next raise is the easiest time to move the rate: send half of it to the cushion before it becomes ordinary spending.`;
  }
  return `${money(result.left * 12)} a year is left over at this pace — about ${((result.left * 12) / Math.max(1, result.essential)).toFixed(1)} months of essentials. Point it somewhere deliberate.`;
}

export function planView() {
  const result = calculate(plan);
  const status = statusOf(result);
  const presetOptions = PRESETS.map(
    (preset) => `<option value="${preset.id}"${preset.id === (plan.presetId ?? 'sample') ? ' selected' : ''}>${escape(preset.label)}</option>`,
  ).join('') + `<option value="custom"${plan.presetId === 'custom' ? ' selected' : ''}>Custom plan</option>`;

  return `<div class="print-only print-head"><span>Hutch · household plan</span><span>${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span></div>
  ${pageIntro(
    'The monthly ledger',
    'Your month, on one shelf.',
    `Start with what actually lands in the account. Every change here is live: the donut, the rate and the
     housing check all read from the same arithmetic.`,
    `<div class="plan-toolbar" id="plan-tools">
      <label class="select-label" for="preset">Start from
        <select id="preset">${presetOptions}</select>
      </label>
      <button class="text-button" type="button" id="reset-plan">Reset to sample</button>
      <span class="plan-tool-sep" aria-hidden="true"></span>
      <button class="text-button tool-button" type="button" id="export-csv">Export CSV</button>
      <button class="text-button tool-button" type="button" id="print-plan">Print</button>
      <a class="text-button tool-button" href="#/plan#scenarios">What if?</a>
      <span class="save-state" id="save-state" aria-live="polite">Saved in this browser</span>
      <span class="sr-only" id="export-status" aria-live="polite"></span>
    </div>`,
  )}
  <section class="plan-layout">
    <form class="plan-form" id="plan-form" autocomplete="off" novalidate>
      <div class="ledger-columns">
        <div class="ledger-column">
          <div class="ledger-block">
            ${sectionHead('Money in', 'Take-home pay, not gross.', 'money-in')}
            ${ledgerRow('in-earner1', 'Earner one', 'Take-home pay', plan.income.earner1, 'income', 'earner1')}
            ${ledgerRow('in-earner2', 'Earner two', 'Take-home pay', plan.income.earner2, 'income', 'earner2')}
            ${ledgerRow('in-other', 'Other income', 'Benefits, side work', plan.income.other, 'income', 'other')}
            <div class="ledger-total"><span>Money in</span><strong id="sub-income">${money(result.income)}</strong></div>
          </div>

          <div class="ledger-block">
            ${sectionHead('Fixed costs', 'Bills you cannot skip.', 'fixed-costs')}
            ${CATEGORIES.filter((category) => category.group === 'fixed')
              .map((category) =>
                ledgerRow(`in-${category.key}`, category.label, category.hint, plan.values[category.key], 'value', category.key),
              )
              .join('')}
            <div class="ledger-total"><span>Fixed costs</span><strong id="sub-fixed">${money(result.fixed)}</strong></div>
          </div>
        </div>

        <div class="ledger-column">
          <div class="ledger-block">
            ${sectionHead('Flexible spending', 'The shelf with wiggle room.', 'flexible-spending')}
            ${CATEGORIES.filter((category) => category.group === 'flexible')
              .map((category) =>
                ledgerRow(`in-${category.key}`, category.label, category.hint, plan.values[category.key], 'value', category.key),
              )
              .join('')}
            <div class="ledger-total"><span>Flexible spending</span><strong id="sub-flex">${money(result.flexible)}</strong></div>
          </div>
          <p class="form-footnote">Hutch does not deduct tax, pension contributions or student-loan repayments. If they leave your account, add them to the fixed column so the month stays honest.</p>

          <div class="plan-year">
            <p class="kicker">The year, at this pace</p>
            <div class="plan-year-grid">
              <div><strong id="year-left">${money(result.annualLeft)}</strong><span>left over</span></div>
              <div><strong id="year-months">${((result.annualLeft) / Math.max(1, result.essential)).toFixed(1)}</strong><span>months of essentials</span></div>
              <div><strong id="year-rate">${pct(result.savingsRate, 1)}</strong><span>savings rate</span></div>
            </div>
            <a class="text-link" href="#/goals">Put the leftover to work ${arrow()}</a>
          </div>
        </div>
      </div>
    </form>

    <aside class="result-panel" aria-labelledby="result-title">
      <div class="result-head">
        <p class="eyebrow" id="result-title">The result</p>
        <p class="result-status status-${status.tone}" id="result-status"><span class="status-dot"></span>${escape(status.title)}</p>
      </div>
      <div class="result-big">
        <strong id="result-left">${money(result.left)}</strong>
        <span class="per">/mo left</span>
      </div>
      <p class="result-note" id="result-note">${escape(resultNote(result))}</p>

      <div class="result-visual">
        <div class="result-donut" id="plan-donut">${planDonut(result)}</div>
        <ul class="legend result-legend" id="plan-legend">${planLegend(result)}</ul>
      </div>

      <dl class="result-metrics">
        <div><dt>Savings rate</dt><dd id="metric-rate">${pct(result.savingsRate, 1)}</dd></div>
        <div><dt>Housing</dt><dd id="metric-housing">${pct(result.housingShare, 1)}</dd></div>
        <div><dt>Left over / year</dt><dd id="metric-year">${money(result.annualLeft)}</dd></div>
      </dl>

      <div class="housing-check">
        <div class="housing-check-head"><span>Housing check</span><span id="housing-line">${pct(result.housingShare, 1)} of take-home</span></div>
        <div class="housing-track"><span class="housing-fill" id="housing-fill" style="width:${Math.min(100, (result.housingShare / 50) * 100)}%"></span><span class="housing-marker" style="left:60%"><em>30%</em></span></div>
        <p class="housing-note" id="housing-note">${escape(housingNote(result))}</p>
      </div>

      <div class="result-actions">
        <button class="button button-primary" type="button" id="save-plan">Save plan</button>
        <a class="text-link" href="#/breakdown">Open the breakdown ${arrow()}</a>
      </div>
    </aside>
  </section>
  <div class="mobile-result" aria-live="polite">
    <span class="mobile-result-label">Left over</span>
    <strong id="m-left">${money(result.left)}</strong>
    <span id="m-rate">${pct(result.savingsRate, 1)} saved</span>
  </div>
  ${scenariosView()}
  <section class="plan-close">
    <div>
      <p class="kicker">What next</p>
      <h2>Numbers are only useful if they change a decision.</h2>
    </div>
    <div class="plan-close-links">
      <a href="#/breakdown"><strong>See the shape of it</strong><span>Donut, shelf bars, filters and the national trend.</span></a>
      <a href="#/goals"><strong>Turn the leftover into a cushion</strong><span>An emergency fund sized to your essentials, and a named goal.</span></a>
    </div>
  </section>`;
}

export function mountPlan() {
  const form = document.getElementById('plan-form');
  const preset = document.getElementById('preset');
  const reset = document.getElementById('reset-plan');
  const save = document.getElementById('save-plan');
  const saveState = document.getElementById('save-state');
  const exportButton = document.getElementById('export-csv');
  const printButton = document.getElementById('print-plan');
  const exportStatus = document.getElementById('export-status');
  let firstPaint = true;
  let cancelCount = () => {};

  const refresh = (animate = false) => {
    const result = calculate(plan);
    const status = statusOf(result);
    const set = (id, text) => {
      const node = document.getElementById(id);
      if (node) node.textContent = text;
    };
    set('sub-income', money(result.income));
    set('sub-fixed', money(result.fixed));
    set('sub-flex', money(result.flexible));
    if (animate) {
      cancelCount();
      cancelCount = animateValue(document.getElementById('result-left'), result.left, {
        from: 0,
        format: money,
        duration: 720,
        label: `${money(result.left)} left over each month`,
      });
    } else {
      cancelCount();
      set('result-left', money(result.left));
    }
    set('m-left', money(result.left));
    set('result-note', resultNote(result));
    set('metric-rate', pct(result.savingsRate, 1));
    set('metric-housing', pct(result.housingShare, 1));
    set('metric-year', money(result.annualLeft));
    set('housing-line', `${pct(result.housingShare, 1)} of take-home`);
    set('housing-note', housingNote(result));
    set('year-left', money(result.annualLeft));
    set('year-months', ((result.annualLeft) / Math.max(1, result.essential)).toFixed(1));
    set('year-rate', pct(result.savingsRate, 1));
    set('m-rate', `${pct(result.savingsRate, 1)} saved`);

    const statusNode = document.getElementById('result-status');
    if (statusNode) {
      statusNode.className = `result-status status-${status.tone}`;
      statusNode.innerHTML = `<span class="status-dot"></span>${escape(status.title)}`;
    }
    const donutNode = document.getElementById('plan-donut');
    if (donutNode) donutNode.innerHTML = planDonut(result);
    const legendNode = document.getElementById('plan-legend');
    if (legendNode) legendNode.innerHTML = planLegend(result);
    const fill = document.getElementById('housing-fill');
    if (fill) {
      fill.style.width = `${Math.min(100, (result.housingShare / 50) * 100)}%`;
      fill.className = `housing-fill ${result.housingShare > 30 ? 'is-over' : 'is-under'}`;
    }
    if (saveState) saveState.textContent = 'Saved in this browser';
  };

  if (form) {
    form.addEventListener('input', (event) => {
      const input = event.target.closest('[data-bind]');
      if (!input) return;
      const value = amountFromInput(input.value);
      if (input.dataset.bind === 'income') setIncome(input.dataset.key, value);
      else setValue(input.dataset.key, value);
      refresh();
    });
  }

  if (preset) {
    preset.addEventListener('change', () => {
      applyPreset(preset.value);
      window.dispatchEvent(new CustomEvent('hutch:refresh', { detail: { keepScroll: true } }));
    });
  }

  if (reset) {
    reset.addEventListener('click', () => {
      resetPlan();
      window.dispatchEvent(new CustomEvent('hutch:refresh', { detail: { keepScroll: true } }));
    });
  }

  if (save) {
    save.addEventListener('click', () => {
      if (saveState) saveState.textContent = 'Saved just now';
      save.classList.add('is-saved');
      window.setTimeout(() => save.classList.remove('is-saved'), 1200);
    });
  }

  if (exportButton) {
    exportButton.addEventListener('click', () => {
      try {
        const file = downloadCsv(plan);
        if (exportStatus) exportStatus.textContent = `CSV downloaded: ${file.name}`;
      } catch {
        if (exportStatus) exportStatus.textContent = 'The browser blocked the download. Use Print instead.';
      }
    });
  }

  if (printButton) {
    printButton.addEventListener('click', () => {
      if (exportStatus) exportStatus.textContent = 'Opening the print dialog.';
      window.print();
    });
  }

  const scenarioCleanup = mountScenarios();
  const unsubscribe = subscribe(() => refresh(false));
  refresh(firstPaint);
  firstPaint = false;

  return () => {
    unsubscribe();
    scenarioCleanup();
  };
}
