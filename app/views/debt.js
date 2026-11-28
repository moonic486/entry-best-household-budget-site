// The debt shelf: two to four balances, one extra payment, and two honest
// payoff orders. The ledger, the verdict, the stacked areas and the month
// readout are all painted from the same compareDebts() result.
import { DEBT_COLORS } from '../tool-data.js';
import { compareDebts } from '../debt.js';
import { debtAreaChart } from '../debt-chart.js';
import { money, pct, amountFromInput } from '../format.js';
import { debtState, setDebtExtra, updateDebt, addDebt, removeDebt, resetDebts } from '../toolstore.js';
import { arrow, escape, pageIntro } from '../ui.js';

const STRATEGY = {
  snowball: { label: 'Snowball', note: 'Smallest balance first' },
  avalanche: { label: 'Avalanche', note: 'Highest rate first' },
};

function chartDebts(model) {
  return [...model.debts]
    .map((debt) => ({ ...debt, color: DEBT_COLORS[model.debts.findIndex((entry) => entry.id === debt.id) % DEBT_COLORS.length] }))
    .sort((a, b) => b.balance - a.balance);
}

function monthsText(months) {
  if (!Number.isFinite(months)) return '10 yr+';
  return `${months} mo`;
}

function debtRows() {
  const canRemove = debtState.items.length > 2;
  return debtState.items
    .map(
      (debt) => `<div class="debt-row" data-debt-row="${escape(debt.id)}">
        <label class="debt-name" for="debt-name-${escape(debt.id)}">
          <span class="sr-only">Debt name</span>
          <input id="debt-name-${escape(debt.id)}" type="text" maxlength="40" value="${escape(debt.name)}"
            data-debt-name="${escape(debt.id)}" autocomplete="off" spellcheck="false">
        </label>
        <label class="debt-field" data-label="Balance" for="debt-balance-${escape(debt.id)}">
          <span class="sr-only">${escape(debt.name)} balance</span>
          <span class="money-field"><span class="money-prefix" aria-hidden="true">$</span>
            <input id="debt-balance-${escape(debt.id)}" type="number" inputmode="decimal" min="0" max="1000000" step="100"
              value="${Math.round(debt.balance)}" data-debt-field="balance" data-debt-id="${escape(debt.id)}" autocomplete="off"></span>
        </label>
        <label class="debt-field" data-label="APR" for="debt-apr-${escape(debt.id)}">
          <span class="sr-only">${escape(debt.name)} annual rate</span>
          <span class="money-field"><input id="debt-apr-${escape(debt.id)}" type="number" inputmode="decimal" min="0" max="60" step="0.1"
            value="${debt.apr}" data-debt-field="apr" data-debt-id="${escape(debt.id)}" autocomplete="off"><span class="debt-suffix" aria-hidden="true">%</span></span>
        </label>
        <label class="debt-field" data-label="Minimum" for="debt-min-${escape(debt.id)}">
          <span class="sr-only">${escape(debt.name)} minimum payment</span>
          <span class="money-field"><span class="money-prefix" aria-hidden="true">$</span>
            <input id="debt-min-${escape(debt.id)}" type="number" inputmode="decimal" min="0" max="100000" step="5"
              value="${Math.round(debt.min)}" data-debt-field="min" data-debt-id="${escape(debt.id)}" autocomplete="off"></span>
        </label>
        <button class="debt-remove" type="button" data-debt-remove="${escape(debt.id)}"
          aria-label="Remove ${escape(debt.name)}" ${canRemove ? '' : 'disabled'}>×</button>
      </div>`,
    )
    .join('');
}

