// The two round-three tools, introduced on the home page as cards. The
// glyphs are hand-written SVG: a falling balance and a year of monthly ticks.
import { arrow } from '../ui.js';

function debtGlyph() {
  return `<svg class="tool-glyph" viewBox="0 0 148 46" aria-hidden="true" focusable="false">
    <path d="M2 8 L30 13 L58 24 L86 32 L114 38 L146 41" fill="none" stroke="var(--cobalt)" stroke-width="2" stroke-linejoin="round"></path>
    <path d="M2 8 L30 15 L58 28 L86 36 L114 42 L146 44" fill="none" stroke="var(--tangerine)" stroke-width="1.2" stroke-dasharray="3 3"></path>
    <circle cx="146" cy="41" r="2.6" fill="var(--cobalt)"></circle>
  </svg>`;
}

function sinkingGlyph() {
  const bars = Array.from({ length: 12 }, (_, index) => {
    const height = 12 + ((index * 7) % 22);
    const saved = index < 7;
    return `<rect x="${index * 12 + 2}" y="${44 - height}" width="7" height="${height}" fill="${saved ? 'var(--cobalt)' : 'var(--track)'}"></rect>`;
  }).join('');
  return `<svg class="tool-glyph" viewBox="0 0 148 46" aria-hidden="true" focusable="false">
    <line x1="1" y1="44.5" x2="147" y2="44.5" stroke="var(--rule-strong)" stroke-width="1"></line>
    ${bars}
  </svg>`;
}

export function toolsEntry() {
  return `<section class="tool-shelf" aria-labelledby="tool-shelf-title">
    <div class="tool-shelf-head">
      <div>
        <p class="kicker">Two more shelves</p>
        <h2 id="tool-shelf-title">The bills that do not fit a month.</h2>
      </div>
      <p class="tool-shelf-note">A payoff order and a yearly bill are both timing problems. Put them on a shelf and the month gets calmer.</p>
    </div>
    <div class="tool-grid">
      <a class="tool-card tool-card-debt" href="#/debt">
        <div class="tool-card-top"><span class="tool-num">04</span>${debtGlyph()}</div>
        <div class="tool-card-copy">
          <h3>Debt payoff</h3>
          <p>Two to four balances, one extra payment. Snowball and avalanche drawn month by month, with the interest each one really costs.</p>
        </div>
        <div class="tool-card-foot"><span>2–4 balances · live stacked curve</span><span class="tool-card-link">Open the debt shelf ${arrow()}</span></div>
      </a>
      <a class="tool-card tool-card-sinking" href="#/sinking">
        <div class="tool-card-top"><span class="tool-num">05</span>${sinkingGlyph()}</div>
        <div class="tool-card-copy">
          <h3>Sinking funds</h3>
          <p>Insurance, travel, the boiler, December. Divide each yearly bill by twelve, tick the months already set aside, and watch the ring fill.</p>
        </div>
        <div class="tool-card-foot"><span>3–6 yearly bills · 12-month progress</span><span class="tool-card-link">Open the yearly shelf ${arrow()}</span></div>
      </a>
    </div>
  </section>`;
}
