// The money stream: one hand-written SVG from take-home pay to the shelves it
// lands on, with a second stream for the left-over. Every ribbon is a real
// focus stop; the readout beside it carries the number, the share and a plain
// sentence. At phone width the same model becomes a stacked bar, not a
// squeezed drawing of one.
import { GOAL_PRESETS } from './data.js';
import { money, pct } from './format.js';
import { arrow, escape } from './ui.js';

const W = 1240;
const H = 300;
const PAD = 16;
const GAP = 18;
const SOURCE_GAP = 4;
const SPLIT_GAP = 6;
const INCOME_X = 120;
const OUTPUT_X = 640;
const RIGHT_X = 1080;
const NODE_W = 10;

function goalLabel(plan) {
  const preset = GOAL_PRESETS.find((item) => item.id === plan.goal?.preset);
  return preset?.label ?? 'Named goal';
}

/**
 * Convert a calculated plan into the geometry and the copy the stream needs.
 * Contributions are scaled to what is actually left, so a month that is short
 * still draws an honest, smaller stream instead of a ribbon wider than its
 * source.
 */
export function flowModel(result, plan) {
  const income = Math.max(1, result.income);
  const fixed = Math.max(0, result.fixed);
  const flexible = Math.max(0, result.flexible);
  const left = Math.max(0, result.left);
  const emergencyWanted = Math.max(0, Number(plan.emergency?.monthly) || 0);
  const goalWanted = Math.max(0, Number(plan.goal?.monthly) || 0);
  const wanted = emergencyWanted + goalWanted;
  const emergency = wanted > 0 ? (left * emergencyWanted) / wanted : 0;
  const goal = wanted > 0 ? left - emergency : 0;

  const span = H - PAD * 2;
  const scale = (span - GAP * 2) / income;
  const fixedH = fixed * scale;
  const flexH = flexible * scale;
  const leftH = left * scale;
  const stackH = fixedH + flexH + leftH;

  const fixedY = PAD;
  const flexY = fixedY + fixedH + GAP;
  const leftY = flexY + flexH + GAP;
  const sourceStack = fixedH + flexH + leftH + SOURCE_GAP * 2;
  const sourceY = (H - sourceStack) / 2;
  const fixedSourceY = sourceY;
  const flexSourceY = fixedSourceY + fixedH + SOURCE_GAP;
  const leftSourceY = flexSourceY + flexH + SOURCE_GAP;

  const splitScale = leftH > SPLIT_GAP ? (leftH - SPLIT_GAP) / Math.max(1, left) : 0;
  const emergencyH = emergency * splitScale;
  const goalH = goal * splitScale;
  const emergencyY = leftY;
  const goalY = emergencyY + emergencyH + SPLIT_GAP;

  return {
    income,
    fixed,
    flexible,
    left,
    emergency,
    goal,
    goalName: goalLabel(plan),
    fixedH,
    flexH,
    leftH,
    fixedY,
    flexY,
    leftY,
    fixedSourceY,
    flexSourceY,
    leftSourceY,
    emergencyH,
    goalH,
    emergencyY,
    goalY,
    incomeY: PAD,
    incomeH: span,
    shares: {
      fixed: (fixed / income) * 100,
      flexible: (flexible / income) * 100,
      left: (left / income) * 100,
      emergency: left > 0 ? (emergency / left) * 100 : 0,
      goal: left > 0 ? (goal / left) * 100 : 0,
    },
  };
}

function ribbon(x0, y0, x1, y1, h0, h1 = h0) {
  const mid = (x0 + x1) / 2;
  const top = `M${x0.toFixed(1)},${y0.toFixed(1)} C${mid.toFixed(1)},${y0.toFixed(1)} ${mid.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`;
  const bottom = `L${x1.toFixed(1)},${(y1 + h1).toFixed(1)} C${mid.toFixed(1)},${(y1 + h1).toFixed(1)} ${mid.toFixed(1)},${(y0 + h0).toFixed(1)} ${x0.toFixed(1)},${(y0 + h0).toFixed(1)} Z`;
  return `${top} ${bottom}`;
}

