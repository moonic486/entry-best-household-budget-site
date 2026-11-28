// Everything Hutch shows lives in this file: the sample plans, the categories,
// and the real-world figures, each with its publisher and year. No figure is
// fetched when the site runs.

export const BRAND = {
  name: 'Hutch',
  wordmark: 'hutch',
  tagline: 'A household budget, kept like a cupboard.',
  description:
    'A private, working household budget: plan the month, see the shape of your spending, and size a cushion before you need one.',
};

// Every figure the tools read. Money is in whole dollars per month.
export const DEFAULT_PLAN = {
  presetId: 'sample',
  income: { earner1: 4260, earner2: 1380, other: 260 },
  values: {
    housing: 1820,
    utilities: 272,
    insurance: 318,
    transport: 520,
    debt: 240,
    childcare: 0,
    fixedOther: 130,
    groceries: 720,
    dining: 235,
    shopping: 165,
    health: 120,
    fun: 175,
    flexOther: 85,
  },
  emergency: { months: 6, saved: 6200, monthly: 600 },
  goal: { preset: 'repair', target: 12000, saved: 3500, monthly: 500 },
};

export const PRESETS = [
  {
    id: 'sample',
    label: 'Two adults, one child',
    note: 'Sample household · $5,900 take-home',
    plan: DEFAULT_PLAN,
  },
  {
    id: 'single',
    label: 'Single renter',
    note: 'One adult · $4,180 take-home',
    plan: {
      income: { earner1: 4000, earner2: 0, other: 180 },
      values: {
        housing: 1380,
        utilities: 190,
        insurance: 210,
        transport: 330,
        debt: 180,
        childcare: 0,
        fixedOther: 90,
        groceries: 420,
        dining: 180,
        shopping: 110,
        health: 90,
        fun: 140,
        flexOther: 60,
      },
      emergency: { months: 6, saved: 3100, monthly: 350 },
      goal: { preset: 'holiday', target: 4000, saved: 900, monthly: 300 },
    },
  },
  {
    id: 'retired',
    label: 'Retired couple',
    note: 'Two adults · $4,650 take-home',
    plan: {
      income: { earner1: 2900, earner2: 1300, other: 450 },
      values: {
        housing: 980,
        utilities: 310,
        insurance: 260,
        transport: 280,
        debt: 0,
        childcare: 0,
        fixedOther: 110,
        groceries: 560,
        dining: 210,
        shopping: 120,
        health: 410,
        fun: 180,
        flexOther: 90,
      },
      emergency: { months: 8, saved: 11800, monthly: 300 },
      goal: { preset: 'holiday', target: 6500, saved: 2100, monthly: 250 },
    },
  },
  {
    id: 'median',
    label: 'US median, after tax',
    note: 'Illustrative · $6,338 take-home',
    plan: {
      income: { earner1: 4900, earner2: 1200, other: 238 },
      values: {
        housing: 2150,
        utilities: 300,
        insurance: 330,
        transport: 560,
        debt: 250,
        childcare: 0,
        fixedOther: 150,
        groceries: 760,
        dining: 250,
        shopping: 180,
        health: 140,
        fun: 190,
        flexOther: 100,
      },
      emergency: { months: 6, saved: 5200, monthly: 500 },
      goal: { preset: 'repair', target: 12000, saved: 3000, monthly: 400 },
    },
  },
];

export const INCOME_ROWS = [
  { key: 'earner1', label: 'Earner one', hint: 'Take-home pay' },
  { key: 'earner2', label: 'Earner two', hint: 'Take-home pay' },
  { key: 'other', label: 'Other income', hint: 'Benefits, side work' },
];

