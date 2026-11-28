# Hutch — design specification

**Product:** a private household budget that runs from static files.
**Audience:** a household doing the monthly money admin on a laptop at the kitchen table, or on a phone in a queue.
**Primary job:** show what is left, what the month is made of, and what a realistic cushion looks like — without asking for an account.

---

## 1. Visual theme & atmosphere

**Domestic modernism.** Hutch is named after a cupboard: a place where a household keeps what it needs, in a shape it can see. The design borrows the order of a well-kept ledger and the colour of a kitchen built in the 1960s — chalk walls, cobalt cabinet fronts, tangerine labels, a citrus note used sparingly.

The page is a printed household annual, not a SaaS dashboard. Rules are hairlines, panels are paper, shadows are hard offset blocks rather than soft blur, and the numbers are set like a ledger. One live object — the sample shelf — carries the motion; everything around it stays quiet.

**Atmosphere words:** chalky, exact, lived-in, unsentimental, legible.

**The idea in one line:** a budget is a set of shelves, and a shelf is a decision you only have to make once.

---

## 2. Colour palette & roles

| Token | Hex | Role |
|---|---|---|
| `--wall` | `#e9ebe4` | The page. A cool chalk-green, not cream. |
| `--paper` | `#f8f7f1` | Panels and the sample card. Warm white against the wall. |
| `--ink` | `#17211b` | Type, rules, the dark band. A near-black with green in it. |
| `--ink-soft` | `#3d4a41` | Body copy on paper. |
| `--muted` | `#68746b` | Source lines, hints, secondary labels. |
| `--rule` | `#ccd2c8` | Hairline dividers. |
| `--track` | `#e1e5dc` | Empty chart tracks and input wells. |
| `--cobalt` | `#2749b8` | Primary action, links, the main data series. |
| `--cobalt-deep` | `#17307e` | Hover, dark editorial panels. |
| `--tangerine` | `#e9572a` | Marks, alerts, the active nav rule, the 30% housing marker. |
| `--citrus` | `#d8e36f` | The one sharp accent: card shadow, left-over segment, focus moments. |
| `--pistachio` | `#8eae6d` | Groceries, healthy status, “under the line”. |
| `--sky` / `--steel` | `#7e9fb3` / `#5e7280` | Utilities / insurance. |
| `--butter` | `#d9b44a` | Dining. |
| `--plum` / `--lavender` | `#7b5e86` / `#9188bd` | Childcare / shopping. |
| `--rose` / `--apricot` / `--clay` / `--sand` | `#cf8874` / `#e8965f` / `#c4a18a` / `#b9a88b` | Health, fun, other flexible, other fixed. |

RGB companions (`--ink-rgb`, `--paper-rgb`, `--cobalt-rgb`, `--wall-rgb`) exist so shadows and translucent rules never need a second hard-coded colour.

**Rules for colour**
- Cobalt is the primary; tangerine is a marker, never a broad fill.
- Citrus appears once per screen at most — the sample card shadow, the left-over segment, the goal progress.
- Chart categories always carry their label as text; colour is never the only key.
- Dark panels use `--ink` or `--cobalt-deep`; body copy on them is `rgb(var(--paper-rgb) / .72)` or lighter.

---

## 3. Typography

**Display / editorial:** `"P052", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif`.
A humanist old-style serif with calligraphic details. It gives the page its voice and is used for every heading, the large money figures and pull quotes. Tracking is tight (`-.03em` to `-.05em`), line-height is close (`.92`–`1.06`).

**Interface / body:** `"Lato", "Helvetica Neue", Helvetica, Arial, sans-serif`.
Plain, warm and highly legible at 11–17px. It handles labels, forms, buttons, tables and the small source lines.

**Ledger figures:** `"Nimbus Mono PS", "Courier New", monospace`.
Used for amounts in rows, source years, axis values and the ledger totals. It is a data texture, not a label style. Every figure is tabular (`font-variant-numeric: tabular-nums`).

**Scale**

