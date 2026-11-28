// The yearly shelf. Each bill is divided by twelve, and the months already
// set aside are ticked. The rings, the saved total and the month count all
// come from sinkingSummary(), so a tick in March moves the same figures.
import { MONTH_LONG, MONTH_NAMES, sinkingSummary } from '../sinking.js';
import { miniRing } from '../charts.js';
import { money, amountFromInput } from '../format.js';
import { sinkingState, updateSinking, toggleSinkingMonth, setSinkingMonths, addSinking, removeSinking, resetSinking } from '../toolstore.js';
import { arrow, escape, pageIntro } from '../ui.js';

function ringFor(fund) {
  return miniRing(fund.stats.progress, {
    size: 116,
    stroke: 10,
    centerValue: `${Math.round(fund.stats.progress)}%`,
    centerLabel: 'funded',
    ariaLabel: `${fund.name}: ${fund.stats.months} of 12 months set aside`,
  });
}

function summaryHtml(summary) {
  return `<div class="sf-summary-main">
      <p class="kicker">Set aside each month</p>
      <p class="sf-summary-total"><strong id="sf-total-monthly">${money(summary.monthly)}</strong><span>/mo</span></p>
      <p class="sf-summary-note" id="sf-summary-note">Across ${summary.funds.length} yearly bills, so the money is there before the invoice.</p>
    </div>
    <div class="sf-summary-ring" id="sf-ring">${miniRing(summary.progress, {
      size: 132,
      stroke: 11,
      color: 'var(--citrus)',
      track: 'rgb(var(--paper-rgb) / .16)',
      centerValue: `${Math.round(summary.progress)}%`,
      centerLabel: 'of the year',
      ariaLabel: `Sinking funds ${Math.round(summary.progress)} percent funded`,
    })}</div>
    <dl class="sf-summary-list">
      <div><dt>Yearly commitments</dt><dd id="sf-total-annual">${money(summary.annual)}</dd></div>
      <div><dt>Funded so far</dt><dd id="sf-total-saved">${money(summary.saved)}</dd></div>
      <div><dt>Still to set aside</dt><dd id="sf-total-remaining">${money(summary.remaining)}</dd></div>
    </dl>`;
}

function cardHtml(fund) {
  const canRemove = sinkingState.items.length > 3;
  const checked = new Set(fund.savedMonths);
  return `<article class="sf-card${fund.stats.months === 12 ? ' is-complete' : ''}" data-sf-card="${escape(fund.id)}">
    <header class="sf-card-head">
      <div class="sf-card-title">
        <label class="sr-only" for="sf-name-${escape(fund.id)}">Yearly bill name</label>
        <input id="sf-name-${escape(fund.id)}" class="sf-name" type="text" maxlength="40" value="${escape(fund.name)}"
          data-sf-name="${escape(fund.id)}" autocomplete="off" spellcheck="false">
        <p class="sf-card-kicker">Yearly bill</p>
      </div>
      <button class="sf-remove" type="button" data-sf-remove="${escape(fund.id)}"
        aria-label="Remove ${escape(fund.name)}" ${canRemove ? '' : 'disabled'}>×</button>
    </header>
    <div class="sf-card-body">
      <div class="sf-ring" data-sf-ring>${ringFor(fund)}</div>
      <div class="sf-card-stats">
        <div class="sf-stat"><span>Set aside each month</span><strong data-sf-monthly>${money(fund.stats.monthly)}</strong></div>
        <div class="sf-stat"><span>Funded so far</span><strong data-sf-saved>${money(fund.stats.saved)}</strong></div>
        <label class="sf-amount" for="sf-amount-${escape(fund.id)}">Yearly bill
          <span class="money-field"><span class="money-prefix" aria-hidden="true">$</span>
            <input id="sf-amount-${escape(fund.id)}" type="number" inputmode="decimal" min="0" max="1000000" step="50"
              value="${Math.round(fund.stats.amount)}" data-sf-amount="${escape(fund.id)}" autocomplete="off"></span>
        </label>
      </div>
    </div>
    <div class="sf-months" role="group" aria-label="Months set aside for ${escape(fund.name)}">
      ${MONTH_NAMES.map(
        (name, index) => `<label class="sf-month" title="${MONTH_LONG[index]}">
          <input type="checkbox" data-sf-month="${index}" data-sf-id="${escape(fund.id)}" ${checked.has(index) ? 'checked' : ''}
            aria-label="${MONTH_LONG[index]} set aside for ${escape(fund.name)}"><span aria-hidden="true">${name.slice(0, 1)}</span>
        </label>`,
      ).join('')}
    </div>
    <footer class="sf-card-foot">
      <span data-sf-progress>${fund.stats.months} of 12 months</span>
      <div class="sf-card-actions">
        <button class="text-button" type="button" data-sf-all="${escape(fund.id)}">Mark all</button>
        <button class="text-button" type="button" data-sf-none="${escape(fund.id)}">Clear</button>
      </div>
    </footer>
  </article>`;
}