// group: fixed or flexible. need: counted in a bare-bones month.
export const CATEGORIES = [
  {
    key: 'housing',
    label: 'Housing',
    hint: 'Rent or mortgage',
    group: 'fixed',
    need: true,
    color: 'var(--cobalt)',
    hex: '#2749b8',
    benchmark: 33.9,
    benchmarkLabel: 'US average, all consumer units, 2025',
  },
  {
    key: 'utilities',
    label: 'Utilities',
    hint: 'Power, water, internet',
    group: 'fixed',
    need: true,
    color: 'var(--sky)',
    hex: '#7e9fb3',
  },
  {
    key: 'insurance',
    label: 'Insurance',
    hint: 'Home, car, health',
    group: 'fixed',
    need: true,
    color: 'var(--steel)',
    hex: '#5e7280',
  },
  {
    key: 'transport',
    label: 'Transport',
    hint: 'Car, fuel, transit',
    group: 'fixed',
    need: true,
    color: 'var(--tangerine)',
    hex: '#ef5b2a',
    benchmark: 16.5,
    benchmarkLabel: 'US average, all consumer units, 2025',
  },
  {
    key: 'debt',
    label: 'Debt payments',
    hint: 'Cards, loans',
    group: 'fixed',
    need: true,
    color: 'var(--brick)',
    hex: '#b5482f',
  },
  {
    key: 'childcare',
    label: 'Childcare',
    hint: 'Care and school',
    group: 'fixed',
    need: true,
    color: 'var(--plum)',
    hex: '#7b5e86',
  },
  {
    key: 'fixedOther',
    label: 'Other fixed',
    hint: 'Dues and fees',
    group: 'fixed',
    need: false,
    color: 'var(--sand)',
    hex: '#b9a88b',
  },
  {
    key: 'groceries',
    label: 'Groceries',
    hint: 'Food at home',
    group: 'flexible',
    need: true,
    color: 'var(--pistachio)',
    hex: '#8eae6d',
  },
  {
    key: 'dining',
    label: 'Dining out',
    hint: 'Cafes, takeaway',
    group: 'flexible',
    need: false,
    color: 'var(--butter)',
    hex: '#d9b44a',
  },
  {
    key: 'shopping',
    label: 'Shopping',
    hint: 'Clothes, home',
    group: 'flexible',
    need: false,
    color: 'var(--lavender)',
    hex: '#9188bd',
  },
  {
    key: 'health',
    label: 'Health',
    hint: 'Prescriptions, dental',
    group: 'flexible',
    need: true,
    color: 'var(--rose)',
    hex: '#cf8874',
    benchmark: 7.9,
    benchmarkLabel: 'US average health share, 2025',
  },
  {
    key: 'fun',
    label: 'Fun',
    hint: 'Sport, books, out',
    group: 'flexible',
    need: false,
    color: 'var(--apricot)',
    hex: '#e8965f',
  },
  {
    key: 'flexOther',
    label: 'Other flexible',
    hint: 'Gifts, repairs',
    group: 'flexible',
    need: false,
    color: 'var(--clay)',
    hex: '#c4a18a',
  },
];

export const CATEGORY_BY_KEY = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));

export const GOAL_PRESETS = [
  { id: 'repair', label: 'A home repair', target: 12000, saved: 3500 },
  { id: 'car', label: 'Replace the car', target: 18000, saved: 5200 },
  { id: 'holiday', label: 'A real holiday', target: 4000, saved: 900 },
  { id: 'deposit', label: 'A home deposit', target: 40000, saved: 12500 },
];

// ---- The real world -------------------------------------------------------
// Each entry is a published statistic, not a live feed. Year and publisher
// travel with the value everywhere it is shown.

export const NATIONAL = [
  {
    id: 'income',
    value: 87460,
    format: 'money',
    label: 'Median household income',
    year: '2025',
    source: 'U.S. Census Bureau',
    note: 'Money income before taxes, all household types. Up 2.6% from 2024.',
  },
  {
    id: 'saving',
    value: 5.4,
    format: 'pct',
    label: 'US personal saving rate',
    year: '2025 average',
    source: 'BEA, via FRED',
    note: 'Personal saving as a share of disposable personal income, monthly average.',
  },
  {
    id: 'cpi',
    value: 2.7,
    format: 'pct',
    label: 'CPI-U, December to December',
    year: '2025',
    source: 'U.S. Bureau of Labor Statistics',
    note: 'All items, not seasonally adjusted. Food rose 3.1%; energy 2.3%.',
  },
  {
    id: 'rent',
    value: 49.7,
    format: 'pct',
    label: 'Renters who are cost-burdened',
    year: '2023',
    source: 'U.S. Census Bureau, ACS',
    note: '21 million households spent more than 30% of income on housing.',
  },
];

