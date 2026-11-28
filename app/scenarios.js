// Three what-ifs for the working ledger. A card is a real toggle; the result
// panel keeps the before figure beside the after figure, so the change is
// legible rather than merely animated. Everything reads the same calculate()
// call as the rest of the plan.
import { calculate } from './calc.js';
import { money, pct, signed } from './format.js';
import { plan, subscribe } from './store.js';
import { escape } from './ui.js';
import { animateValue, reducedMotion } from './motion.js';

const SCENARIOS = [
  {
    id: 'rent',
    tag: '+10%',
    title: 'Rent rises',
    copy: 'A 10% increase on housing, the largest fixed line.',
    apply(values) {
      values.housing *= 1.1;
    },
  },
  {
    id: 'prices',
    tag: '+3%',
    title: 'Prices climb',
    copy: 'Three percent on every fixed and flexible line, for a year.',
    apply(values) {
      for (const key of Object.keys(values)) values[key] *= 1.03;
    },
  },
  {
    id: 'dining',
    tag: '−40%',
    title: 'Two fewer takeouts',
    copy: 'Cut dining out by two-fifths; groceries stay where they are.',
    apply(values) {
      values.dining *= 0.6;
    },
  },
];

function scenarioValues(base, active) {
  const values = { ...base };
  for (const scenario of SCENARIOS) if (active.has(scenario.id)) scenario.apply(values);
  return values;
}

function soloEffect(base, scenario) {
  const next = scenarioValues(base, new Set([scenario.id]));
  return calculate({ ...plan, values: next }).left - calculate({ ...plan, values: base }).left;
}

export function scenariosView() {
  const base = calculate(plan);
  const effects = Object.fromEntries(SCENARIOS.map((scenario) => [scenario.id, soloEffect(plan.values, scenario)]));
  return `<section class="scenarios" id="scenarios" aria-labelledby="scenarios-title">
    <div class="scenario-head">
      <div class="scenario-head-copy">
        <p class="kicker">The what-if shelf</p>
        <h2 id="scenarios-title">Three things that change the month.</h2>
        <p class="scenario-lede">Toggle a what-if and watch the leftover and the savings rate move. Nothing is saved to your plan; it is a rehearsal, not a decision.</p>
      </div>
      <button class="text-button scenario-reset" type="button" id="scenario-reset" disabled>Reset the what-ifs</button>
    </div>
    <div class="scenario-layout">
      <div class="scenario-cards" role="group" aria-label="What-if scenarios">
        ${SCENARIOS.map(
          (scenario, index) => `<button class="scenario-card" type="button" data-scenario="${scenario.id}" aria-pressed="false">
            <span class="scenario-top"><span class="scenario-index">0${index + 1}</span><span class="scenario-tag">${escape(scenario.tag)}</span></span>
            <strong class="scenario-title">${escape(scenario.title)}</strong>
            <span class="scenario-copy">${escape(scenario.copy)}</span>
            <span class="scenario-effect" data-effects="${scenario.id}">${effects[scenario.id] === 0 ? 'no change' : `${signed(effects[scenario.id])}/mo`}</span>
          </button>`,
        ).join('')}
      </div>
      <div class="scenario-result" aria-labelledby="scenario-result-title">
        <p class="eyebrow" id="scenario-result-title">With these what-ifs</p>
        <div class="scenario-compare">
          <div class="scenario-figure scenario-figure-before">
            <span>Left over now</span>
            <strong id="scenario-before-left">${money(base.left)}</strong>
            <em id="scenario-before-rate">${pct(base.savingsRate, 1)} saved</em>
          </div>
          <span class="scenario-arrow" aria-hidden="true">→</span>
          <div class="scenario-figure scenario-figure-after">
            <span>Left over after</span>
            <strong id="scenario-left">${money(base.left)}</strong>
            <em id="scenario-rate">${pct(base.savingsRate, 1)} saved</em>
          </div>
        </div>
        <div class="scenario-bars" aria-hidden="true">
          <div class="scenario-bar-row"><span>Before</span><span class="scenario-track"><span class="scenario-fill scenario-fill-before" id="scenario-bar-before" style="width:100%"></span></span></div>
          <div class="scenario-bar-row"><span>After</span><span class="scenario-track"><span class="scenario-fill scenario-fill-after" id="scenario-bar-after" style="width:100%"></span></span></div>
        </div>
        <p class="scenario-delta" id="scenario-delta">No what-ifs on. The month is the one in your ledger.</p>
        <p class="scenario-annual" id="scenario-annual">Nothing added or removed.</p>
        <p class="sr-only" id="scenario-announce" role="status" aria-live="polite"></p>
      </div>
    </div>
  </section>`;
}

