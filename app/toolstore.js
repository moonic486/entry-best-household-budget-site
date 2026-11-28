// The two small tool shelves keep their own state in this browser, beside the
// plan. No server and no sync: a reload finds the same debts and the same
// months ticked. The sample is cloned so editing never changes the preset.
import { DEFAULT_DEBTS, DEFAULT_SINKING } from './tool-data.js';

const DEBT_KEY = 'hutch.debts.v1';
const SINKING_KEY = 'hutch.sinking.v1';
const clone = (value) => JSON.parse(JSON.stringify(value));

const isObject = (value) => value !== null && typeof value === 'object';

function read(key, fallback, validate) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return clone(fallback);
    const parsed = JSON.parse(raw);
    return validate(parsed) ? parsed : clone(fallback);
  } catch {
    return clone(fallback);
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A private window or a full disk: the tool still works for this visit.
  }
}

function validDebts(value) {
  return isObject(value) && Array.isArray(value.items) && value.items.length >= 2 && value.items.length <= 4
    && value.items.every((item) => isObject(item) && typeof item.id === 'string' && typeof item.name === 'string');
}

function validSinking(value) {
  return isObject(value) && Array.isArray(value.items) && value.items.length >= 3 && value.items.length <= 6
    && value.items.every((item) => isObject(item) && typeof item.id === 'string' && typeof item.name === 'string' && Array.isArray(item.savedMonths));
}

export const debtState = read(DEBT_KEY, DEFAULT_DEBTS, validDebts);
export const sinkingState = read(SINKING_KEY, DEFAULT_SINKING, validSinking);

const saveDebts = () => write(DEBT_KEY, debtState);
const saveSinking = () => write(SINKING_KEY, sinkingState);

export function setDebtExtra(value) {
  debtState.extra = Math.max(0, Number(value) || 0);
  saveDebts();
}

export function updateDebt(id, key, value) {
  const item = debtState.items.find((entry) => entry.id === id);
  if (!item) return;
  if (key === 'name') item.name = String(value).slice(0, 40);
  else item[key] = Math.max(0, Number(value) || 0);
  saveDebts();
}

export function addDebt() {
  if (debtState.items.length >= 4) return;
  const id = `debt-${Date.now().toString(36)}`;
  debtState.items.push({ id, name: 'Another balance', balance: 1500, apr: 15, min: 50 });
  saveDebts();
}

export function removeDebt(id) {
  if (debtState.items.length <= 2) return;
  debtState.items = debtState.items.filter((entry) => entry.id !== id);
  saveDebts();
}

export function resetDebts() {
  debtState.extra = DEFAULT_DEBTS.extra;
  debtState.items = clone(DEFAULT_DEBTS.items);
  saveDebts();
}

export function updateSinking(id, key, value) {
  const item = sinkingState.items.find((entry) => entry.id === id);
  if (!item) return;
  if (key === 'name') item.name = String(value).slice(0, 40);
  else item.amount = Math.max(0, Number(value) || 0);
  saveSinking();
}

export function toggleSinkingMonth(id, month) {
  const item = sinkingState.items.find((entry) => entry.id === id);
  if (!item) return;
  const months = new Set(item.savedMonths);
  if (months.has(month)) months.delete(month);
  else months.add(month);
  item.savedMonths = [...months].sort((a, b) => a - b);
  saveSinking();
}

export function setSinkingMonths(id, months) {
  const item = sinkingState.items.find((entry) => entry.id === id);
  if (!item) return;
  item.savedMonths = [...new Set(months.map(Number))].filter((month) => Number.isInteger(month) && month >= 0 && month < 12).sort((a, b) => a - b);
  saveSinking();
}

export function addSinking() {
  if (sinkingState.items.length >= 6) return;
  sinkingState.items.push({ id: `fund-${Date.now().toString(36)}`, name: 'Another yearly bill', amount: 900, savedMonths: [] });
  saveSinking();
}

export function removeSinking(id) {
  if (sinkingState.items.length <= 3) return;
  sinkingState.items = sinkingState.items.filter((entry) => entry.id !== id);
  saveSinking();
}

export function resetSinking() {
  sinkingState.items = clone(DEFAULT_SINKING.items);
  saveSinking();
}