function verdictBody(model) {
  if (model.empty) {
    return `<h2 id="debt-verdict-title">Nothing to pay</h2>
      <p class="debt-sentence" id="debt-sentence">Every balance is already at zero. Add a balance above and both orders will draw a curve.</p>
      <div class="debt-score">
        <div class="debt-score-main"><span>Balances left</span><strong>0</strong><em>no interest to pay</em></div>
        <div class="debt-score-side"><div><strong>${money(0)}</strong><span>owed today</span></div><div><strong>${money(0)}</strong><span>interest</span></div></div>
      </div>
      <p class="debt-saving">Nothing is hidden: a zero balance is a real answer, and the curves stay flat at zero.</p>`;
  }
  if (!model.winner) {
    return `<h2 id="debt-verdict-title">Raise the extra payment</h2>
      <p class="debt-sentence" id="debt-sentence">At ${money(model.avalanche.monthlyBudget)} a month the interest outruns the payment on these balances. One order cannot beat the other while neither clears.</p>
      <div class="debt-score">
        <div class="debt-score-main"><span>At this payment</span><strong>—</strong><em>no clear date</em></div>
        <div class="debt-score-side"><div><strong>${money(model.avalanche.monthlyBudget)}</strong><span>paid each month</span></div><div><strong>${money(model.avalanche.minimumTotal)}</strong><span>of minimums</span></div></div>
      </div>
      <p class="debt-saving">Add to the extra amount above and watch both curves turn down. The balances never fall while the interest is larger than the payment.</p>`;
  }
  const loser = model.winner === 'avalanche' ? 'snowball' : 'avalanche';
  const best = model.best;
  const savings = model.avalanche.extraPayment === 0
    ? `No extra payment is added, so the minimums set the pace.`
    : model.interestSaved !== null
      ? `<strong>${money(model.interestSaved)}</strong> less interest than paying minimums alone, and ${Math.max(0, model.baseline.months - best.months)} months sooner.`
      : `Minimums alone would not clear these balances within ten years, so the extra payment is doing the work.`;
  const gapLabel = model.strategyGap > 0 ? `less than ${STRATEGY[loser].label.toLowerCase()}` : `with ${STRATEGY[loser].label.toLowerCase()}`;
  const gapValue = model.strategyGap > 0 ? money(model.strategyGap) : 'Level';
  return `<h2 id="debt-verdict-title">${escape(model.headline)}</h2>
    <p class="debt-sentence" id="debt-sentence">${escape(model.sentence)}</p>
    <div class="debt-score">
      <div class="debt-score-main"><span>${STRATEGY[model.winner].label}</span><strong id="debt-rec-months">${best.months}</strong><em>months to clear</em></div>
      <div class="debt-score-side">
        <div><strong id="debt-rec-interest">${money(best.totalInterest)}</strong><span>total interest</span></div>
        <div><strong id="debt-rec-saving">${gapValue}</strong><span>${gapLabel}</span></div>
      </div>
    </div>
    <p class="debt-saving">${savings}</p>`;
}

function legendHtml(model) {
  return `<ul class="debt-legend-list">
    ${chartDebts(model)
      .map(
        (debt) => `<li><span class="legend-swatch" style="background:${debt.color}"></span>
          <span class="debt-legend-name">${escape(debt.name)}</span>
          <strong>${money(debt.balance)}</strong></li>`,
      )
      .join('')}
  </ul>`;
}

function readoutDefault(model) {
  if (model.empty) {
    return {
      title: 'No balances to compare',
      note: 'Add a balance above and both orders will draw a curve, month by month.',
    };
  }
  if (!model.winner) {
    return {
      title: 'Both orders at this payment',
      note: `Neither curve reaches zero in ten years. Raise the extra payment, then hover a month to compare the balances.`,
    };
  }
  return {
    title: 'Two orders, one scale',
    note: `${STRATEGY[model.winner].label}: ${model.best.months} months, ${money(model.best.totalInterest)} interest. Hover a curve for a month.`,
  };
}

