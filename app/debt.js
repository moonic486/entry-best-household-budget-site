// Debt payoff arithmetic. Pure functions: balances, rates and minimums go in;
// two month-by-month schedules come out. The chart, the verdict and the table
// all read the same simulation, so no two numbers can disagree.
import { money, pct } from './format.js';

const MONTH_CAP = 120;
const CLEARED = 0.005;

const clampNumber = (value, min, max) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
};

export function normaliseDebts(items) {
  return items.map((item, index) => ({
    id: item.id || `debt-${index + 1}`,
    name: String(item.name || `Debt ${index + 1}`).slice(0, 40),
    balance: clampNumber(item.balance, 0, 1000000),
    apr: clampNumber(item.apr, 0, 60),
    min: clampNumber(item.min, 0, 100000),
  }));
}

/** The order the spare money attacks the balances. */
export function payoffOrder(debts, strategy) {
  return [...debts].sort((a, b) => {
    if (strategy === 'snowball') {
      return a.balance - b.balance || b.apr - a.apr || a.id.localeCompare(b.id);
    }
    return b.apr - a.apr || a.balance - b.balance || a.id.localeCompare(b.id);
  });
}

function snapshot(month, items, totalInterest, interestByDebt, pool) {
  let total = 0;
  const balances = {};
  for (const item of items) {
    balances[item.id] = Math.max(0, item.balance);
    total += balances[item.id];
  }
  return { month, total, balances, interest: totalInterest, interestByDebt: { ...interestByDebt }, pool };
}

/**
 * Run a payoff. The monthly budget is the sum of today's minimums plus the
 * extra: when a balance closes, its minimum is not spent elsewhere, it rolls
 * onto the next target. Interest is charged before the payment, as a card does.
 */
export function simulateDebts(input, extra, strategy = 'avalanche') {
  const debts = normaliseDebts(input);
  const extraPayment = clampNumber(extra, 0, 100000);
  const minimumTotal = debts.reduce((sum, item) => sum + (item.balance > 0 ? item.min : 0), 0);
  const monthlyBudget = minimumTotal + extraPayment;
  const startTotal = debts.reduce((sum, item) => sum + item.balance, 0);
  const order = payoffOrder(debts, strategy);
  const working = debts.map((item) => ({ ...item }));
  const interestByDebt = Object.fromEntries(working.map((item) => [item.id, 0]));
  const rows = [snapshot(0, working, 0, interestByDebt, monthlyBudget)];
  let totalInterest = 0;
  let month = 0;
  let firstCleared = null;

  const allClear = () => working.every((item) => item.balance <= CLEARED);

  while (month < MONTH_CAP && !allClear() && startTotal > 0) {
    month += 1;
    for (const item of working) {
      if (item.balance <= 0) continue;
      const interest = (item.balance * item.apr) / 1200;
      item.balance += interest;
      totalInterest += interest;
      interestByDebt[item.id] += interest;
    }

    let pool = monthlyBudget;
    for (const item of working) {
      if (item.balance <= 0 || pool <= 0) continue;
      const pay = Math.min(item.min, item.balance, pool);
      item.balance -= pay;
      pool -= pay;
    }
    for (const target of order) {
      if (pool <= 0) break;
      const item = working.find((entry) => entry.id === target.id);
      if (!item || item.balance <= 0) continue;
      const pay = Math.min(pool, item.balance);
      item.balance -= pay;
      pool -= pay;
    }

    const justCleared = working.find((item) => item.balance <= CLEARED && !item.clearedAt);
    for (const item of working) {
      if (item.balance <= CLEARED) {
        item.balance = 0;
        if (!item.clearedAt) item.clearedAt = month;
      }
    }
    if (!firstCleared && justCleared) firstCleared = justCleared;

    rows.push(snapshot(month, working, totalInterest, interestByDebt, monthlyBudget));
  }

  const cleared = allClear();
  const months = startTotal === 0 ? 0 : cleared ? month : Infinity;
  return {
    strategy,
    debts,
    order,
    orderIds: order.map((item) => item.id),
    rows,
    months,
    cleared,
    totalInterest,
    interestByDebt,
    minimumTotal,
    extraPayment,
    monthlyBudget,
    startTotal,
    firstCleared: firstCleared ? { name: firstCleared.name, month: firstCleared.clearedAt } : null,
    monthsShown: Math.min(rows.length - 1, MONTH_CAP),
  };
}