function cardList(summary) {
  return summary.funds.map(cardHtml).join('');
}

export function sinkingView() {
  const summary = sinkingSummary(sinkingState.items);
  return `${pageIntro(
    'The yearly shelf',
    'Bills that arrive once, paid every month.',
    `Insurance, travel, the boiler, December. A sinking fund divides the bill by twelve, so a large date on the
     calendar becomes a small line in the month. Tick the months you have already set aside.`,
    `<div class="page-intro-links"><a href="#/plan">Put the monthly amount in the ledger ${arrow()}</a><a href="#/goals">Build the emergency cushion ${arrow()}</a></div>`,
    'page-intro-tool',
  )}
  <section class="sf-summary" id="sf-summary" aria-label="Sinking funds summary">
    ${summaryHtml(summary)}
  </section>
  <section class="sf-shelf" aria-labelledby="sf-shelf-title">
    <div class="sf-shelf-head">
      <div><p class="kicker">Your yearly bills</p><h2 id="sf-shelf-title">Twelve small months.</h2><p>Three to six bills is enough. Each one gets its own monthly amount and its own progress.</p></div>
      <div class="sf-tools">
        <button class="text-button" type="button" id="sf-add" ${sinkingState.items.length >= 6 ? 'disabled' : ''}>Add a bill</button>
        <button class="text-button" type="button" id="sf-reset">Reset sample</button>
      </div>
    </div>
    <div class="sf-grid" id="sf-grid">${cardList(summary)}</div>
  </section>
  <section class="sf-note-strip">
    <div><p class="kicker">Why it works</p><h2>A big bill is only a small bill you forgot to divide.</h2></div>
    <div class="sf-note-copy">
      <p>Insurance is the clearest case: a $1,680 premium once a year is $140 a month, and $140 is a line a household can carry. The fund is not an emergency fund. It is money already promised to a known date, kept apart so the date does not become a credit-card balance.</p>
      <p>The month ticks are not a bank balance. They are a record of what you have moved into the fund: tick a month when the transfer happens, and the ring is the share of the year already covered. The tool starts every bill in January so the count is the same for every household; adjust the ticks to your own year.</p>
      <p>If a bill changes, change the amount. The monthly figure and the ring follow immediately, and nothing else on the site is touched.</p>
    </div>
  </section>`;
}

function fundById(summary, id) {
  return summary.funds.find((fund) => fund.id === id);
}

function paintSummary() {
  const summary = sinkingSummary(sinkingState.items);
  const set = (id, text) => {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  };
  set('sf-total-monthly', money(summary.monthly));
  set('sf-total-annual', money(summary.annual));
  set('sf-total-saved', money(summary.saved));
  set('sf-total-remaining', money(summary.remaining));
  set('sf-summary-note', `Across ${summary.funds.length} yearly bills, so the money is there before the invoice.`);
  const ring = document.getElementById('sf-ring');
  if (ring) {
    ring.innerHTML = miniRing(summary.progress, {
      size: 132,
      stroke: 11,
      color: 'var(--citrus)',
      track: 'rgb(var(--paper-rgb) / .16)',
      centerValue: `${Math.round(summary.progress)}%`,
      centerLabel: 'of the year',
      ariaLabel: `Sinking funds ${Math.round(summary.progress)} percent funded`,
    });
  }
  return summary;
}

