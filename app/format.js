// Number and date formatting. One place, so a dollar always looks like a dollar.
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const usdExact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function money(value) {
  const n = Number.isFinite(value) ? value : 0;
  return n < 0 ? `−${usd.format(Math.abs(n))}` : usd.format(n);
}

export function moneyExact(value) {
  const n = Number.isFinite(value) ? value : 0;
  return n < 0 ? `−${usdExact.format(Math.abs(n))}` : usdExact.format(n);
}

export function pct(value, digits = 1) {
  const n = Number.isFinite(value) ? value : 0;
  return `${n.toFixed(digits)}%`;
}

export function pctWhole(value) {
  return `${Math.round(Number.isFinite(value) ? value : 0)}%`;
}

export function monthsLabel(value) {
  if (!Number.isFinite(value) || value < 0) return '—';
  if (value === 0) return 'now';
  if (value === 1) return '1 month';
  if (value < 48) return `${Math.ceil(value)} months`;
  const years = value / 12;
  return `${years.toFixed(1)} years`;
}

export function monthShort(key) {
  const [year, month] = key.split('-').map(Number);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[month - 1]} ${String(year).slice(2)}`;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}

export function amountFromInput(value) {
  const cleaned = String(value).replace(/[^0-9.-]/g, '');
  const n = Number.parseFloat(cleaned);
  return Number.isFinite(n) ? clamp(n, 0, 1000000) : 0;
}

export function share(part, whole) {
  return whole > 0 ? (part / whole) * 100 : 0;
}

export function signed(value, digits = 0) {
  const n = Number.isFinite(value) ? value : 0;
  const sign = n > 0 ? '+' : n < 0 ? '−' : '';
  return `${sign}${usd.format(Math.abs(n))}`;
}
