// Hand-written SVG. No chart library, no canvas, no image: every mark is a
// path, circle, rect or text element in the page, so it prints, scales and
// survives with no network.
const esc = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const nf = new Intl.NumberFormat('en-US');

export function donut(items, options = {}) {
  const size = options.size ?? 280;
  const stroke = options.stroke ?? 30;
  const radius = (size - stroke) / 2 - 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  const total = items.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  const gap = items.length > 1 ? 2.4 : 0;
  let offset = 0;

  const segments = items
    .filter((item) => item.value > 0)
    .map((item) => {
      const part = total > 0 ? item.value / total : 0;
      const length = Math.max(0, part * circumference - gap);
      const dash = `${length.toFixed(2)} ${(circumference - length).toFixed(2)}`;
      const segment = `<circle class="donut-segment" cx="${cx}" cy="${cy}" r="${radius}"
        fill="none" stroke="${item.color}" stroke-width="${stroke}" stroke-dasharray="${dash}"
        stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})">
        <title>${esc(item.label)}: ${esc(item.display ?? nf.format(item.value))} (${part * 100 < 10 ? (part * 100).toFixed(1) : Math.round(part * 100)}%)</title>
      </circle>`;
      offset += part * circumference;
      return segment;
    })
    .join('');

  return `<svg class="chart chart-donut" viewBox="0 0 ${size} ${size}" role="img"
    aria-label="${esc(options.ariaLabel ?? 'Spending by category')}">
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="var(--track)" stroke-width="${stroke}"></circle>
    ${segments}
    <text class="donut-value" x="${cx}" y="${cy - 2}" text-anchor="middle">${esc(options.centerValue ?? '')}</text>
    <text class="donut-label" x="${cx}" y="${cy + 24}" text-anchor="middle">${esc(options.centerLabel ?? '')}</text>
  </svg>`;
}

// Horizontal "shelf" bars. One labelled plank per category, with an optional
// diamond marking another published share.
export function shelfBars(items, options = {}) {
  const width = 640;
  const labelWidth = 148;
  const valueWidth = 84;
  const barLeft = labelWidth;
  const barWidth = width - labelWidth - valueWidth;
  const rowHeight = options.rowHeight ?? 38;
  const height = Math.max(60, items.length * rowHeight + 16);
  const max = Math.max(40, ...items.map((item) => item.share));
  const rows = items
    .map((item, index) => {
      const y = index * rowHeight + 8;
      const usable = max > 0 ? (item.share / max) * barWidth : 0;
      const tick =
        item.benchmark !== undefined
          ? `<g class="benchmark"><line x1="${barLeft + (item.benchmark / max) * barWidth}" y1="${y - 2}"
              x2="${barLeft + (item.benchmark / max) * barWidth}" y2="${y + 20}" stroke="var(--ink)" stroke-width="1" stroke-dasharray="2 2"></line>
              <path d="M ${barLeft + (item.benchmark / max) * barWidth} ${y + 4} l 4 5 l -4 5 l -4 -5 z" fill="var(--paper)" stroke="var(--ink)" stroke-width="1"></path>
              <title>${esc(item.benchmarkLabel ?? 'Published average')}: ${item.benchmark}%</title></g>`
          : '';
      return `<g class="shelf-row">
        <title>${esc(item.label)}: ${esc(item.display ?? '')}${item.benchmark !== undefined ? ` · US average ${item.benchmark}%` : ''}</title>
        <text class="shelf-label" x="0" y="${y + 14}">${esc(item.label)}</text>
        <rect x="${barLeft}" y="${y}" width="${barWidth}" height="18" fill="var(--track)" rx="1.5"></rect>
        <rect x="${barLeft}" y="${y}" width="${Math.max(1, usable).toFixed(1)}" height="18" fill="${item.color}" rx="1.5"></rect>
        <line x1="${barLeft}" y1="${y + 18}" x2="${barLeft + Math.max(1, usable).toFixed(1)}" y2="${y + 18}" stroke="rgba(0,0,0,.18)" stroke-width="1"></line>
        ${tick}
        <text class="shelf-value" x="${width}" y="${y + 14}" text-anchor="end">${esc(item.display ?? '')}</text>
      </g>`;
    })
    .join('');

  return `<svg class="chart chart-shelf" viewBox="0 0 ${width} ${height}" role="img"
    aria-label="${esc(options.ariaLabel ?? 'Category amounts and shares')}">${rows}</svg>`;
}