function link(key, label, d, color, amount, shareText) {
  return `<g class="flow-link" data-flow-key="${key}" tabindex="0" role="img"
    aria-label="${escape(label)}: ${escape(money(amount))}. ${escape(shareText)}">
    <title>${escape(label)}: ${escape(money(amount))} · ${escape(shareText)}</title>
    <path class="flow-ribbon flow-ribbon-${key}" d="${d}" fill="${color}"></path>
    <path class="flow-hit" d="${d}" fill="none" stroke="transparent" stroke-width="14"></path>
  </g>`;
}

function node(x, y, h, color, key) {
  return `<rect class="flow-node flow-node-${key}" x="${x}" y="${y.toFixed(1)}" width="${NODE_W}" height="${Math.max(2, h).toFixed(1)}" rx="1.5" fill="${color}"></rect>`;
}

function flowSvg(model) {
  const links = [
    link(
      'fixed',
      'Fixed costs',
      ribbon(INCOME_X + NODE_W, model.fixedSourceY, OUTPUT_X, model.fixedY, model.fixedH),
      'var(--cobalt)',
      model.fixed,
      `${pct(model.shares.fixed, 1)} of take-home. Bills you cannot skip.`,
    ),
    link(
      'flexible',
      'Flexible spending',
      ribbon(INCOME_X + NODE_W, model.flexSourceY, OUTPUT_X, model.flexY, model.flexH),
      'var(--pistachio)',
      model.flexible,
      `${pct(model.shares.flexible, 1)} of take-home. The shelf with wiggle room.`,
    ),
    link(
      'left',
      'Left over',
      ribbon(INCOME_X + NODE_W, model.leftSourceY, OUTPUT_X, model.leftY, model.leftH),
      'var(--citrus)',
      model.left,
      `${pct(model.shares.left, 1)} of take-home, before it is given a job.`,
    ),
    ...(model.emergency > 0
      ? [
          link(
            'emergency',
            'Emergency fund',
            ribbon(OUTPUT_X + NODE_W, model.emergencyY, RIGHT_X, model.emergencyY, model.emergencyH),
            'var(--cobalt)',
            model.emergency,
            `${pct(model.shares.emergency, 1)} of the leftover. Held for the month that goes wrong.`,
          ),
        ]
      : []),
    ...(model.goal > 0
      ? [
          link(
            'goal',
            model.goalName,
            ribbon(OUTPUT_X + NODE_W, model.goalY, RIGHT_X, model.goalY, model.goalH),
            'var(--tangerine)',
            model.goal,
            `${pct(model.shares.goal, 1)} of the leftover. Money with a name on it.`,
          ),
        ]
      : []),
  ].join('');

  return `<svg class="flow-svg" viewBox="0 0 ${W} ${H}" role="group" aria-labelledby="flow-svg-title">
    <title id="flow-svg-title">Money stream for the sample month: ${money(model.income)} in, ${money(model.fixed)} to fixed costs, ${money(model.flexible)} to flexible spending, ${money(model.left)} left over, then ${money(model.emergency)} to the emergency fund and ${money(model.goal)} to ${escape(model.goalName)}.</title>
    <defs>
      <clipPath id="flow-reveal" clipPathUnits="userSpaceOnUse"><rect id="flow-reveal-rect" x="0" y="0" width="0" height="${H}"></rect></clipPath>
    </defs>
    <g class="flow-grid" aria-hidden="true">
      <line x1="${INCOME_X + NODE_W / 2}" y1="24" x2="${INCOME_X + NODE_W / 2}" y2="${H - 16}" stroke="var(--rule)" stroke-width="1"></line>
      <line x1="${OUTPUT_X + NODE_W / 2}" y1="24" x2="${OUTPUT_X + NODE_W / 2}" y2="${H - 16}" stroke="var(--rule)" stroke-width="1"></line>
      <line x1="${RIGHT_X + NODE_W / 2}" y1="24" x2="${RIGHT_X + NODE_W / 2}" y2="${H - 16}" stroke="var(--rule)" stroke-width="1"></line>
    </g>
    <g clip-path="url(#flow-reveal)">${links}</g>
    ${node(INCOME_X, model.incomeY, model.incomeH, 'var(--ink)', 'income')}
    ${node(OUTPUT_X, model.fixedY, model.fixedH, 'var(--cobalt)', 'fixed')}
    ${node(OUTPUT_X, model.flexY, model.flexH, 'var(--pistachio)', 'flexible')}
    ${node(OUTPUT_X, model.leftY, model.leftH, 'var(--citrus)', 'left')}
    ${model.emergency > 0 ? node(RIGHT_X, model.emergencyY, model.emergencyH, 'var(--cobalt)', 'emergency') : ''}
    ${model.goal > 0 ? node(RIGHT_X, model.goalY, model.goalH, 'var(--tangerine)', 'goal') : ''}

    <g class="flow-labels" aria-hidden="true">
      <text class="flow-col" x="${INCOME_X}" y="14">Take-home</text>
      <text class="flow-col" x="${OUTPUT_X}" y="14">Where it goes</text>
      <text class="flow-col" x="${RIGHT_X}" y="14">Then the leftover</text>

      <text class="flow-amount" x="${INCOME_X - 12}" y="${(model.incomeY + model.incomeH / 2 - 2).toFixed(1)}" text-anchor="end">${money(model.income)}</text>
      <text class="flow-sub" x="${INCOME_X - 12}" y="${(model.incomeY + model.incomeH / 2 + 16).toFixed(1)}" text-anchor="end">a month, after tax</text>

      <text class="flow-label-strong" x="${OUTPUT_X + NODE_W + 18}" y="${(model.fixedY + 16).toFixed(1)}">Fixed costs</text>
      <text class="flow-amount" x="${OUTPUT_X + NODE_W + 18}" y="${(model.fixedY + 38).toFixed(1)}">${money(model.fixed)}</text>

      <text class="flow-label-strong" x="${OUTPUT_X + NODE_W + 18}" y="${(model.flexY + 15).toFixed(1)}">Flexible</text>
      <text class="flow-amount" x="${OUTPUT_X + NODE_W + 18}" y="${(model.flexY + 35).toFixed(1)}">${money(model.flexible)}</text>

      <text class="flow-band-label" x="${OUTPUT_X - 10}" y="${(model.leftY + model.leftH / 2 + 4).toFixed(1)}" text-anchor="end">Left over <tspan class="flow-band-amount">${money(model.left)}</tspan></text>

      <text class="flow-side-label" x="${RIGHT_X + NODE_W + 18}" y="${(model.emergencyY + model.emergencyH / 2 + 4).toFixed(1)}">Emergency fund <tspan class="flow-side-amount">${money(model.emergency)}</tspan></text>

      <text class="flow-side-label" x="${RIGHT_X + NODE_W + 18}" y="${(model.goalY + model.goalH / 2 + 4).toFixed(1)}">${escape(model.goalName)} <tspan class="flow-side-amount">${money(model.goal)}</tspan></text>
    </g>
  </svg>`;
}