function chartCards(model, maxMonth) {
  const narrow = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 520px)').matches;
  const size = narrow ? { width: 360, height: 240 } : { width: 600, height: 140 };
  return ['snowball', 'avalanche']
    .map((key) => {
      const schedule = model[key];
      const debts = chartDebts(model);
      const isWinner = model.winner === key;
      const aria = `${STRATEGY[key].label}, ${STRATEGY[key].note}: ${monthsText(schedule.months)}, ${money(schedule.totalInterest)} interest. Use the arrow keys to read each month.`;
      return `<article class="debt-chart-card${isWinner ? ' is-winner' : ''}">
        <header class="debt-chart-head">
          <div><p class="debt-chart-kicker">${STRATEGY[key].note}</p><h3>${STRATEGY[key].label}${isWinner ? '<span class="debt-winner-tag">Recommended</span>' : ''}</h3></div>
          <p class="debt-chart-figure"><strong>${Number.isFinite(schedule.months) ? schedule.months : '10+'}</strong><span>months</span></p>
        </header>
        <div class="debt-chart-wrap" data-debt-chart="${key}" tabindex="0" role="group" aria-label="${escape(aria)}" aria-describedby="debt-readout-note">
          ${debtAreaChart(schedule, debts, { maxMonth, ...size, ariaLabel: `${STRATEGY[key].label} stacked balance curve` })}
        </div>
        <footer class="debt-chart-foot">
          <span>${money(schedule.totalInterest)} interest</span>
          <span>clear ${model.payoffDate(schedule.months)}</span>
        </footer>
      </article>`;
    })
    .join('');
}

function compareSection(model) {
  const maxMonth = Math.max(
    1,
    ...[model.snowball, model.avalanche].map((schedule) => (Number.isFinite(schedule.months) ? schedule.months : Math.max(1, schedule.monthsShown))),
  );
  const copy = readoutDefault(model);
  return `<section class="debt-compare" aria-labelledby="debt-compare-title">
    <div class="debt-compare-head">
      <div>
        <p class="kicker">The payoff curves</p>
        <h2 id="debt-compare-title">The same balances, two orders.</h2>
        <div class="debt-legend" id="debt-legend">${legendHtml(model)}</div>
      </div>
      <div class="debt-compare-side">
        <span class="debt-total-label">Owed today</span>
        <strong>${money(model.avalanche.startTotal)}</strong>
        <span class="debt-total-note">across ${model.debts.length} balances</span>
      </div>
    </div>
    <div class="debt-readout" id="debt-readout" aria-live="polite">
      <span class="debt-readout-kicker">Hover or focus a curve</span>
      <strong id="debt-readout-title">${copy.title}</strong>
      <p id="debt-readout-note">${copy.note}</p>
    </div>
    <div class="debt-charts" id="debt-charts">${chartCards(model, maxMonth)}</div>
    <p class="debt-compare-foot">Interest is charged monthly at APR ÷ 12 before each payment. No new borrowing is assumed. The curves stop where the balance reaches zero.</p>
  </section>`;
}