function payoffDate(months) {
  if (!Number.isFinite(months)) return 'not at this payment';
  if (months === 0) return 'already clear';
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function compareDebts(input, extra) {
  const snowball = simulateDebts(input, extra, 'snowball');
  const avalanche = simulateDebts(input, extra, 'avalanche');
  const baseline = simulateDebts(input, 0, 'avalanche');
  const debts = avalanche.debts;
  const empty = debts.length > 0 && debts.every((debt) => debt.balance <= 0);

  if (empty) {
    return {
      debts,
      snowball,
      avalanche,
      baseline,
      winner: null,
      empty: true,
      best: avalanche,
      other: snowball,
      highest: payoffOrder(debts, 'avalanche')[0],
      smallest: payoffOrder(debts, 'snowball')[0],
      headline: 'Nothing to pay',
      sentence: 'Every balance is already at zero. Add a balance above and both orders will draw a curve.',
      strategyGap: 0,
      monthGap: 0,
      interestSaved: null,
      baselineInterest: null,
      payoffDate,
    };
  }

  let winner = 'avalanche';
  if (snowball.cleared && !avalanche.cleared) winner = 'snowball';
  else if (avalanche.cleared && !snowball.cleared) winner = 'avalanche';
  else if (snowball.cleared && avalanche.cleared) {
    const difference = avalanche.totalInterest - snowball.totalInterest;
    if (difference > 1) winner = 'snowball';
    else if (Math.abs(difference) <= 1 && snowball.months < avalanche.months) winner = 'snowball';
  } else {
    winner = null;
  }

  const best = winner === 'snowball' ? snowball : avalanche;
  const other = winner === 'snowball' ? avalanche : snowball;
  const highest = payoffOrder(debts, 'avalanche')[0];
  const smallest = payoffOrder(debts, 'snowball')[0];
  const baselineInterest = baseline.cleared ? baseline.totalInterest : null;
  const interestSaved = baselineInterest !== null && best.cleared ? Math.max(0, baselineInterest - best.totalInterest) : null;
  const strategyGap = best.cleared && other.cleared ? Math.max(0, other.totalInterest - best.totalInterest) : null;
  const monthGap = best.cleared && other.cleared ? Math.max(0, other.months - best.months) : null;

  let headline;
  let sentence;
  const level = winner && strategyGap !== null && strategyGap <= 1 && monthGap === 0;
  if (level) {
    headline = avalanche.extraPayment === 0 ? 'The extra payment is the lever' : 'Both orders finish together';
    sentence = avalanche.extraPayment === 0
      ? `With no extra payment, both orders take ${best.months} months and cost ${money(best.totalInterest)} in interest. Add something extra and the order starts to matter.`
      : `Snowball and avalanche both clear in ${best.months} months at ${money(best.totalInterest)} interest. The order changes the cost only when the smallest balance and the highest rate are different debts.`;
  } else if (!winner) {
    headline = 'Raise the extra payment';
    sentence = `At ${money(avalanche.monthlyBudget)} a month the interest outruns the payment on these balances. Raise the extra amount before choosing an order.`;
  } else {
    headline = winner === 'avalanche' ? 'Avalanche wins on interest' : 'Snowball wins here';
    const advice = winner === 'avalanche'
      ? `point every spare dollar at the ${highest.name} (${pct(highest.apr, 1)} APR) first`
      : `clear the ${smallest.name} first, then roll its minimum onto the next balance`;
    sentence = `${winner === 'avalanche' ? 'Avalanche' : 'Snowball'} clears all ${debts.length} balances in ${best.months} months and costs ${money(best.totalInterest)} in interest — ${money(strategyGap)} less than ${winner === 'avalanche' ? 'snowball' : 'avalanche'}, so ${advice}.`;
  }

  return {
    debts,
    snowball,
    avalanche,
    baseline,
    winner,
    best,
    other,
    highest,
    smallest,
    headline,
    sentence,
    strategyGap,
    monthGap,
    interestSaved,
    baselineInterest,
    payoffDate,
  };
}