| Role | Size | Notes |
|---|---|---|
| Hero | `clamp(56px, 7vw, 94px)` / `.92` | Three lines on desktop, three on a phone. |
| Page title | `clamp(42px, 4.8vw, 64px)` / `.95` | Max 26ch; one or two lines. |
| Section heading | `clamp(30px, 3.4vw, 46px)` / `1.02` | |
| Card heading | `23–32px` | |
| Body | `16.5px` / `1.55` | `.lede` 16.5–18px. |
| Small | `10–13px` | Sources never below 9.5px on desktop. |
| Kicker | `12px`, weight 700 | Sentence case, preceded by a 7px tangerine square. No all-caps eyebrows. |

**Do not** use a single accented word in a headline, all-caps labels, or a monospace face for general copy.

---

## 4. Component styling

**Masthead.** 76px, chalk wall, hairline bottom rule. Wordmark is the serif lowercase “hutch” with a three-line shelf glyph; the tangerine tick on the glyph is the only brand colour in the header. Desktop links are 13.5px Lato; the active page gets a 2px tangerine bottom rule. Mobile collapses to a 62px bar with a five-tab bottom nav.

**Buttons.** Rectangular, 2px radius, 12px vertical padding, 13.5px Lato 700. Primary is cobalt on paper, hover deep cobalt and 1px lift. Never pill-shaped. Focus is a 2px tangerine outline with 3px offset.

**Text links.** Underlined with a hairline rule; the arrow icon shifts 3px on hover. No underline decoration on the wordmark or navigation.

**Panels.** `--paper`, 1px `--ink` border, 2px radius, no soft shadow. The sample card and the result panel use hard offset shadows (`12px 12px 0 var(--citrus)` and `9px 9px 0 rgb(var(--cobalt-rgb) / .10)`) — a printed-object feel, not elevation.

**Ledger rows.** Label left, a 10px hint, a right-aligned mono input with a `$` prefix. 35px minimum on desktop, 44px on touch. Focus-within turns the row paper and adds a 2px cobalt inset at the left. Totals are a rule and a mono figure.

**Chips / filter controls.** 2px radius, hairline strong border. Active is ink fill with paper text. They are 32px high on desktop and 34–44px on mobile. The benchmark toggle is a 34×20px switch with a 14px knob.

**Sliders.** A 2px rule track, a 16px cobalt thumb with a 2px paper ring and a 1px ink outline. On dark panels the thumb is citrus. The scale labels are 8.5px mono.

**Tags and sources.** Small year badge in a `--track` rectangle, a middle dot, publisher. Source lines are quiet; the value is loud.

**Charts.** Hand-written SVG in the page. Donut segments use butt caps with a 2.4px gap; shelf bars sit on a `--track` plank; benchmarks are a hollow diamond on a dashed rule. Axis text is 9.5px Lato; the one number that matters is set in the display serif.

**Money stream.** A hand-written sankey, not a chart library. Three columns — take-home, where it goes, then the leftover — with three fanned ribbons into fixed costs, flexible spending and the leftover, and a smaller pair into the emergency fund and the named goal. Ribbons are flat colour at 88% opacity, with 4px source gaps and 18px destination gaps; the curves are cubic. Every ribbon is a tab stop and a hover target: the readout at the top right swaps to its amount, share and a plain sentence. Below 1120px the same model becomes two labelled segmented bars, not a squeezed drawing.

**What-if cards.** Three rectangular toggles on the plan page, one per scenario, with a 2px top rule that turns cobalt when active. The result panel is an `--ink` block: before and after figures side by side, two thin comparison bars, the monthly delta and the yearly pace. A single text button resets every what-if; it is disabled when none is on. Numbers count from the old value to the new one in 620ms.

**Tools menu.** The masthead keeps six destinations plus one `Tools` disclosure: a 346px paper panel, hairline rows and a cobalt number per tool, opening under the trigger with `aria-expanded` and closing on Escape, outside click or focus leaving the group. The two round-three tools live there, on the home page as cards, in the footer, in the eight-row phone menu and in search.

