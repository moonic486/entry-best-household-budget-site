// Two cushions: an emergency fund sized from the plan's essentials, and a
// named goal with a monthly contribution. Sliders are the controls; every
// figure — ring, target, date, warning — comes from the same two functions.
import { GOAL_PRESETS } from '../data.js';
import { money, monthsLabel, pct, amountFromInput } from '../format.js';
import { calculate, emergencyTarget, monthsToTarget, progressOf } from '../calc.js';
import { plan, setEmergency, setGoal, subscribe } from '../store.js';
import { arrow, escape, pageIntro } from '../ui.js';
import { ringGauge } from '../charts.js';

function targetDate(months) {
  if (!Number.isFinite(months) || months <= 0) return 'already there';
  const date = new Date();
  date.setMonth(date.getMonth() + Math.ceil(months));
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function emergencyState() {
  const result = calculate(plan);
  const target = emergencyTarget(plan, result);
  const saved = Number(plan.emergency.saved) || 0;
  const monthly = Number(plan.emergency.monthly) || 0;
  const progress = progressOf(target, saved);
  const months = monthsToTarget(target, saved, monthly);
  return { result, target, saved, monthly, progress, months, essential: result.essential };
}

function goalState() {
  const target = Number(plan.goal.target) || 0;
  const saved = Number(plan.goal.saved) || 0;
  const monthly = Number(plan.goal.monthly) || 0;
  const progress = progressOf(target, saved);
  const months = monthsToTarget(target, saved, monthly);
  return { target, saved, monthly, progress, months };
}

function emergencyRing() {
  const state = emergencyState();
  return ringGauge(state.progress, {
    size: 300,
    stroke: 22,
    centerValue: `${state.progress.toFixed(0)}%`,
    centerLabel: 'of target',
    ariaLabel: `Emergency fund ${state.progress.toFixed(0)} percent of target`,
  });
}

function goalCard() {
  const state = goalState();
  return `<div class="goal-progress">
    <div class="goal-progress-head"><span>${money(state.saved)} saved</span><span>${money(state.target)} target</span></div>
    <div class="goal-track"><span class="goal-fill" id="goal-fill" style="width:${state.progress}%"></span></div>
    <div class="goal-progress-foot"><span>${state.progress.toFixed(0)}% there</span><span id="goal-months-inline">${monthsLabel(state.months)}</span></div>
  </div>
  <div class="goal-big">
    <strong id="goal-big-months">${monthsLabel(state.months)}</strong>
    <span id="goal-big-date">around ${targetDate(state.months)}</span>
  </div>`;
}

export function goalsView() {
  const em = emergencyState();
  const goal = goalState();
  return `${pageIntro(
    'The cushion',
    'Save for the month that goes wrong.',
    `An emergency fund is not a generic number of months; it is your own essential costs, held somewhere you can reach.
     Hutch sizes it from the ledger, then lets you decide how fast to get there.`,
    `<div class="page-intro-links"><a href="#/plan">Adjust the ledger ${arrow()}</a><a href="#/method">How essentials are counted ${arrow()}</a></div>`,
  )}
  <section class="goals-grid">
    <div class="fund-panel">
      <div class="fund-head">
        <div><p class="kicker">Emergency fund</p><h2>Your essentials, held still.</h2></div>
        <p class="fund-target" id="em-target">${money(em.target)}<span>target</span></p>
      </div>
      <div class="fund-top">
        <div class="fund-ring" id="em-ring">${emergencyRing()}</div>
        <div class="fund-summary">
          <div class="fund-stat"><strong id="em-saved-out">${money(em.saved)}</strong><span>put aside</span></div>
          <div class="fund-stat"><strong id="em-gap">${money(Math.max(0, em.target - em.saved))}</strong><span>still to go</span></div>
          <div class="fund-stat"><strong id="em-months-left">${monthsLabel(em.months)}</strong><span>at this pace</span></div>
          <p class="fund-copy">Essential costs in your plan are <strong id="em-essential">${money(em.essential)}</strong> a month. The slider multiplies them; it does not use your whole spending.</p>
        </div>
      </div>

      <div class="control-stack">
        <div class="range-control">
          <div class="range-label"><label for="em-months">Months of essentials</label><output id="em-months-out" for="em-months">${plan.emergency.months} months</output></div>
          <input id="em-months" type="range" min="3" max="12" step="1" value="${plan.emergency.months}">
          <div class="range-scale"><span>3</span><span>6</span><span>9</span><span>12</span></div>
        </div>
        <div class="range-control range-control-inline">
          <label for="em-saved">Already set aside</label>
          <span class="money-field"><span class="money-prefix">$</span><input id="em-saved" type="number" inputmode="decimal" min="0" max="1000000" step="100" value="${Math.round(em.saved)}"></span>
        </div>
        <div class="range-control">
          <div class="range-label"><label for="em-monthly">Monthly contribution</label><output id="em-monthly-out" for="em-monthly">${money(em.monthly)}</output></div>
          <input id="em-monthly" type="range" min="0" max="2000" step="25" value="${em.monthly}">
          <div class="range-scale"><span>$0</span><span>$1,000</span><span>$2,000</span></div>
        </div>
        <label class="switch-label switch-inline" for="em-auto">
          <span>Put all of this month’s leftover here</span>
          <input id="em-auto" type="checkbox" role="switch">
          <span class="switch" aria-hidden="true"></span>
        </label>
        <p class="control-warning" id="em-warning" role="status"></p>
      </div>
      <p class="fund-note">3–6 months is a common planning range, not a rule. A single income, variable pay or higher health costs argue for more; a secure two-income household may choose less. <a href="#/method">The method page explains the count.</a></p>
    </div>

    <div class="goal-panel">
      <div class="goal-head">
        <div><p class="kicker">A goal worth naming</p><h2>Something specific.</h2></div>
        <div class="goal-chips" role="group" aria-label="Goal presets">
          ${GOAL_PRESETS.map(
            (preset) => `<button type="button" class="chip${plan.goal.preset === preset.id ? ' is-active' : ''}" data-goal="${preset.id}">${escape(preset.label)}</button>`,
          ).join('')}
        </div>
      </div>
      <div class="goal-fields">
        <label class="field-line" for="goal-target"><span>Target</span><span class="money-field"><span class="money-prefix">$</span><input id="goal-target" type="number" inputmode="decimal" min="0" max="1000000" step="500" value="${Math.round(goal.target)}"></span></label>
        <label class="field-line" for="goal-saved"><span>Already saved</span><span class="money-field"><span class="money-prefix">$</span><input id="goal-saved" type="number" inputmode="decimal" min="0" max="1000000" step="100" value="${Math.round(goal.saved)}"></span></label>
        <div class="range-control">
          <div class="range-label"><label for="goal-monthly">Monthly</label><output id="goal-monthly-out" for="goal-monthly">${money(goal.monthly)}</output></div>
          <input id="goal-monthly" type="range" min="0" max="2000" step="25" value="${goal.monthly}">
          <div class="range-scale"><span>$0</span><span>$1,000</span><span>$2,000</span></div>
        </div>
      </div>
      <div id="goal-progress-wrap">${goalCard()}</div>
      <p class="goal-note" id="goal-warning"></p>
      <div class="goal-foot">
        <p>Every extra $100 a month pulls the date closer. The plan currently leaves <strong id="goal-leftover">${money(calculate(plan).left)}</strong> a month.</p>
        <a class="text-link" href="#/plan">Change the plan ${arrow()}</a>
      </div>
    </div>
  </section>

  <section class="goals-strip">
    <div><p class="kicker">The rule of thumb</p><h2>Three to six months is a starting range.</h2></div>
    <div class="goals-strip-copy">
      <p>A cushion is insurance, not an investment. Keep it somewhere you can reach in a day: a savings account, not a locked certificate or a volatile fund. The point is that a lost job, a broken boiler or a medical bill does not become a credit-card balance at 24% interest.</p>
      <p>Build the first $1,000 before fine-tuning the rest. Then aim for one month of essentials, then three. The ring above is the whole target; the first month is the part that changes how a bad week feels.</p>
    </div>
  </section>`;
}

export function mountGoals() {
  const result = calculate(plan);

  const updateEmergency = () => {
    const em = emergencyState();
    const ring = document.getElementById('em-ring');
    if (ring) ring.innerHTML = emergencyRing();
    const set = (id, text) => {
      const node = document.getElementById(id);
      if (node) node.textContent = text;
    };
    set('em-saved-out', money(em.saved));
    const targetNode = document.getElementById('em-target');
    if (targetNode) targetNode.innerHTML = `${money(em.target)}<span>target</span>`;
    set('em-gap', money(Math.max(0, em.target - em.saved)));
    set('em-months-left', monthsLabel(em.months));
    set('em-essential', money(em.essential));
    set('em-months-out', `${plan.emergency.months} months`);
    set('em-monthly-out', money(em.monthly));
    const warning = document.getElementById('em-warning');
    if (warning) {
      if (em.monthly > result.left) {
        warning.textContent = `That is ${money(em.monthly - result.left)} more than the plan leaves each month. Lower the contribution or trim the flexible shelf first.`;
        warning.classList.add('is-visible');
      } else if (em.months === 0) {
        warning.textContent = 'The target is already covered.';
        warning.classList.add('is-visible');
      } else {
        warning.textContent = '';
        warning.classList.remove('is-visible');
      }
    }
  };

  const updateGoal = () => {
    const goal = goalState();
    const wrap = document.getElementById('goal-progress-wrap');
    if (wrap) wrap.innerHTML = goalCard();
    const set = (id, text) => {
      const node = document.getElementById(id);
      if (node) node.textContent = text;
    };
    set('goal-monthly-out', money(goal.monthly));
    set('goal-leftover', money(calculate(plan).left));
    const warning = document.getElementById('goal-warning');
    if (warning) {
      if (goal.monthly > calculate(plan).left) {
        warning.textContent = `At ${money(goal.monthly)} a month, this goal asks for more than the plan leaves. The date below assumes the full contribution.`;
        warning.classList.add('is-visible');
      } else if (goal.months === Infinity) {
        warning.textContent = 'Add a monthly contribution to see a date.';
        warning.classList.add('is-visible');
      } else {
        warning.textContent = '';
        warning.classList.remove('is-visible');
      }
    }
  };

  const months = document.getElementById('em-months');
  months?.addEventListener('input', () => {
    setEmergency('months', Number(months.value));
    updateEmergency();
  });

  const saved = document.getElementById('em-saved');
  saved?.addEventListener('input', () => {
    setEmergency('saved', amountFromInput(saved.value));
    updateEmergency();
  });

  const monthly = document.getElementById('em-monthly');
  monthly?.addEventListener('input', () => {
    setEmergency('monthly', Number(monthly.value));
    updateEmergency();
  });

  const auto = document.getElementById('em-auto');
  auto?.addEventListener('change', () => {
    if (auto.checked) {
      setEmergency('monthly', Math.max(0, Math.round(calculate(plan).left / 25) * 25));
      if (monthly) monthly.value = String(plan.emergency.monthly);
      updateEmergency();
    }
  });

  const goalTarget = document.getElementById('goal-target');
  goalTarget?.addEventListener('input', () => {
    setGoal('target', amountFromInput(goalTarget.value));
    setGoal('preset', 'custom');
    updateGoal();
  });

  const goalSaved = document.getElementById('goal-saved');
  goalSaved?.addEventListener('input', () => {
    setGoal('saved', amountFromInput(goalSaved.value));
    setGoal('preset', 'custom');
    updateGoal();
  });

  const goalMonthly = document.getElementById('goal-monthly');
  goalMonthly?.addEventListener('input', () => {
    setGoal('monthly', Number(goalMonthly.value));
    updateGoal();
  });

  document.querySelectorAll('[data-goal]').forEach((button) => {
    button.addEventListener('click', () => {
      const preset = GOAL_PRESETS.find((item) => item.id === button.dataset.goal);
      if (!preset) return;
      setGoal('preset', preset.id);
      setGoal('target', preset.target);
      setGoal('saved', preset.saved);
      window.dispatchEvent(new CustomEvent('hutch:refresh', { detail: { keepScroll: true } }));
    });
  });

  const unsubscribe = subscribe(() => {
    updateEmergency();
    updateGoal();
  });
  updateEmergency();
  updateGoal();
  return unsubscribe;
}