export const INCOME_TREND = [
  { year: 2015, value: 56520 },
  { year: 2016, value: 59040 },
  { year: 2017, value: 61140 },
  { year: 2018, value: 63180 },
  { year: 2019, value: 68700 },
  { year: 2020, value: 68010 },
  { year: 2021, value: 70780 },
  { year: 2022, value: 74580 },
  { year: 2023, value: 80610 },
  { year: 2024, value: 85210 },
  { year: 2025, value: 87460 },
];

// BEA personal saving rate, monthly, seasonally adjusted annual rate.
export const SAVING_TREND = [
  { month: '2025-01', value: 5.7 },
  { month: '2025-02', value: 5.7 },
  { month: '2025-03', value: 5.7 },
  { month: '2025-04', value: 6.2 },
  { month: '2025-05', value: 5.7 },
  { month: '2025-06', value: 5.5 },
  { month: '2025-07', value: 5.3 },
  { month: '2025-08', value: 5.2 },
  { month: '2025-09', value: 5.1 },
  { month: '2025-10', value: 4.9 },
  { month: '2025-11', value: 4.9 },
  { month: '2025-12', value: 5.0 },
  { month: '2026-01', value: 5.6 },
  { month: '2026-02', value: 5.3 },
  { month: '2026-03', value: 5.1 },
  { month: '2026-04', value: 4.4 },
  { month: '2026-05', value: 4.3 },
  { month: '2026-06', value: 4.2 },
  { month: '2026-07', value: 4.4 },
  { month: '2026-08', value: 3.9 },
  { month: '2026-09', value: 3.6 },
  { month: '2026-10', value: 4.1 },
];

export const CPI_TREND = [
  { year: 2021, value: 7.0 },
  { year: 2022, value: 6.5 },
  { year: 2023, value: 3.4 },
  { year: 2024, value: 2.9 },
  { year: 2025, value: 2.7 },
];

// BLS Consumer Expenditure Survey, 2025, all consumer units.
export const CE_SHARES = [
  { label: 'Housing', value: 33.9, color: 'var(--cobalt)' },
  { label: 'Transport', value: 16.5, color: 'var(--tangerine)' },
  { label: 'Food', value: 13.0, color: 'var(--pistachio)' },
  { label: 'Pensions & insurance', value: 12.4, color: 'var(--plum)' },
  { label: 'Health care', value: 7.9, color: 'var(--rose)' },
  { label: 'Everything else', value: 16.3, color: 'var(--sand)' },
];

export const CE_FACTS = {
  total: 81905,
  housing: 27790,
  food: 10633,
  transport: 13492,
  health: 6470,
  pensions: 10175,
  incomeBeforeTax: 110847,
  year: 2025,
};

export const SOURCES = [
  {
    id: 'census-income',
    publisher: 'U.S. Census Bureau',
    title: 'Income in the United States: 2025',
    detail: 'Current Population Survey, 2026 Annual Social and Economic Supplement. Table 1 and Table 3.',
    year: '2026',
    url: 'https://www.census.gov/library/publications/2026/demo/p60-289.html',
  },
  {
    id: 'census-trend',
    publisher: 'U.S. Census Bureau, via FRED',
    title: 'Median Household Income in the United States (MEHOINUSA646N)',
    detail: 'Nominal median household income, annual, 2015–2023. Retrieved 28 November 2026. The 2024 and 2025 values are from P60-289, Table 1.',
    year: '2026',
    url: 'https://fred.stlouisfed.org/series/MEHOINUSA646N',
  },
  {
    id: 'bls-ce',
    publisher: 'U.S. Bureau of Labor Statistics',
    title: 'Consumer Expenditures — 2025',
    detail: 'News release USDL-26-1619, 29 October 2026. Tables 1 and 2.',
    year: '2026',
    url: 'https://www.bls.gov/news.release/cesan.nr0.htm',
  },
  {
    id: 'bls-cpi',
    publisher: 'U.S. Bureau of Labor Statistics',
    title: 'Consumer Price Index: 2025 in review',
    detail: 'The Economics Daily, December-to-December changes, all items.',
    year: '2026',
    url: 'https://www.bls.gov/opub/ted/2026/consumer-price-index-2025-in-review.htm',
  },
  {
    id: 'census-rent',
    publisher: 'U.S. Census Bureau',
    title: 'Nearly Half of Renter Households Are Cost-Burdened',
    detail: '2023 American Community Survey 1-year estimates, released 12 September 2024.',
    year: '2024',
    url: 'https://www.census.gov/newsroom/press-releases/2024/renter-households-cost-burdened-race.html',
  },
  {
    id: 'fred-saving',
    publisher: 'U.S. Bureau of Economic Analysis, via FRED',
    title: 'Personal Saving Rate (PSAVERT)',
    detail: 'Monthly, seasonally adjusted annual rate. Retrieved 28 November 2026.',
    year: '2026',
    url: 'https://fred.stlouisfed.org/series/PSAVERT',
  },
  {
    id: 'cfpb',
    publisher: 'Consumer Financial Protection Bureau',
    title: 'An essential guide to building an emergency fund',
    detail: 'A guide to sizing and holding an emergency fund; Hutch treats 3–6 months as a starting range, not a rule.',
    year: '2020',
    url: 'https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/',
  },
];