function paintCard(id) {
  const card = document.querySelector(`[data-sf-card="${id}"]`);
  if (!card) return;
  const summary = sinkingSummary(sinkingState.items);
  const fund = fundById(summary, id);
  if (!fund) return;
  const set = (selector, text) => {
    const node = card.querySelector(selector);
    if (node) node.textContent = text;
  };
  const ring = card.querySelector('[data-sf-ring]');
  if (ring) ring.innerHTML = ringFor(fund);
  set('[data-sf-monthly]', money(fund.stats.monthly));
  set('[data-sf-saved]', money(fund.stats.saved));
  set('[data-sf-progress]', `${fund.stats.months} of 12 months`);
  card.classList.toggle('is-complete', fund.stats.months === 12);
  const group = card.querySelector('.sf-months');
  if (group) group.setAttribute('aria-label', `Months set aside for ${fund.name}`);
  card.querySelectorAll('[data-sf-month]').forEach((input) => {
    input.checked = fund.savedMonths.includes(Number(input.dataset.sfMonth));
    input.setAttribute('aria-label', `${MONTH_LONG[Number(input.dataset.sfMonth)]} set aside for ${fund.name}`);
  });
  const remove = card.querySelector('[data-sf-remove]');
  if (remove) remove.disabled = sinkingState.items.length <= 3;
}

export function mountSinking() {
  const grid = document.getElementById('sf-grid');
  const shelf = document.querySelector('.sf-shelf');
  if (!grid || !shelf) return () => {};

  const onInput = (event) => {
    const name = event.target.closest('[data-sf-name]');
    if (name) {
      updateSinking(name.dataset.sfName, 'name', name.value);
      paintCard(name.dataset.sfName);
      return;
    }
    const amount = event.target.closest('[data-sf-amount]');
    if (amount) {
      updateSinking(amount.dataset.sfAmount, 'amount', amountFromInput(amount.value));
      paintCard(amount.dataset.sfAmount);
      paintSummary();
    }
  };

  const onChange = (event) => {
    const month = event.target.closest('[data-sf-month]');
    if (!month) return;
    toggleSinkingMonth(month.dataset.sfId, Number(month.dataset.sfMonth));
    paintCard(month.dataset.sfId);
    paintSummary();
  };

  const onClick = (event) => {
    const all = event.target.closest('[data-sf-all]');
    if (all) {
      setSinkingMonths(all.dataset.sfAll, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
      paintCard(all.dataset.sfAll);
      paintSummary();
      return;
    }
    const none = event.target.closest('[data-sf-none]');
    if (none) {
      setSinkingMonths(none.dataset.sfNone, []);
      paintCard(none.dataset.sfNone);
      paintSummary();
      return;
    }
    const remove = event.target.closest('[data-sf-remove]');
    if (remove && !remove.disabled) {
      removeSinking(remove.dataset.sfRemove);
      window.dispatchEvent(new CustomEvent('hutch:refresh', { detail: { keepScroll: true } }));
      return;
    }
    if (event.target.closest('#sf-add')) {
      addSinking();
      window.dispatchEvent(new CustomEvent('hutch:refresh', { detail: { keepScroll: true } }));
      return;
    }
    if (event.target.closest('#sf-reset')) {
      resetSinking();
      window.dispatchEvent(new CustomEvent('hutch:refresh', { detail: { keepScroll: true } }));
    }
  };

  grid.addEventListener('input', onInput);
  grid.addEventListener('change', onChange);
  shelf.addEventListener('click', onClick);
  return () => {
    grid.removeEventListener('input', onInput);
    grid.removeEventListener('change', onChange);
    shelf.removeEventListener('click', onClick);
  };
}
