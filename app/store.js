// One plan, kept in this browser. No account, no server, no sync. The store
// clones the sample so editing a plan never changes the preset it came from.
import { DEFAULT_PLAN, PRESETS } from './data.js';

const KEY = 'hutch.plan.v1';
const listeners = new Set();

const clone = (value) => JSON.parse(JSON.stringify(value));

function mergePlan(base, incoming) {
  return {
    presetId: incoming?.presetId ?? base.presetId ?? 'sample',
    income: { ...base.income, ...(incoming?.income ?? {}) },
    values: { ...base.values, ...(incoming?.values ?? {}) },
    emergency: { ...base.emergency, ...(incoming?.emergency ?? {}) },
    goal: { ...base.goal, ...(incoming?.goal ?? {}) },
  };
}

function read() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return clone(DEFAULT_PLAN);
    return mergePlan(DEFAULT_PLAN, JSON.parse(raw));
  } catch {
    return clone(DEFAULT_PLAN);
  }
}

export const plan = read();

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function commit() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(plan));
  } catch {
    // A private window or a full disk: the tools still work for this visit.
  }
  for (const listener of listeners) listener(plan);
}

export function setIncome(key, value) {
  plan.income[key] = value;
  plan.presetId = 'custom';
  commit();
}

export function setValue(key, value) {
  plan.values[key] = value;
  plan.presetId = 'custom';
  commit();
}

export function setEmergency(key, value) {
  plan.emergency[key] = value;
  commit();
}

export function setGoal(key, value) {
  plan.goal[key] = value;
  commit();
}

export function applyPreset(id) {
  const preset = PRESETS.find((item) => item.id === id) ?? PRESETS[0];
  const next = mergePlan(DEFAULT_PLAN, preset.plan);
  plan.presetId = preset.id;
  plan.income = next.income;
  plan.values = next.values;
  plan.emergency = next.emergency;
  plan.goal = next.goal;
  commit();
}

export function resetPlan() {
  applyPreset('sample');
}

export function replacePlan(next) {
  const merged = mergePlan(DEFAULT_PLAN, next);
  plan.presetId = next.presetId ?? 'sample';
  plan.income = merged.income;
  plan.values = merged.values;
  plan.emergency = merged.emergency;
  plan.goal = merged.goal;
  commit();
}