export const SOURCE_BY_ID = Object.fromEntries(SOURCES.map((s) => [s.id, s]));

export const INSIGHT_TIPS = [
  {
    title: 'Fix the roof before the storm',
    body:
      'Housing is the largest line for most households. In 2025 the average consumer unit spent 33.9% of its budget on housing — and in 2023, 49.7% of renters crossed the 30% cost-burden line. A housing number you can live with is the first budget decision.',
    link: '#/plan',
    linkLabel: 'Check your housing share',
  },
  {
    title: 'A rate is not a finish line',
    body:
      'The US personal saving rate averaged 5.4% in 2025. That is an average across very different households, not a target. A household with one income and a young child needs a different cushion from a retired couple.',
    link: '#/goals',
    linkLabel: 'Size your own cushion',
  },
  {
    title: 'Inflation is a budget line',
    body:
      'Prices rose 2.7% from December 2024 to December 2025, after 2.9% the year before. On a $5,900 monthly plan, 2.7% is about $159 a month — the same plan quietly costing more.',
    link: '#/breakdown',
    linkLabel: 'See the shape of your month',
  },
  {
    title: 'Cut where the wiggle is',
    body:
      'Fixed costs are hard to move this month. Flexible spending is where a household can find room without changing its life: a 10% trim on $1,500 is $150 a month, or $1,800 a year, without touching rent.',
    link: '#/plan',
    linkLabel: 'Try a trim in the plan',
  },
];

export const METHOD_NOTES = [
  {
    q: 'What counts as “left over”?',
    a: 'Take-home income minus every fixed and flexible cost you enter. It is the money available for saving, debt paydown beyond the minimum, or anything else. Hutch does not assume you save it — it shows what is there.',
  },
  {
    q: 'How is the savings rate calculated?',
    a: 'Left over ÷ take-home income, shown as a percentage. Retirement contributions taken directly from a paycheck are not visible here. Add them to “Other income” if you want them counted, and add the same amount to a cost line if you want the net effect to stay neutral.',
  },
  {
    q: 'What is an essential cost?',
    a: 'Housing, utilities, insurance, transport, minimum debt payments, childcare, groceries and health costs. Dining out, shopping, fun and “other flexible” are left out. The emergency-fund target uses essentials only, because a cushion is for the bills that keep arriving.',
  },
  {
    q: 'Why 3 to 6 months?',
    a: 'It is a common planning range, not a rule of law. Three months suits a stable two-income household; six or more suits a single income, variable pay, or a household with higher health or care costs. The slider goes to 12 so you can choose.',
  },
  {
    q: 'Why compare with an “average consumer unit”?',
    a: 'The BLS Consumer Expenditure Survey reports averages, which are pulled up by high-spending households. The Census median income is a different measure and a different year. Hutch labels both so you can see the difference rather than treating one as the other.',
  },
  {
    q: 'Where do my numbers go?',
    a: 'Into this browser’s localStorage, under the key hutch.plan.v1. Nowhere else. There is no account, no analytics, no bank connection and no network request when the site runs. Clearing site data removes the plan.',
  },
];