export function mountScenarios() {
  const section = document.getElementById('scenarios');
  if (!section) return () => {};
  const buttons = [...section.querySelectorAll('[data-scenario]')];
  const reset = document.getElementById('scenario-reset');
  const state = { active: new Set(), last: null };
  let cancelLeft = () => {};
  let cancelRate = () => {};

  const set = (id, text) => {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  };

  const update = (animate = false) => {
    const base = calculate(plan);
    const before = state.last ?? base;
    const nextValues = scenarioValues(plan.values, state.active);
    const after = calculate({ ...plan, values: nextValues });
    state.last = after;

    for (const scenario of SCENARIOS) {
      const effect = soloEffect(plan.values, scenario);
      const node = section.querySelector(`[data-effects="${scenario.id}"]`);
      if (node) node.textContent = effect === 0 ? 'no change' : `${signed(effect)}/mo`;
    }

    const beforeLeft = document.getElementById('scenario-before-left');
    if (beforeLeft) {
      beforeLeft.textContent = money(base.left);
      document.getElementById('scenario-before-rate').textContent = `${pct(base.savingsRate, 1)} saved`;
    }

    const afterLeft = document.getElementById('scenario-left');
    const afterRate = document.getElementById('scenario-rate');
    const afterLabel = `${money(after.left)} left over, ${pct(after.savingsRate, 1)} saved`;
    if (animate && !reducedMotion()) {
      cancelLeft();
      cancelRate();
      cancelLeft = animateValue(afterLeft, after.left, { from: before.left, format: money, label: afterLabel });
      cancelRate = animateValue(afterRate, after.savingsRate, { from: before.savingsRate, format: (value) => `${value.toFixed(1)}% saved` });
    } else {
      cancelLeft();
      cancelRate();
      afterLeft.textContent = money(after.left);
      afterRate.textContent = `${pct(after.savingsRate, 1)} saved`;
      afterLeft.setAttribute('aria-label', afterLabel);
    }

    const max = Math.max(1, base.left, after.left);
    document.getElementById('scenario-bar-before').style.width = `${Math.max(0, Math.min(100, (base.left / max) * 100))}%`;
    document.getElementById('scenario-bar-after').style.width = `${Math.max(0, Math.min(100, (after.left / max) * 100))}%`;

    const delta = after.left - base.left;
    const annual = delta * 12;
    const count = state.active.size;
    const deltaNode = document.getElementById('scenario-delta');
    if (count === 0) {
      deltaNode.textContent = 'No what-ifs on. The month is the one in your ledger.';
      set('scenario-annual', 'Nothing added or removed.');
    } else {
      const direction = delta < 0 ? 'tighter' : delta > 0 ? 'looser' : 'unchanged';
      deltaNode.textContent = `${count} what-if${count === 1 ? '' : 's'} on. The month is ${direction} by ${money(Math.abs(delta))} a month.`;
      set('scenario-annual', `${signed(annual)} a year at this pace.`);
    }

    buttons.forEach((button) => {
      const active = state.active.has(button.dataset.scenario);
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    reset.disabled = count === 0;

    const announce = document.getElementById('scenario-announce');
    if (announce) {
      announce.textContent =
        count === 0
          ? `What-ifs reset. Left over ${money(base.left)} a month, ${pct(base.savingsRate, 1)} saved.`
          : `${count} what-if${count === 1 ? '' : 's'} on. Left over ${money(after.left)} a month, ${pct(after.savingsRate, 1)} saved.`;
    }
  };

  const onCard = (event) => {
    const button = event.target.closest('[data-scenario]');
    if (!button) return;
    const id = button.dataset.scenario;
    if (state.active.has(id)) state.active.delete(id);
    else state.active.add(id);
    update(true);
  };

  const onReset = () => {
    if (state.active.size === 0) return;
    state.active.clear();
    update(true);
  };

  section.addEventListener('click', onCard);
  reset?.addEventListener('click', onReset);
  const unsubscribe = subscribe(() => update(false));
  update(false);

  return () => {
    unsubscribe();
    section.removeEventListener('click', onCard);
    reset?.removeEventListener('click', onReset);
  };
}