export function lineChart(data, options = {}) {
  const width = options.width ?? 640;
  const height = options.height ?? 250;
  const pad = { left: 44, right: 18, top: 18, bottom: 34 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const values = data.map((point) => point.value);
  const domainMin = options.min ?? Math.floor(Math.min(...values) - 0.4);
  const domainMax = options.max ?? Math.ceil(Math.max(...values) + 0.4);
  const span = Math.max(0.5, domainMax - domainMin);
  const x = (index) => pad.left + (data.length <= 1 ? plotW / 2 : (index / (data.length - 1)) * plotW);
  const y = (value) => pad.top + plotH - ((value - domainMin) / span) * plotH;

  const points = data.map((point, index) => `${x(index).toFixed(1)},${y(point.value).toFixed(1)}`);
  const line = `M ${points.join(' L ')}`;
  const area = `${line} L ${x(data.length - 1).toFixed(1)},${(pad.top + plotH).toFixed(1)} L ${pad.left},${(pad.top + plotH).toFixed(1)} Z`;

  const yFormat = options.yFormat ?? ((value) => `${value.toFixed(1)}%`);
  const gridCount = 4;
  const grid = Array.from({ length: gridCount + 1 }, (_, index) => {
    const value = domainMin + (span / gridCount) * index;
    const gy = y(value);
    return `<line x1="${pad.left}" y1="${gy}" x2="${width - pad.right}" y2="${gy}" stroke="var(--track)" stroke-width="1"></line>
      <text class="axis-label" x="${pad.left - 8}" y="${gy + 4}" text-anchor="end">${yFormat(value)}</text>`;
  }).join('');

  const average = options.average;
  const averageLine =
    average !== undefined
      ? `<line x1="${pad.left}" y1="${y(average)}" x2="${width - pad.right}" y2="${y(average)}"
          stroke="var(--tangerine)" stroke-width="1.4" stroke-dasharray="5 4"></line>
        <text class="axis-note" x="${width - pad.right}" y="${y(average) - 6}" text-anchor="end">average ${average.toFixed(1)}%</text>`
      : '';

  const labels = data
    .map((point, index) => {
      if (data.length > 8 && index !== 0 && index !== Math.floor((data.length - 1) / 2) && index !== data.length - 1) return '';
      return `<text class="axis-label" x="${x(index)}" y="${height - 12}" text-anchor="${index === 0 ? 'start' : index === data.length - 1 ? 'end' : 'middle'}">${esc(point.label ?? point.month ?? point.year)}</text>`;
    })
    .join('');

  const dots = data
    .map(
      (point, index) =>
        `<circle cx="${x(index).toFixed(1)}" cy="${y(point.value).toFixed(1)}" r="${data.length > 16 ? 2.3 : 3.2}" fill="var(--cobalt)" stroke="var(--paper)" stroke-width="1.4"><title>${esc(point.label ?? point.month ?? point.year)}: ${point.value}%</title></circle>`,
    )
    .join('');

  const gradientId = `g${Math.random().toString(36).slice(2, 8)}`;

  return `<svg class="chart chart-line" viewBox="0 0 ${width} ${height}" role="img"
    aria-label="${esc(options.ariaLabel ?? 'Line chart')}">
    <defs>
      <linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="var(--cobalt)" stop-opacity=".20"></stop>
        <stop offset="100%" stop-color="var(--cobalt)" stop-opacity="0"></stop>
      </linearGradient>
    </defs>
    ${grid}
    ${averageLine}
    <path d="${area}" fill="url(#${gradientId})"></path>
    <path d="${line}" fill="none" stroke="var(--cobalt)" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"></path>
    ${dots}
    ${labels}
  </svg>`;
}

export function miniLine(data, options = {}) {
  const width = options.width ?? 220;
  const height = options.height ?? 54;
  const pad = 3;
  const values = data.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(0.1, max - min);
  const x = (index) => pad + (index / Math.max(1, data.length - 1)) * (width - pad * 2);
  const y = (value) => height - pad - ((value - min) / span) * (height - pad * 2);
  const points = data.map((point, index) => `${x(index).toFixed(1)},${y(point.value).toFixed(1)}`);
  const line = `M ${points.join(' L ')}`;
  const area = `${line} L ${x(data.length - 1).toFixed(1)},${height - pad} L ${pad},${height - pad} Z`;
  const last = data[data.length - 1];
  return `<svg class="chart chart-mini" viewBox="0 0 ${width} ${height}" role="img"
    aria-label="${esc(options.ariaLabel ?? 'Trend')}">
    <path d="${area}" fill="${options.fill ?? 'var(--cobalt)'}" opacity=".12"></path>
    <path d="${line}" fill="none" stroke="${options.stroke ?? 'var(--cobalt)'}" stroke-width="1.8" stroke-linejoin="round"></path>
    <circle cx="${x(data.length - 1).toFixed(1)}" cy="${y(last.value).toFixed(1)}" r="2.8" fill="${options.stroke ?? 'var(--cobalt)'}"></circle>
  </svg>`;
}

export function columnChart(data, options = {}) {
  const width = options.width ?? 640;
  const height = options.height ?? 210;
  const pad = { left: 32, right: 12, top: 18, bottom: 30 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const max = Math.max(1, ...data.map((point) => point.value));
  const colW = plotW / data.length;
  const bars = data
    .map((point, index) => {
      const barH = (point.value / max) * plotH;
      const x = pad.left + index * colW + colW * 0.2;
      const y = pad.top + plotH - barH;
      return `<g><title>${esc(point.label ?? point.year)}: ${point.value}%</title>
        <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(colW * 0.6).toFixed(1)}" height="${barH.toFixed(1)}" fill="${options.color ?? 'var(--cobalt)'}" rx="2"></rect>
        <text class="bar-value" x="${(x + colW * 0.3).toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle">${point.value.toFixed(1)}</text>
        <text class="axis-label" x="${(x + colW * 0.3).toFixed(1)}" y="${height - 10}" text-anchor="middle">${esc(point.label ?? point.year)}</text></g>`;
    })
    .join('');
  return `<svg class="chart chart-columns" viewBox="0 0 ${width} ${height}" role="img"
    aria-label="${esc(options.ariaLabel ?? 'Annual change')}">
    <line x1="${pad.left}" y1="${pad.top + plotH}" x2="${width - pad.right}" y2="${pad.top + plotH}" stroke="var(--rule)" stroke-width="1"></line>
    ${bars}
  </svg>`;
}

export function stackedBar(items, options = {}) {
  const width = options.width ?? 640;
  const height = options.height ?? 44;
  const total = items.reduce((sum, item) => sum + item.value, 0);
  let x = 0;
  const rects = items
    .map((item) => {
      const w = total > 0 ? (item.value / total) * width : 0;
      const rect = `<rect x="${x.toFixed(2)}" y="0" width="${Math.max(0, w - 2).toFixed(2)}" height="${height}" fill="${item.color}" rx="1.5"><title>${esc(item.label)}: ${item.value}%</title></rect>`;
      x += w;
      return rect;
    })
    .join('');
  return `<svg class="chart chart-stack" viewBox="0 0 ${width} ${height}" role="img"
    aria-label="${esc(options.ariaLabel ?? 'Composition')}">${rects}</svg>`;
}

export function ringGauge(progress, options = {}) {
  const size = options.size ?? 300;
  const stroke = options.stroke ?? 22;
  const radius = (size - stroke) / 2 - 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, progress));
  const length = (clamped / 100) * circumference;
  const ticks = Array.from({ length: 24 }, (_, index) => {
    const angle = (index / 24) * Math.PI * 2 - Math.PI / 2;
    const r1 = radius + stroke / 2 + 7;
    const r2 = r1 + (index % 6 === 0 ? 7 : 4);
    return `<line x1="${(cx + Math.cos(angle) * r1).toFixed(1)}" y1="${(cy + Math.sin(angle) * r1).toFixed(1)}"
      x2="${(cx + Math.cos(angle) * r2).toFixed(1)}" y2="${(cy + Math.sin(angle) * r2).toFixed(1)}"
      stroke="var(--rule)" stroke-width="1"></line>`;
  }).join('');

  return `<svg class="chart chart-ring" viewBox="0 0 ${size} ${size}" role="img"
    aria-label="${esc(options.ariaLabel ?? `Progress ${clamped.toFixed(0)} percent`)}">
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="var(--track)" stroke-width="${stroke}"></circle>
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${options.color ?? 'var(--cobalt)'}"
      stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${length.toFixed(2)} ${(circumference - length).toFixed(2)}"
      transform="rotate(-90 ${cx} ${cy})"></circle>
    ${ticks}
    <text class="ring-value" x="${cx}" y="${cy + 2}" text-anchor="middle">${esc(options.centerValue ?? `${clamped.toFixed(0)}%`)}</text>
    <text class="ring-label" x="${cx}" y="${cy + 28}" text-anchor="middle">${esc(options.centerLabel ?? 'of target')}</text>
  </svg>`;
}

/** A small progress ring for a sinking fund: one track, one arc, two labels. */
export function miniRing(progress, options = {}) {
  const size = options.size ?? 120;
  const stroke = options.stroke ?? 11;
  const radius = (size - stroke) / 2 - 1;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Number.isFinite(progress) ? progress : 0));
  const length = (clamped / 100) * circumference;
  return `<svg class="chart chart-mini-ring" viewBox="0 0 ${size} ${size}" role="img"
    aria-label="${esc(options.ariaLabel ?? `Progress ${clamped.toFixed(0)} percent`)}">
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${options.track ?? 'var(--track)'}" stroke-width="${stroke}"></circle>
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${options.color ?? 'var(--cobalt)'}"
      stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${length.toFixed(2)} ${(circumference - length).toFixed(2)}"
      transform="rotate(-90 ${cx} ${cy})"></circle>
    <text class="mini-ring-value" x="${cx}" y="${cy + 1}" text-anchor="middle">${esc(options.centerValue ?? `${clamped.toFixed(0)}%`)}</text>
    <text class="mini-ring-label" x="${cx}" y="${cy + 17}" text-anchor="middle">${esc(options.centerLabel ?? 'funded')}</text>
  </svg>`;
}