export function debtView() {
  const model = compareDebts(debtState.items, debtState.extra);
  return `${pageIntro(
    'The debt shelf',
    'The order you pay changes the cost.',
    `Two to four balances, their minimums, and what you can spare each month.`,
    `<div class="page-intro-links"><a href="#/plan#fixed-costs">Check the debt line in the plan ${arrow()}</a><a href="#/method">How the arithmetic works ${arrow()}</a></div>`,
    'page-intro-tool',
  )}
  <section class="debt-workbench">
    <div class="debt-side">
    <div class="debt-ledger" id="debt-ledger">
      <div class="debt-ledger-head">
        <div><p class="kicker">Your balances</p><h2>What you owe now.</h2></div>
        <div class="debt-tools">
          <button class="text-button" type="button" id="debt-add" ${debtState.items.length >= 4 ? 'disabled' : ''}>Add a debt</button>
          <button class="text-button" type="button" id="debt-reset">Reset sample</button>
        </div>
      </div>
      <div class="debt-columns-head" aria-hidden="true">
        <span>Debt</span><span>Balance</span><span>APR</span><span>Minimum</span><span></span>
      </div>
      <div class="debt-rows" id="debt-rows">${debtRows()}</div>
      <div class="debt-extra">
        <div class="debt-extra-copy">
          <label for="debt-extra">Extra each month</label>
          <p>On top of every minimum. This is the money that changes the date.</p>
        </div>
        <span class="money-field"><span class="money-prefix" aria-hidden="true">$</span>
          <input id="debt-extra" type="number" inputmode="decimal" min="0" max="100000" step="25" value="${Math.round(debtState.extra)}" data-debt-extra autocomplete="off"></span>
      </div>
      <div class="debt-extra-range">
        <input id="debt-extra-range" type="range" min="0" max="1000" step="25" value="${Math.min(1000, Math.round(debtState.extra))}" aria-label="Extra monthly payment">
        <div class="range-scale"><span>$0</span><span>$250</span><span>$500</span><span>$1,000</span></div>
      </div>
      <p class="debt-ledger-note">APR is the yearly rate on the statement, not the monthly rate. A card at 26.9% is charged 26.9 ÷ 12 each month.</p>
    </div>
    <aside class="debt-verdict" aria-labelledby="debt-verdict-title">
      <p class="kicker">The verdict</p>
      <div id="debt-verdict-body">${verdictBody(model)}</div>
    </aside>
    </div>
    <div id="debt-compare-wrap">${compareSection(model)}</div>
  </section>
  <section class="debt-note-strip">
    <div><p class="kicker">The difference, in plain words</p><h2>Quick wins or a smaller bill?</h2></div>
    <div class="debt-note-copy">
      <p><strong>Snowball</strong> puts every spare dollar on the smallest balance. It closes an account sooner, which is the point: a household that has never finished a balance needs a visible win more than it needs the last dollar of interest.</p>
      <p><strong>Avalanche</strong> puts the same money on the highest rate. It usually costs less and can finish sooner, but the first account may take months to disappear. Neither is a rule; both are the same money in a different order.</p>
      <p>Hutch models the minimums exactly as entered and assumes no new borrowing. If the extra payment is smaller than the interest, the balances grow and the tool says so instead of inventing a date.</p>
    </div>
  </section>`;
}

function findSchedule(model, key) {
  return key === 'snowball' ? model.snowball : model.avalanche;
}

function readoutAt(model, key, month) {
  const schedule = findSchedule(model, key);
  const other = findSchedule(model, key === 'snowball' ? 'avalanche' : 'snowball');
  const safeMonth = Math.min(month, schedule.monthsShown);
  const row = schedule.rows[safeMonth] ?? schedule.rows[schedule.rows.length - 1];
  const otherRow = other.rows[Math.min(safeMonth, other.monthsShown)] ?? other.rows[other.rows.length - 1];
  const difference = Math.abs((otherRow?.total ?? 0) - (row?.total ?? 0));
  const lead = (row?.total ?? 0) < (otherRow?.total ?? 0) ? STRATEGY[key].label : STRATEGY[key === 'snowball' ? 'avalanche' : 'snowball'].label;
  const note = `Month ${safeMonth} · ${money(row.total)} left · ${money(row.interest)} interest paid · ${lead} ${money(difference)} ahead.`;
  return { row, note, title: `${STRATEGY[key].label} · month ${safeMonth}` };
}