**Debt payoff workbench.** Two to four balance rows (name, balance, APR, minimum), an extra-payment number paired with a slider, and a dark verdict panel with a citrus offset. The right column stacks two hand-written SVG balance curves on one month scale: each debt is a band, the top edge is the whole balance, and a tangerine dashed rule marks the clear month. Snowball is one card, avalanche the other; the cheaper order carries the `Recommended` tag and a 5px citrus offset. Hovering or focusing a curve moves a dotted cursor and fills a one-line readout with the month, what is left, interest paid and the gap between the two orders. At 360px the curve gets a taller viewBox so it reads as a curve, not a strip; the two cards stack vertically.

**Sinking funds.** Three to six yearly bills, each a paper card with an editable name and amount, a 116px progress ring, the monthly set-aside and the amount funded. Twelve month checkboxes (J F M A M J J A S O N D) sit in one row on desktop and two rows of six on a phone; a tick moves that card's ring and the dark summary band's 132px citrus ring. `Mark all` and `Clear` are real resets. The summary states the monthly total, the yearly commitments, what is funded and what is left, all from the same `sinkingSummary()` as the cards.

**Search and the phone menu.** Native `<dialog>` elements own focus trapping and Escape. The search sheet is a paper panel with a hard offset shadow; results are a listbox with a real `aria-activedescendant` selection, covering pages, plan lines, tools and published figures. The phone menu is a paper sheet of eight numbered destinations, with the search as its last control.

**Export and print.** The plan exports a real CSV built from the same `calculate()` call as the ledger (income, every line, totals, rates, emergency fund, goal, notes) and prints through a quiet `@media print` stylesheet: no masthead, navigation, footer, buttons or what-ifs; a two-column ledger, a print-only header and a boxed result panel.

**Dark panels.** The goal planner, the formula panel and the manifesto band use `--ink`; the insight and method closing panels use `--cobalt-deep`. Text is paper at 62–78% for secondary copy.

---

## 5. Layout principles

- One content column, `min(1240px, 100% - 80px)`, centered. Gutter 40px desktop, 28px tablet, 20px phone.
- 12-column thinking without a visible 12-column grid: asymmetric two-column splits (`1.02fr / .9fr`, `1.24fr / .76fr`, `.92fr / 1.08fr`) rather than equal cards.
- Sections are separated by a 1px rule or a 2px ink rule, never by a border-radius card wall.
- Alignment: left-aligned voice and forms; numbers right-aligned in ledgers; chart labels left, values right.
- Line lengths: body 52–68ch; lede 68ch; source/caption 28–44ch.
- The page intro is compact (`36px` top, `24px` bottom) so a tool is visible in the first 900px viewport.
- The plan page uses two ledger columns (money in + fixed | flexible) to keep the tool above the fold; the result panel is sticky on desktop.
- The debt page is a workbench, not a long form: ledger and verdict on the left, the two payoff curves stacked on the right, so the whole tool fits a 1280×900 view. The sinking page keeps the summary band full width and the bills in a two-column card grid.
- The breakdown page is two chart panels side by side, then a full-width national trend, then the BLS composition panel.
- Whitespace is structural: a blank half-column is allowed; a decorative card is not.

---

## 6. Depth & elevation

Depth comes from **ink and offset**, not blur:

| Layer | Treatment |
|---|---|
| Page | `--wall` with a 5px dot grain at 5% ink. |
| Paper panel | `--paper` + 1px `--ink` + 2px radius. |
| Sample card | Hard `12px 12px 0 var(--citrus)` offset. |
| Result panel | Hard `9px 9px 0 rgb(var(--cobalt-rgb) / .10)`. |
| Sticky result | Shadow stays attached to the panel; no blur. |
| Dark bands | No shadow; the contrast is the elevation. |

There is no soft box-shadow in the system. Nothing floats.

---

## 7. Animation & interaction

**Level:** L1 — polished static with action-driven motion. No scroll-jacking, no parallax, no scroll-triggered reveal stack.