function mobileBar(model) {
  const segments = [
    { key: 'fixed', label: 'Fixed', value: model.fixed, share: model.shares.fixed, color: 'var(--cobalt)' },
    { key: 'flexible', label: 'Flexible', value: model.flexible, share: model.shares.flexible, color: 'var(--pistachio)' },
    { key: 'left', label: 'Left over', value: model.left, share: model.shares.left, color: 'var(--citrus)' },
  ];
  const split = [
    { key: 'emergency', label: 'Emergency', value: model.emergency, share: model.shares.emergency, color: 'var(--cobalt)' },
    { key: 'goal', label: model.goalName, value: model.goal, share: model.shares.goal, color: 'var(--tangerine)' },
  ];
  return `<div class="flow-mobile">
    <p class="flow-mobile-title">${money(model.income)} in</p>
    <div class="flow-mobile-bar" role="img" aria-label="Take-home split: fixed costs ${money(model.fixed)}, flexible spending ${money(model.flexible)}, left over ${money(model.left)}">
      ${segments
        .map(
          (item) => `<span class="flow-mobile-seg" style="width:${Math.max(0, item.share).toFixed(2)}%;background:${item.color}"></span>`,
        )
        .join('')}
    </div>
    <ul class="flow-mobile-keys">
      ${segments
        .map(
          (item) => `<li><span class="legend-swatch" style="background:${item.color}"></span><span>${escape(item.label)}</span><em>${money(item.value)}</em></li>`,
        )
        .join('')}
    </ul>
    <p class="flow-mobile-sub">The ${money(model.left)} left over, given a job</p>
    <div class="flow-mobile-bar flow-mobile-bar-split" role="img" aria-label="Left over split: emergency fund ${money(model.emergency)}, ${escape(model.goalName)} ${money(model.goal)}">
      ${split
        .map((item) => `<span class="flow-mobile-seg" style="width:${Math.max(0, item.share).toFixed(2)}%;background:${item.color}"></span>`)
        .join('')}
    </div>
    <ul class="flow-mobile-keys">
      ${split
        .map(
          (item) => `<li><span class="legend-swatch" style="background:${item.color}"></span><span>${escape(item.label)}</span><em>${money(item.value)}</em></li>`,
        )
        .join('')}
    </ul>
  </div>`;
}

