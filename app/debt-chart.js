// One hand-written SVG per payoff order: each debt is a stacked band of what
// is still owed, so the area under the top edge is the whole balance. The two
// orders share a month scale, which makes the slower one visibly longer. No
// chart library, no canvas, no image.
const W = 600;
const H = 140;
const PAD = { left: 48, right: 16, top: 16, bottom: 26 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

const esc = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const compact = (value) => {
  const n = Math.max(0, Number(value) || 0);
  if (n >= 10000) return `$${Math.round(n / 1000)}k`;
  if (n >= 1000) return `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`;
  return `$${Math.round(n)}`;
};

function niceScale(max) {
  const raw = Math.max(1, max) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / magnitude;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * magnitude;
  const top = Math.ceil(Math.max(1, max) / step) * step;
  return { top, step };
}

function sampleRows(rows, maxMonth) {
  if (rows.length <= 72) return rows;
  const step = Math.ceil(rows.length / 72);
  const kept = rows.filter((row, index) => index === 0 || index === rows.length - 1 || index % step === 0);
  if (kept[kept.length - 1].month !== Math.min(maxMonth, rows[rows.length - 1].month)) {
    const last = rows[rows.length - 1];
    if (last.month <= maxMonth) kept.push(last);
  }
  return kept;
}

function xDomain(maxMonth) {
  if (maxMonth <= 36) return Math.ceil(maxMonth / 6) * 6;
  if (maxMonth <= 72) return Math.ceil(maxMonth / 12) * 12;
  return Math.ceil(maxMonth / 24) * 24;
}

function xTicks(domain) {
  const step = domain <= 36 ? 6 : domain <= 72 ? 12 : 24;
  const ticks = [];
  for (let month = 0; month <= domain; month += step) ticks.push(month);
  return ticks;
}

function xTick(month, domain) {
  if (month === 0) return 'now';
  if (domain <= 36) return `${month} mo`;
  const years = month / 12;
  return `${years % 1 === 0 ? years.toFixed(0) : years.toFixed(1)} yr`;
}

/**
 * @param {object} schedule a simulateDebts() result
 * @param {Array} chartDebts debts in stack order, each with a colour
 * @param {number} maxMonth the shared month domain for both charts
 */
export function debtAreaChart(schedule, chartDebts, options = {}) {
  const W = options.width ?? 600;
  const H = options.height ?? 140;
  const PAD = { left: W < 450 ? 38 : 48, right: W < 450 ? 8 : 16, top: 16, bottom: 26 };
  const PLOT_W = W - PAD.left - PAD.right;
  const PLOT_H = H - PAD.top - PAD.bottom;
  const rawMax = Math.max(1, options.maxMonth ?? Math.max(1, schedule.monthsShown || schedule.months || 1));
  const domain = xDomain(rawMax);
  const rows = sampleRows(schedule.rows, rawMax);
  const peak = Math.max(1, ...schedule.rows.map((row) => row.total));
  const { top: yMax, step } = niceScale(peak);
  const x = (month) => PAD.left + (Math.min(month, domain) / domain) * PLOT_W;
  const y = (value) => PAD.top + PLOT_H - (Math.min(value, yMax) / yMax) * PLOT_H;

  const grid = [];
  for (let value = 0; value <= yMax + 0.001; value += step) {
    grid.push(`<line x1="${PAD.left}" y1="${y(value).toFixed(1)}" x2="${W - PAD.right}" y2="${y(value).toFixed(1)}" stroke="var(--track)" stroke-width="1"></line>
      <text class="debt-axis" x="${PAD.left - 7}" y="${(y(value) + 3.5).toFixed(1)}" text-anchor="end">${compact(value)}</text>`);
  }

  const xMarks = xTicks(domain);
  const xLabels = xMarks
    .map((month) => `<text class="debt-axis" x="${x(month).toFixed(1)}" y="${H - 10}" text-anchor="${month === 0 ? 'start' : month === domain ? 'end' : 'middle'}">${xTick(month, domain)}</text>`)
    .join('');

  const boundaries = rows.map((row) => {
    let running = 0;
    return chartDebts.map((debt) => {
      const low = running;
      const value = row.balances[debt.id] || 0;
      running += value;
      return { low, high: running, value };
    });
  });
  const areas = chartDebts
    .map((debt, debtIndex) => {
      const points = rows.map((row, index) => ({
        month: row.month,
        low: boundaries[index][debtIndex].low,
        high: boundaries[index][debtIndex].high,
        value: boundaries[index][debtIndex].value,
      }));
      const topLine = points.map((point) => `${x(point.month).toFixed(1)},${y(point.high).toFixed(1)}`);
      const bottomLine = [...points].reverse().map((point) => `${x(point.month).toFixed(1)},${y(point.low).toFixed(1)}`);
      const area = `M ${topLine.join(' L ')} L ${bottomLine.join(' L ')} Z`;
      const current = points[points.length - 1]?.value ?? 0;
      return `<g class="debt-band">
        <title>${esc(debt.name)}: still owed at the end of the curve ${esc(compact(current))}</title>
        <path class="debt-area" d="${area}" fill="${debt.color}" stroke="var(--paper)" stroke-width="1.2" stroke-linejoin="round"></path>
        <path class="debt-area-top" d="M ${topLine.join(' L ')}" fill="none" stroke="${debt.color}" stroke-width="1.3" stroke-linejoin="round"></path>
      </g>`;
    })
    .join('');

  const clearMonth = Number.isFinite(schedule.months) && schedule.months > 0 ? Math.min(schedule.months, domain) : null;
  const clearMark = clearMonth !== null && schedule.cleared
    ? `<g class="debt-clear-mark" aria-hidden="true">
        <line x1="${x(clearMonth).toFixed(1)}" y1="${PAD.top}" x2="${x(clearMonth).toFixed(1)}" y2="${PAD.top + PLOT_H}" stroke="var(--tangerine)" stroke-width="1.2" stroke-dasharray="3 3"></line>
        <text class="debt-clear-label" x="${Math.min(W - PAD.right, x(clearMonth) + 5).toFixed(1)}" y="${PAD.top + 9}" text-anchor="${x(clearMonth) > W - 110 ? 'end' : 'start'}">clear · ${schedule.months} mo</text>
      </g>`
    : '';

  const lastRow = rows[rows.length - 1] ?? schedule.rows[0];
  return `<svg class="debt-svg" viewBox="0 0 ${W} ${H}" role="img"
    aria-label="${esc(options.ariaLabel ?? 'Stacked balance curve')}"
    data-debt-svg data-max-month="${domain}" data-y-max="${yMax}" data-x0="${PAD.left}" data-plot-w="${PLOT_W}" data-top="${PAD.top}" data-plot-h="${PLOT_H}"
    data-x-max="${x(domain).toFixed(1)}" data-y-top="${y(lastRow.total).toFixed(1)}">
    <g class="debt-grid" aria-hidden="true">${grid.join('')}${xLabels}</g>
    ${areas}
    ${clearMark}
    <g class="debt-cursor" hidden aria-hidden="true">
      <line class="debt-cursor-line" x1="0" y1="${PAD.top}" x2="0" y2="${PAD.top + PLOT_H}" stroke="var(--ink)" stroke-width="1"></line>
      <circle class="debt-cursor-dot" cx="0" cy="${PAD.top + PLOT_H}" r="4" fill="var(--ink)" stroke="var(--paper)" stroke-width="1.5"></circle>
    </g>
  </svg>`;
}

export const DEBT_CHART = { width: W, height: H, pad: PAD, plotW: PLOT_W, plotH: PLOT_H };
