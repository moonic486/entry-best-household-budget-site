// The method page is the receipt: every formula, every definition, every
// publisher, and the places where a simple monthly model stops being enough.
import { CATEGORIES, METHOD_NOTES, SOURCES, CE_FACTS } from '../data.js';
import { money } from '../format.js';
import { calculate } from '../calc.js';
import { plan } from '../store.js';
import { arrow, escape, pageIntro, sourceTag } from '../ui.js';

function sourceRows() {
  return SOURCES.map(
    (source) => `<li class="source-row">
      <div class="source-name">
        <p class="source-publisher">${escape(source.publisher)}</p>
        <p class="source-title">${escape(source.title)}</p>
      </div>
      <p class="source-detail">${escape(source.detail)}</p>
      <p class="source-link"><a href="${source.url}" target="_blank" rel="noopener noreferrer">${escape(source.url.replace('https://', ''))}</a></p>
      <span class="source-year-badge">${escape(source.year)}</span>
    </li>`,
  ).join('');
}

export function methodView() {
  const result = calculate(plan);
  const essentialRows = CATEGORIES.filter((category) => category.need);
  return `${pageIntro(
    'The method',
    'Show the working.',
    `Hutch is a small model, and a model should be readable. Below are the formulas, what counts and what does not,
     where each published figure comes from, and the limits you should know before you act on a number.`,
    `<div class="page-intro-links"><a href="#/method#data">Jump to sources ${arrow()}</a><a href="#/plan">Back to the plan ${arrow()}</a></div>`,
  )}

  <section class="method-grid">
    <div class="formula-panel">
      <p class="kicker">The arithmetic</p>
      <div class="formula"><span>Money in</span><em>= earner one + earner two + other</em></div>
      <div class="formula"><span>Left over</span><em>= money in − fixed − flexible</em></div>
      <div class="formula"><span>Savings rate</span><em>= left over ÷ money in × 100</em></div>
      <div class="formula"><span>Emergency target</span><em>= essential costs × months</em></div>
      <div class="formula"><span>Months to target</span><em>= (target − saved) ÷ monthly</em></div>
      <p class="formula-note">No compounding, no tax, no inflation projection. This is a monthly plan, not a forecast. The one exception is the named goal's date, which divides the remaining gap by the contribution you choose.</p>
    </div>
    <div class="method-summary">
      <p class="kicker">Your plan right now</p>
      <dl>
        <div><dt>Money in</dt><dd>${money(result.income)}</dd></div>
        <div><dt>Fixed</dt><dd>${money(result.fixed)}</dd></div>
        <div><dt>Flexible</dt><dd>${money(result.flexible)}</dd></div>
        <div><dt>Left over</dt><dd>${money(result.left)}</dd></div>
        <div><dt>Essentials</dt><dd>${money(result.essential)}</dd></div>
        <div><dt>Emergency target, 6 months</dt><dd>${money(result.essential * 6)}</dd></div>
      </dl>
      <p class="method-summary-note">This summary reads the same plan as the ledger, stored in this browser. Change a line there and these figures follow.</p>
    </div>
  </section>

  <section class="definition-block">
    <div class="section-heading">
      <p class="kicker">Definitions</p>
      <h2>Where the lines are drawn.</h2>
    </div>
    <div class="definitions">
      ${METHOD_NOTES.map(
        (note) => `<details class="definition" ${note.q.startsWith('What counts') ? 'open' : ''}>
          <summary>${escape(note.q)}</summary>
          <p>${escape(note.a)}</p>
        </details>`,
      ).join('')}
    </div>
  </section>

  <section class="essential-block">
    <div class="section-heading">
      <p class="kicker">Essentials</p>
      <h2>What the emergency target counts.</h2>
    </div>
    <div class="essential-layout">
      <ul class="essential-list">
        ${essentialRows
          .map(
            (category) => `<li><span class="essential-dot" style="background:${category.color}"></span><span>${escape(category.label)}</span><em>${money(plan.values[category.key] ?? 0)}</em></li>`,
          )
          .join('')}
      </ul>
      <div class="essential-copy">
        <p><strong>${money(result.essential)} a month</strong> in essentials, from the ${money(result.spent)} you spend. Six months is <strong>${money(result.essential * 6)}</strong>.</p>
        <p>Dining out, shopping, fun and “other flexible” are excluded because a cushion is for the bills that keep arriving, not the spending that can pause. “Other fixed” is excluded too, on the same logic; add it manually if a subscription or fee is genuinely unavoidable.</p>
        <p>Debt minimums are included because missing them has a cost. Extra debt paydown is not; that is a separate decision from the cushion.</p>
      </div>
    </div>
  </section>

  <section class="data-register" id="data">
    <div class="section-heading">
      <p class="kicker">Sources</p>
      <h2>The register, with years.</h2>
      <p class="section-lede">Every figure on the site resolves to one of these. Links open the publisher in a new tab; the site itself loads nothing from them.</p>
    </div>
    <ol class="source-list">${sourceRows()}</ol>
    <p class="register-note">Retrieved 28 November 2026. Figures are the latest annual or monthly values available from each publisher on that date. If a publisher revises a series, the value shown here does not update by itself.</p>
  </section>

  <section class="limits-grid">
    <div>
      <p class="kicker">Limits</p>
      <h2>What this model does not do.</h2>
      <ul class="limits-list">
        <li><strong>It does not calculate tax.</strong> Enter take-home pay. Pension contributions, student loans and benefit deductions are yours to add.</li>
        <li><strong>It does not smooth irregular income.</strong> A bonus, a seasonal month or a tax refund is not annualized. Use a typical month.</li>
        <li><strong>It does not project inflation.</strong> The 2.7% figure is context, not a built-in escalator. Your costs will move; the plan is a snapshot.</li>
        <li><strong>It does not compare you with your neighbors.</strong> National averages and medians are frames, not verdicts. A high housing share in a costly city can still be the right decision.</li>
        <li><strong>It is not financial advice.</strong> It is arithmetic, a source register, and a place to make your own assumptions visible.</li>
      </ul>
    </div>
    <div>
      <p class="kicker">Privacy</p>
      <h2>Where your numbers go.</h2>
      <p>Into <code>localStorage</code> in this browser, under the key <code>hutch.plan.v1</code>. Nowhere else. There is no account, no analytics, no bank connection, no cookie and no network request when the site runs. Clearing site data removes the plan.</p>
      <p>The site is plain static files: HTML, CSS, ES modules and hand-written SVG. No library, no build step, no font request. It works with the network switched off.</p>
      <p class="privacy-note">A shared computer keeps a shared plan. If that matters, use a private window and clear the plan when you are done.</p>
    </div>
  </section>

  <section class="about-strip">
    <div>
      <p class="kicker">About Hutch</p>
      <h2>A household budget, kept like a cupboard.</h2>
      <p>Hutch is an independent demonstration for the make.fun bounty <em>Make the best household budget site</em>. It is not affiliated with the U.S. Census Bureau, the Bureau of Labor Statistics, the Bureau of Economic Analysis, HUD, the CFPB or any bank. The code and text are released under the MIT licence.</p>
    </div>
    <div class="about-facts">
      <div><strong>${money(CE_FACTS.total)}</strong><span>average annual spending, BLS 2025</span></div>
      <div><strong>${money(result.essential * 6)}</strong><span>your six-month essentials target</span></div>
      <div><strong>0</strong><span>network requests at run time</span></div>
    </div>
  </section>`;
}