export function moneyFlow(result, plan) {
  const model = flowModel(result, plan);
  return `<section class="flow-section" aria-labelledby="flow-title">
    <div class="flow-head">
      <div class="flow-head-copy">
        <p class="kicker">The sample month, in motion</p>
        <h2 id="flow-title">Follow the money to its shelf.</h2>
        <p class="flow-lede">One month of take-home, split until nothing is loose. Hover a stream, or tab to it, to read the amount and its share.</p>
      </div>
      <div class="flow-readout" id="flow-readout" aria-live="polite">
        <span class="flow-readout-label" id="flow-readout-label">Left over</span>
        <strong class="flow-readout-value" id="flow-readout-value">${money(model.left)}</strong>
        <span class="flow-readout-note" id="flow-readout-note">${pct(model.shares.left, 1)} of take-home, before it is given a job. Hover or tab a stream.</span>
      </div>
    </div>
    <figure class="flow-figure" aria-labelledby="flow-title">
      ${flowSvg(model)}
      ${mobileBar(model)}
    </figure>
    <div class="flow-foot">
      <ul class="flow-legend" aria-label="The streams in this month">
        <li data-flow-key="fixed"><span class="legend-swatch" style="background:var(--cobalt)"></span>Fixed costs<strong>${money(model.fixed)}</strong></li>
        <li data-flow-key="flexible"><span class="legend-swatch" style="background:var(--pistachio)"></span>Flexible<strong>${money(model.flexible)}</strong></li>
        <li data-flow-key="left"><span class="legend-swatch" style="background:var(--citrus)"></span>Left over<strong>${money(model.left)}</strong></li>
        <li data-flow-key="emergency"><span class="legend-swatch" style="background:var(--cobalt)"></span>Emergency<strong>${money(model.emergency)}</strong></li>
        <li data-flow-key="goal"><span class="legend-swatch" style="background:var(--tangerine)"></span>${escape(model.goalName)}<strong>${money(model.goal)}</strong></li>
      </ul>
      <a class="text-link flow-link-out" href="#/plan#scenarios">Try a what-if on your own month ${arrow()}</a>
    </div>
    <p class="flow-note">Sample household only: two adults, one child, ${money(model.income)} take-home. Your own ledger is on the <a href="#/plan">plan page</a>.</p>
  </section>`;
}

const DEFAULT_COPY = (model) => ({
  left: {
    label: 'Left over',
    value: model.left,
    note: `${pct(model.shares.left, 1)} of take-home, before it is given a job. ${money(model.emergency)} goes to the emergency fund and ${money(model.goal)} to ${model.goalName.toLowerCase()}.`,
  },
  fixed: {
    label: 'Fixed costs',
    value: model.fixed,
    note: `${pct(model.shares.fixed, 1)} of take-home. The roof, the heat, the minimums — bills you cannot skip this month.`,
  },
  flexible: {
    label: 'Flexible spending',
    value: model.flexible,
    note: `${pct(model.shares.flexible, 1)} of take-home. Food, fun and the shelf that can move without changing the roof.`,
  },
  emergency: {
    label: 'Emergency fund',
    value: model.emergency,
    note: `${pct(model.shares.emergency, 1)} of the leftover. Held for the month that goes wrong, at ${money(model.emergency)} a month.`,
  },
  goal: {
    label: model.goalName,
    value: model.goal,
    note: `${pct(model.shares.goal, 1)} of the leftover. Money with a name and a date on it.`,
  },
});