function placeCursor(wrap, month, row) {
  const svg = wrap.querySelector('[data-debt-svg]');
  const cursor = wrap.querySelector('.debt-cursor');
  if (!svg || !cursor) return;
  const maxMonth = Number(svg.dataset.maxMonth) || 1;
  const x0 = Number(svg.dataset.x0) || 0;
  const plotW = Number(svg.dataset.plotW) || 1;
  const top = Number(svg.dataset.top) || 0;
  const plotH = Number(svg.dataset.plotH) || 1;
  const yMax = Number(svg.dataset.yMax) || 1;
  const x = x0 + (Math.min(month, maxMonth) / maxMonth) * plotW;
  const y = top + plotH - (Math.min(row.total, yMax) / yMax) * plotH;
  cursor.removeAttribute('hidden');
  const line = cursor.querySelector('line');
  const dot = cursor.querySelector('circle');
  line.setAttribute('x1', x.toFixed(1));
  line.setAttribute('x2', x.toFixed(1));
  dot.setAttribute('cx', x.toFixed(1));
  dot.setAttribute('cy', y.toFixed(1));
}

function clearCursors(root) {
  root.querySelectorAll('.debt-cursor').forEach((cursor) => { cursor.setAttribute('hidden', ''); });
}

export function mountDebt() {
  const ledger = document.getElementById('debt-ledger');
  const charts = document.getElementById('debt-charts');
  const readoutTitle = document.getElementById('debt-readout-title');
  const readoutNote = document.getElementById('debt-readout-note');
  const compareWrap = document.getElementById('debt-compare-wrap');
  const legend = document.getElementById('debt-legend');
  const verdict = document.getElementById('debt-verdict-body');
  if (!ledger || !charts || !compareWrap) return () => {};
  let model = compareDebts(debtState.items, debtState.extra);
  let active = null;

  const maxMonthFor = (next) => Math.max(
    1,
    ...[next.snowball, next.avalanche].map((schedule) => (Number.isFinite(schedule.months) ? schedule.months : Math.max(1, schedule.monthsShown))),
  );

  const resetReadout = () => {
    if (!model) return;
    const copy = readoutDefault(model);
    active = null;
    clearCursors(charts);
    readoutTitle.textContent = copy.title;
    readoutNote.textContent = copy.note;
  };

  const showPoint = (key, month) => {
    const maxMonth = maxMonthFor(model);
    const safeMonth = Math.max(0, Math.min(month, maxMonth));
    const info = readoutAt(model, key, safeMonth);
    active = { key, month: safeMonth, maxMonth };
    clearCursors(charts);
    const wrap = charts.querySelector(`[data-debt-chart="${key}"]`);
    if (wrap) placeCursor(wrap, safeMonth, info.row);
    readoutTitle.textContent = info.title;
    readoutNote.textContent = info.note;
  };

  const paint = () => {
    model = compareDebts(debtState.items, debtState.extra);
    verdict.innerHTML = verdictBody(model);
    legend.innerHTML = legendHtml(model);
    const maxMonth = maxMonthFor(model);
    charts.innerHTML = chartCards(model, maxMonth);
    resetReadout();
    const add = document.getElementById('debt-add');
    if (add) add.disabled = debtState.items.length >= 4;
    document.querySelectorAll('[data-debt-remove]').forEach((button) => {
      button.disabled = debtState.items.length <= 2;
    });
  };

  const onInput = (event) => {
    const target = event.target;
    if (target.matches('[data-debt-extra]')) {
      setDebtExtra(amountFromInput(target.value));
      const range = document.getElementById('debt-extra-range');
      if (range) range.value = String(Math.min(1000, debtState.extra));
      paint();
      return;
    }
    if (target.matches('#debt-extra-range')) {
      setDebtExtra(Number(target.value));
      const number = document.querySelector('[data-debt-extra]');
      if (number) number.value = String(debtState.extra);
      paint();
      return;
    }
    if (target.matches('[data-debt-name]')) {
      updateDebt(target.dataset.debtName, 'name', target.value);
      paint();
      return;
    }
    if (target.matches('[data-debt-field]')) {
      const key = target.dataset.debtField;
      const value = key === 'apr' ? Math.min(60, Math.max(0, Number(target.value) || 0)) : amountFromInput(target.value);
      updateDebt(target.dataset.debtId, key, value);
      paint();
    }
  };

  const onClick = (event) => {
    if (event.target.closest('#debt-add')) {
      addDebt();
      window.dispatchEvent(new CustomEvent('hutch:refresh', { detail: { keepScroll: true } }));
      return;
    }
    if (event.target.closest('#debt-reset')) {
      resetDebts();
      window.dispatchEvent(new CustomEvent('hutch:refresh', { detail: { keepScroll: true } }));
      return;
    }
    const remove = event.target.closest('[data-debt-remove]');
    if (remove && !remove.disabled) {
      removeDebt(remove.dataset.debtRemove);
      window.dispatchEvent(new CustomEvent('hutch:refresh', { detail: { keepScroll: true } }));
    }
  };

  const monthFromPointer = (wrap, svg, clientX) => {
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    const svgX = ((clientX - rect.left) / rect.width) * (svg.viewBox.baseVal.width || 600);
    const x0 = Number(svg.dataset.x0) || 0;
    const plotW = Number(svg.dataset.plotW) || 1;
    const maxMonth = Number(svg.dataset.maxMonth) || 1;
    return Math.max(0, Math.min(maxMonth, Math.round(((svgX - x0) / plotW) * maxMonth)));
  };

  const onPointer = (event) => {
    const wrap = event.target.closest('[data-debt-chart]');
    if (!wrap) return;
    const svg = wrap.querySelector('[data-debt-svg]');
    if (!svg) return;
    showPoint(wrap.dataset.debtChart, monthFromPointer(wrap, svg, event.clientX));
  };

  const onPointerOut = (event) => {
    const wrap = event.target.closest('[data-debt-chart]');
    if (!wrap) return;
    if (event.relatedTarget && wrap.contains(event.relatedTarget)) return;
    resetReadout();
  };

  const onFocus = (event) => {
    const wrap = event.target.closest?.('[data-debt-chart]');
    if (!wrap) return;
    const svg = wrap.querySelector('[data-debt-svg]');
    const maxMonth = Number(svg?.dataset.maxMonth) || 1;
    showPoint(wrap.dataset.debtChart, active?.key === wrap.dataset.debtChart ? active.month : Math.min(6, maxMonth));
  };

  const onBlur = (event) => {
    const wrap = event.target.closest?.('[data-debt-chart]');
    if (!wrap) return;
    if (event.relatedTarget && wrap.contains(event.relatedTarget)) return;
    resetReadout();
  };

  const onKey = (event) => {
    const wrap = event.target.closest?.('[data-debt-chart]');
    if (!wrap) return;
    const svg = wrap.querySelector('[data-debt-svg]');
    const maxMonth = Number(svg?.dataset.maxMonth) || 1;
    const current = active?.key === wrap.dataset.debtChart ? active.month : 0;
    let next = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = current + 1;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = current - 1;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = maxMonth;
    if (next === null) return;
    event.preventDefault();
    showPoint(wrap.dataset.debtChart, Math.max(0, Math.min(maxMonth, next)));
  };

  ledger.addEventListener('input', onInput);
  ledger.addEventListener('click', onClick);
  charts.addEventListener('pointermove', onPointer);
  charts.addEventListener('pointerout', onPointerOut);
  charts.addEventListener('focusin', onFocus);
  charts.addEventListener('focusout', onBlur);
  charts.addEventListener('keydown', onKey);
  compareWrap.addEventListener('pointerout', onPointerOut);
  resetReadout();

  return () => {
    ledger.removeEventListener('input', onInput);
    ledger.removeEventListener('click', onClick);
    charts.removeEventListener('pointermove', onPointer);
    charts.removeEventListener('pointerout', onPointerOut);
    charts.removeEventListener('focusin', onFocus);
    charts.removeEventListener('focusout', onBlur);
    charts.removeEventListener('keydown', onKey);
    compareWrap.removeEventListener('pointerout', onPointerOut);
  };
}
