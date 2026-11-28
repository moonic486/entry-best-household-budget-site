// Export and print are real, not a screenshot of a button: the CSV is built
// from the same plan the ledger reads, and print uses the browser's own print
// path with a quiet stylesheet. Nothing leaves the browser except the file the
// household chooses to download.
import { CATEGORIES, GOAL_PRESETS, PRESETS } from './data.js';
import { calculate, emergencyTarget } from './calc.js';
import { money, moneyExact } from './format.js';

function localDate(date = new Date()) {
  const pad = (value) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const esc = (value) => {
  const text = String(value ?? '');
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export function planCsv(sourcePlan) {
  const result = calculate(sourcePlan);
  const preset = PRESETS.find((item) => item.id === sourcePlan.presetId);
  const goal = GOAL_PRESETS.find((item) => item.id === sourcePlan.goal?.preset);
  const date = localDate();
  const rows = [
    ['Hutch household plan'],
    ['Exported', date],
    ['Currency', 'USD per month'],
    ['Preset', preset?.label ?? 'Custom plan'],
    [],
    ['Section', 'Line', 'Amount'],
    ['Income', 'Earner one', sourcePlan.income.earner1],
    ['Income', 'Earner two', sourcePlan.income.earner2],
    ['Income', 'Other income', sourcePlan.income.other],
    ['Total', 'Take-home pay', result.income],
    [],
  ];
  for (const category of CATEGORIES) {
    rows.push([category.group === 'fixed' ? 'Fixed costs' : 'Flexible spending', category.label, sourcePlan.values[category.key] ?? 0]);
  }
  rows.push(
    [],
    ['Total', 'Fixed costs', result.fixed],
    ['Total', 'Flexible spending', result.flexible],
    ['Total', 'Spending', result.spent],
    ['Total', 'Left over', result.left],
    ['Rate', 'Savings rate', `${result.savingsRate.toFixed(1)}%`],
    ['Rate', 'Housing share of take-home', `${result.housingShare.toFixed(1)}%`],
    ['Year', 'Left over at this pace', result.annualLeft],
    [],
    ['Emergency fund', 'Months of essentials', sourcePlan.emergency.months],
    ['Emergency fund', 'Target', emergencyTarget(sourcePlan, result)],
    ['Emergency fund', 'Already saved', sourcePlan.emergency.saved],
    ['Emergency fund', 'Monthly contribution', sourcePlan.emergency.monthly],
    [],
    ['Goal', goal?.label ?? 'Custom goal', sourcePlan.goal.target],
    ['Goal', 'Already saved', sourcePlan.goal.saved],
    ['Goal', 'Monthly contribution', sourcePlan.goal.monthly],
    [],
    ['Note', 'Hutch does not deduct tax, pension or student-loan repayments.'],
    ['Note', 'This file is made in the browser from the plan saved there; no data was sent anywhere.'],
  );
  return `\uFEFF${rows.map((row) => row.map(esc).join(',')).join('\r\n')}\r\n`;
}

export function downloadCsv(sourcePlan) {
  const csv = planCsv(sourcePlan);
  const date = localDate();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `hutch-plan-${date}.csv`;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  return { name: anchor.download, bytes: blob.size };
}

export function planText(sourcePlan) {
  const result = calculate(sourcePlan);
  const preset = PRESETS.find((item) => item.id === sourcePlan.presetId);
  return [
    'Hutch — a household plan',
    `Preset: ${preset?.label ?? 'Custom plan'}`,
    `Take-home: ${moneyExact(result.income)}`,
    `Fixed costs: ${moneyExact(result.fixed)}`,
    `Flexible spending: ${moneyExact(result.flexible)}`,
    `Left over: ${moneyExact(result.left)} a month (${result.savingsRate.toFixed(1)}% saved)`,
    `At this pace: ${money(result.annualLeft)} a year`,
    `Emergency fund: ${money(result.essential)} essentials a month, target ${money(emergencyTarget(sourcePlan, result))}`,
  ].join('\n');
}