export function mountMoneyFlow(result, plan) {
  const section = document.querySelector('.flow-section');
  if (!section) return () => {};
  const figure = section.querySelector('.flow-figure');
  const svg = section.querySelector('.flow-svg');
  const links = [...section.querySelectorAll('.flow-link')];
  if (!figure || !svg || links.length === 0) return () => {};

  const model = flowModel(result, plan);
  const goalName = model.goalName;
  const copy = DEFAULT_COPY(model);

  const labelNode = section.querySelector('#flow-readout-label');
  const valueNode = section.querySelector('#flow-readout-value');
  const noteNode = section.querySelector('#flow-readout-note');

  const show = (key) => {
    const item = copy[key];
    if (!item) return;
    labelNode.textContent = item.label;
    valueNode.textContent = money(item.value);
    noteNode.textContent = item.note;
    section.classList.add('has-active');
    links.forEach((link) => link.classList.toggle('is-active', link.dataset.flowKey === key));
    section.querySelectorAll('.flow-legend li').forEach((itemNode) => {
      itemNode.classList.toggle('is-active', itemNode.dataset.flowKey === key);
    });
  };

  const reset = () => {
    labelNode.textContent = 'Left over';
    valueNode.textContent = money(model.left);
    noteNode.textContent = copy.left.note;
    section.classList.remove('has-active');
    links.forEach((link) => link.classList.remove('is-active'));
    section.querySelectorAll('.flow-legend li').forEach((itemNode) => itemNode.classList.remove('is-active'));
  };

  const onPointerOver = (event) => {
    const link = event.target.closest('.flow-link, .flow-legend li');
    if (link && section.contains(link)) show(link.dataset.flowKey);
  };
  const onPointerOut = (event) => {
    if (!section.contains(event.relatedTarget)) reset();
  };
  const onFocusIn = (event) => {
    const link = event.target.closest('.flow-link, .flow-legend li');
    if (link) show(link.dataset.flowKey);
  };
  const onFocusOut = (event) => {
    if (!section.contains(event.relatedTarget)) reset();
  };
  const onKey = (event) => {
    const link = event.target.closest('.flow-link');
    if (!link) return;
    const index = links.indexOf(link);
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      links[(index + 1) % links.length].focus();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      links[(index - 1 + links.length) % links.length].focus();
    }
  };

  section.addEventListener('pointerover', onPointerOver);
  section.addEventListener('pointerout', onPointerOut);
  section.addEventListener('focusin', onFocusIn);
  section.addEventListener('focusout', onFocusOut);
  section.addEventListener('keydown', onKey);

  // Draw the ribbons from the income side. The bar and labels are already in
  // place, so reduced motion sees a complete, readable figure immediately.
  const reveal = section.querySelector('#flow-reveal-rect');
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let observer = null;
  let frame = 0;
  if (reveal && reduced) {
    reveal.setAttribute('width', String(W));
    figure.classList.add('is-drawn');
  } else if (reveal && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.disconnect();
          observer = null;
          const began = performance.now();
          const tick = (now) => {
            const progress = Math.max(0, Math.min(1, (now - began) / 850));
            const eased = 1 - Math.pow(1 - progress, 3);
            reveal.setAttribute('width', String(W * eased));
            if (progress < 1) frame = requestAnimationFrame(tick);
            else figure.classList.add('is-drawn');
          };
          frame = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(figure);
  } else if (reveal) {
    reveal.setAttribute('width', String(W));
    figure.classList.add('is-drawn');
  }

  return () => {
    cancelAnimationFrame(frame);
    observer?.disconnect();
    section.removeEventListener('pointerover', onPointerOver);
    section.removeEventListener('pointerout', onPointerOut);
    section.removeEventListener('focusin', onFocusIn);
    section.removeEventListener('focusout', onFocusOut);
    section.removeEventListener('keydown', onKey);
  };
}
