// Small pieces of HTML shared by the views. Everything here is a string: the
// views compose them, main.js puts them on the page, and nothing is fetched.
import { money, pct } from './format.js';

export const escape = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export function pageIntro(kicker, title, lede, extra = '', className = '') {
  return `<header class="page-intro${className ? ` ${className}` : ''}">
    <p class="kicker">${escape(kicker)}</p>
    <h1>${title}</h1>
    <div class="page-intro-row">
      <p class="lede">${lede}</p>
      ${extra ? `<div class="page-intro-extra">${extra}</div>` : ''}
    </div>
  </header>`;
}

export function ledgerRow(id, label, hint, value, bind, key) {
  return `<label class="ledger-row" for="${id}">
    <span class="ledger-name">${escape(label)}<span class="ledger-hint">${escape(hint)}</span></span>
    <span class="money-field">
      <span class="money-prefix" aria-hidden="true">$</span>
      <input id="${id}" name="${id}" type="number" inputmode="decimal" min="0" max="1000000" step="10"
        value="${Math.round(value)}" data-bind="${bind}" data-key="${key}" autocomplete="off" spellcheck="false">
    </span>
  </label>`;
}

export function sectionHead(title, note, id = '') {
  return `<div class="ledger-section-head">
    <h2${id ? ` id="${id}"` : ''}>${escape(title)}</h2>
    <p>${escape(note)}</p>
  </div>`;
}

export function sourceTag(year, source) {
  return `<span class="source-tag"><span class="source-year">${escape(year)}</span><span class="source-dot" aria-hidden="true">·</span>${escape(source)}</span>`;
}

export function arrow() {
  return `<svg class="icon-arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;
}

export function shelfMark(className = 'shelf-mark') {
  return `<svg class="${className}" viewBox="0 0 34 30" aria-hidden="true" focusable="false">
    <path d="M2 6h30M2 15h22M2 24h26" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"></path>
    <path d="M26 12v6M18 21v6" stroke="var(--tangerine)" stroke-width="2.4" stroke-linecap="square"></path>
  </svg>`;
}

export function statBlock(stat, formatter) {
  const count = stat.format === 'money'
    ? ` data-count="${stat.value}" data-count-format="money"`
    : ` data-count="${stat.value}" data-count-format="pct"`;
  return `<article class="stat">
    <p class="stat-value"${count}>${formatter(stat.value)}</p>
    <p class="stat-label">${escape(stat.label)}</p>
    <p class="stat-source">${sourceTag(stat.year, stat.source)}</p>
  </article>`;
}

export function legend(items) {
  return `<ul class="legend">${items
    .map(
      (item) => `<li><span class="legend-swatch" style="background:${item.color}"></span>
        <span class="legend-label">${escape(item.label)}</span>
        <span class="legend-value">${escape(item.display ?? '')}</span></li>`,
    )
    .join('')}</ul>`;
}

export function moneyCell(value) {
  return `<span class="num">${money(value)}</span>`;
}

export function pctCell(value, digits = 1) {
  return `<span class="num">${pct(value, digits)}</span>`;
}

export function dataNote(text) {
  return `<p class="data-note">${text}</p>`;
}
