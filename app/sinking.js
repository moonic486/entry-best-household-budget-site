// Sinking-fund arithmetic: a yearly bill divided by twelve, and the months
// already set aside. One function feeds the cards, the rings and the total, so
// a tick in January moves every figure that should move.
export const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTH_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const safeAmount = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1000000) : 0;
};

export function normaliseSinking(items) {
  return items.map((item, index) => ({
    id: item.id || `fund-${index + 1}`,
    name: String(item.name || `Yearly bill ${index + 1}`).slice(0, 40),
    amount: safeAmount(item.amount),
    savedMonths: [...new Set((Array.isArray(item.savedMonths) ? item.savedMonths : [])
      .map((month) => Number(month))
      .filter((month) => Number.isInteger(month) && month >= 0 && month < 12))].sort((a, b) => a - b),
  }));
}

export function fundStats(item) {
  const amount = safeAmount(item.amount);
  const monthly = amount / 12;
  const months = Array.isArray(item.savedMonths) ? item.savedMonths.length : 0;
  const saved = monthly * months;
  return {
    amount,
    monthly,
    months,
    saved,
    remaining: Math.max(0, amount - saved),
    progress: Math.min(100, (months / 12) * 100),
  };
}

export function sinkingSummary(items) {
  const funds = normaliseSinking(items).map((item) => ({ ...item, stats: fundStats(item) }));
  const annual = funds.reduce((sum, item) => sum + item.stats.amount, 0);
  const monthly = funds.reduce((sum, item) => sum + item.stats.monthly, 0);
  const saved = funds.reduce((sum, item) => sum + item.stats.saved, 0);
  const months = funds.length > 0 ? funds.reduce((sum, item) => sum + item.stats.months, 0) / funds.length : 0;
  return {
    funds,
    annual,
    monthly,
    saved,
    remaining: Math.max(0, annual - saved),
    progress: annual > 0 ? Math.min(100, (saved / annual) * 100) : 0,
    averageMonths: months,
    complete: funds.length > 0 && funds.every((item) => item.stats.months === 12),
  };
}

export function toggleMonth(item, month) {
  const months = new Set(Array.isArray(item.savedMonths) ? item.savedMonths : []);
  if (months.has(month)) months.delete(month);
  else months.add(month);
  return [...months].sort((a, b) => a - b);
}
