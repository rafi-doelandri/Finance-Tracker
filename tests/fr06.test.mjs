import assert from 'node:assert/strict';
import { calculateBudgetProgress } from '../js/utils.js';
import {
  BUDGET_STORAGE_KEY,
  getMonthlyBudget,
  loadMonthlyBudget,
  setMonthlyBudget,
  setStorageAdapter
} from '../js/store.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key)
  };
}

// 1. Unset budget
const unset = calculateBudgetProgress(250000, null);
assert.equal(unset.isSet, false);
assert.equal(unset.status, 'unset');

// 2. Normal (< 80%), exact boundary 79.99%
const normal = calculateBudgetProgress(799999, 1000000);
assert.equal(normal.isSet, true);
assert.equal(normal.status, 'normal');
assert.equal(normal.remaining, 200001);

// 3. Warning (exact 80% through exact 100%)
const exact80 = calculateBudgetProgress(800000, 1000000);
assert.equal(exact80.status, 'warning');
assert.equal(exact80.percentage, 80);
assert.equal(exact80.barWidth, 80);
assert.equal(exact80.remaining, 200000);

const exact100 = calculateBudgetProgress(1000000, 1000000);
assert.equal(exact100.status, 'warning');
assert.equal(exact100.percentage, 100);
assert.equal(exact100.barWidth, 100);
assert.equal(exact100.remaining, 0);

// 4. Over (> 100%): barWidth capped at 100, remaining negative
const over = calculateBudgetProgress(1250000, 1000000);
assert.equal(over.status, 'over');
assert.equal(over.percentage, 125);
assert.equal(over.barWidth, 100);
assert.equal(over.remaining, -250000);

// 5. Persistence under BUDGET_STORAGE_KEY
const storage = createMemoryStorage();
setStorageAdapter(storage);

assert.equal(BUDGET_STORAGE_KEY, 'finance_tracker_monthly_budget');
assert.equal(setMonthlyBudget(1500000).ok, true);
assert.equal(storage.getItem(BUDGET_STORAGE_KEY), '1500000');

loadMonthlyBudget();
assert.equal(getMonthlyBudget(), 1500000);

// Clear budget removes key
assert.equal(setMonthlyBudget(null).ok, true);
assert.equal(storage.getItem(BUDGET_STORAGE_KEY), null);
loadMonthlyBudget();
assert.equal(getMonthlyBudget(), null);

// Corrupted budget value safely falls back to null
storage.setItem(BUDGET_STORAGE_KEY, '-999');
const bad = loadMonthlyBudget();
assert.equal(bad.ok, false);
assert.equal(getMonthlyBudget(), null);

setStorageAdapter(null);
console.log('FR-06 self-check passed: all assertions green.');