- **Page load:** one 550ms rise of the hero copy and sample card, 80ms apart. Page content fades 320ms. Nothing else animates on load.
- **Live tools:** input → result is immediate. Chart widths and ring arcs transition at 300–350ms with `cubic-bezier(.2,.7,.2,1)`. A figure counts up once, from zero or the previous value, when it first appears (620–720ms); typing never re-runs the count. The money stream draws in from the income side (850ms) the first time it is at least a quarter in view, through an `IntersectionObserver`; the mobile segmented bars use the same observer with a clip-path reveal. Published national figures count up when their row enters view.
- **Hover:** links underline, buttons lift 1px, the arrow shifts 3px, the contents row gains a paper background and 12px inset. All 140–180ms. A payoff curve moves its cursor and updates the readout on the same pass; the two charts share one month scale so the comparison never jumps.
- **Sinking funds:** a month tick updates the card ring and the summary ring immediately; the arcs are plain SVG `stroke-dasharray`, so they print and scale with the page.
- **Focus:** 2px tangerine outline, 3px offset, everywhere.
- **Reduced motion:** all animations and transitions collapse to 0.001ms; smooth scroll is disabled; the stream is drawn complete and counts land on their final value immediately.
- **No** blur filters, no animated gradients, no custom cursor, no attention-seeking marquee.
- The playful moments are the “trim flexible spending” lever on the home sample, the fanned money stream, and the three what-if cards. Each changes a figure the household can act on; none is decoration.

---

## 8. Do's and don'ts

**Do**
1. Let the serif carry the voice and the sans carry the work; keep the mono for figures.
2. Put the year and publisher next to every real-world figure.
3. Use one hard offset shadow per screen, at most.
4. Make the arithmetic visible: a result should be traceable to the rows above it.
5. Keep the mobile bottom nav to five destinations with 44px+ targets and a clear active state.
6. Use sentence case for labels, chips and buttons.
7. Let charts be read without colour: labels and values are always present.
8. Keep the plan usable with the network off and no account.
9. Make the reset, preset and toggle states visible and reversible.
10. Write in plain household language: “left over”, “bills you cannot skip”, “the shelf with wiggle room”.

**Don't**
1. Don't use the cream + terracotta + serif landing-page default; the wall is chalk-green and the primary is cobalt.
2. Don't put one word of the headline in italic, bold or another colour for decoration.
3. Don't build the page out of identical rounded cards with the same soft shadow.
4. Don't use all-caps tracked eyebrows or monospace labels as a costume.
5. Don't use gradient washes, glassmorphism, blur, or a dark neon-on-black “fintech” skin.
6. Don't invent a statistic, round a year away, or present an average as a median.
7. Don't hide the source register behind a tooltip; it is a page.
8. Don't animate numbers just to look busy; the value is the point.
9. Don't use red/green as the only signal for over/under budget.
10. Don't let horizontal overflow appear at 390px, ever.

---

## 9. Responsive behaviour

**Breakpoints**
- `1120px`: tighter gutters, smaller result donut.
- `960px`: hero to one column; stat strip to 2×2; plan, breakdown and goals to one column; result panel stops being sticky.
- `760px`: mobile chrome — 62px bar, search and menu buttons, five-tab bottom nav, single-column ledger, 44px rows, chart stack, 16ch page-title max, 20px gutters. The `Tools` menu collapses into the eight-row phone sheet. The debt workbench becomes one column and its two curves stack as portrait cards; sinking funds go to one card per row and six month ticks per line. Below 1120px the money stream becomes two segmented bars with labelled keys; at 760px the plan toolbar controls grow to 44px.
- `390px`: hints hidden in the ledger; sample rows tightened.

**Touch and readability**
- Buttons ≥42px high, nav targets ≥58px, ledger rows ≥44px on mobile.
- Body ≥15.5px on mobile; source text ≥9px.
- The plan page keeps a fixed “left over” bar above the bottom nav so the live result is visible while the form is being edited.
- Charts are SVG with a viewBox; they scale without a horizontal scrollbar. The breakdown donut caps at 260px and bars keep 11.5px labels. The money stream swaps to the segmented bars below 1120px; the search sheet and menu become full-height paper panels.
- No page at 390px has horizontal overflow; the footer stacks and the source list collapses to one column.

**Evidence**
Screenshots at 1280×1280 (home, hero and money stream), 1280×900 (plan), 1280×900 (debt payoff workbench, with both stacked curves) and 390×844 (goals on a phone) are in `screenshots/`; `shots.json` names the route and viewport of each. The first by name is the cover: the home hero with the money stream.
