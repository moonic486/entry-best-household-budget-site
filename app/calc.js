// The arithmetic behind every number Hutch shows. Pure functions, no DOM:
// the plan goes in, a described result comes out, and every view reads the
// same result.
import { CATEGORIES } from './data.js';

const safe = (n) => (Number.isFinite(n) && n > 0 ? n : 0);

export function incomeOf(plan) {
  return ['earner1', 'earner2', 'other'].reduce((sum, key) => sum + safe(plan.income?.[key]), 0);
}

export function categoryRows(plan) {
  return CATEGORIES.map((category) => ({
    ...category,
    value: safe(plan.values?.[category.key]),
  }));
}

export function calculate(plan) {
  const income = incomeOf(plan);
  const rows = categoryRows(plan);
  const fixedRows = rows.filter((row) => row.group === 'fixed');
  const flexibleRows = rows.filter((row) => row.group === 'flexible');
  const fixed = fixedRows.reduce((sum, row) => sum + row.value, 0);
  const flexible = flexibleRows.reduce((sum, row) => sum + row.value, 0);
  const spent = fixed + flexible;
  const left = income - spent;
  const savingsRate = income > 0 ? (left / income) * 100 : 0;
  const essential = rows.filter((row) => row.need).reduce((sum, row) => sum + row.value, 0);
  const housing = rows.find((row) => row.key === 'housing')?.value ?? 0;
  const food = (rows.find((row) => row.key === 'groceries')?.value ?? 0) + (rows.find((row) => row.key === 'dining')?.value ?? 0);
  const health = rows.find((row) => row.key === 'health')?.value ?? 0;

  const byCategory = rows
    .filter((row) => row.value > 0)
    .map((row) => ({
      ...row,
      share: income > 0 ? (row.value / income) * 100 : 0,
      spendShare: spent > 0 ? (row.value / spent) * 100 : 0,
      need: row.need,
    }))
    .sort((a, b) => b.value - a.value);

  return {
    income,
    rows,
    fixed,
    flexible,
    spent,
    left,
    savingsRate,
    essential,
    housing,
    food,
    health,
    housingShare: income > 0 ? (housing / income) * 100 : 0,
    fixedShare: income > 0 ? (fixed / income) * 100 : 0,
    flexibleShare: income > 0 ? (flexible / income) * 100 : 0,
    leftShare: income > 0 ? (left / income) * 100 : 0,
    annualLeft: left * 12,
    byCategory,
    overBudget: left < 0,
  };
}

export function statusOf(result) {
  if (result.income === 0) {
    return {
      tone: 'neutral',
      title: 'Start with what comes in',
      body: 'Enter take-home pay and the rest of the page will take shape.',
    };
  }
  if (result.left < 0) {
    return {
      tone: 'alert',
      title: 'The month is short',
      body: 'This month spends more than it brings in. The flexible shelf is the first place to look.',
    };
  }
  if (result.savingsRate < 5) {
    return {
      tone: 'tight',
      title: 'A thin cushion',
      body: 'Less than 5% is left over. Even a small, automatic transfer changes the shape of the year.',
    };
  }
  if (result.savingsRate < 15) {
    return {
      tone: 'steady',
      title: 'A steady month',
      body: 'You are saving, but under the 15% that many planners use as a working target. Point the next raise here first.',
    };
  }
  return {
    tone: 'strong',
    title: 'A strong month',
    body: 'More than 15% is left over. Send the surplus somewhere deliberate before it becomes ordinary spending.',
  };
}

export function emergencyTarget(plan, result) {
  const months = Math.max(1, Number(plan.emergency?.months) || 6);
  return result.essential * months;
}

export function progressOf(target, saved) {
  return target > 0 ? Math.min(100, (saved / target) * 100) : 0;
}

export function monthsToTarget(target, saved, monthly) {
  const gap = Math.max(0, target - saved);
  if (gap === 0) return 0;
  if (!Number.isFinite(monthly) || monthly <= 0) return Infinity;
  return Math.ceil(gap / monthly);
}

export function goalPreset(id, presets) {
  return presets.find((preset) => preset.id === id) ?? presets[0];
}

export function mapFilter(rows, filter) {
  if (filter === 'all') return rows;
  if (filter === 'fixed' || filter === 'flexible') return rows.filter((row) => row.group === filter);
  if (filter === 'need') return rows.filter((row) => row.need);
  if (filter === 'want') return rows.filter((row) => !row.need);
  if (filter === 'future') return [];
  return rows;
}
