import assert from 'node:assert/strict';
import { parseTransactionsJson } from '../js/utils.js';
import {
  STORAGE_KEY,
  addTransaction,
  deleteTransaction,
  exportTransactionsJson,
  getTransactions,
  loadTransactions,
  replaceTransactions,
  resetTransactions,
  setStorageAdapter,
  updateTransaction
} from '../js/store.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    _raw: map
  };
}

// 1. JSON validator trust-boundary checks
assert.equal(parseTransactionsJson('{invalid').valid, false);
assert.equal(parseTransactionsJson('{"id":"1"}').valid, false);
assert.equal(
  parseTransactionsJson(JSON.stringify([
    { id: 'a', date: '2026-12-03', type: 'expense', category: 'Makanan', amount: 35000.5, note: 'Desimal' }
  ])).valid,
  false
);
assert.equal(
  parseTransactionsJson(JSON.stringify([
    { id: 'a', date: '2026-12-03', type: 'expense', category: 'Makanan', amount: 0, note: 'Nol' }
  ])).valid,
  false
);
assert.equal(
  parseTransactionsJson(JSON.stringify([
    { id: 'a', date: '2026-12-03', type: 'expense', category: 'Gaji', amount: 10000, note: 'Salah kategori' }
  ])).valid,
  false
);
assert.equal(
  parseTransactionsJson(JSON.stringify([
    { id: 'dup', date: '2026-12-03', type: 'expense', category: 'Makanan', amount: 10000, note: 'Satu' },
    { id: 'dup', date: '2026-12-04', type: 'expense', category: 'Makanan', amount: 20000, note: 'Dua' }
  ])).valid,
  false
);

const validWithExtra = parseTransactionsJson(JSON.stringify([
  {
    id: 'trx_1733230001',
    date: '2026-12-03',
    type: 'expense',
    category: 'Makanan',
    amount: 35000,
    note: 'Makan siang kantin',
    unexpectedField: 'strip-me'
  }
]));
assert.equal(validWithExtra.valid, true);
assert.deepEqual(validWithExtra.data, [
  {
    id: 'trx_1733230001',
    date: '2026-12-03',
    type: 'expense',
    category: 'Makanan',
    amount: 35000,
    note: 'Makan siang kantin'
  }
]);

// 2. localStorage persistence under PRD key finance_tracker_transactions
const storage = createMemoryStorage();
setStorageAdapter(storage);
resetTransactions();

assert.equal(STORAGE_KEY, 'finance_tracker_transactions');
const a = addTransaction({
  date: '2026-12-03',
  type: 'expense',
  category: 'Makanan',
  amount: 35000,
  note: 'Makan siang kantin'
});
const b = addTransaction({
  date: '2026-12-04',
  type: 'income',
  category: 'Gaji',
  amount: 3000000,
  note: 'Gaji bulanan'
});

assert.ok(storage.getItem(STORAGE_KEY));

// Simulate full page refresh (reload from storage)
const loaded = loadTransactions();
assert.equal(loaded.ok, true);
assert.equal(getTransactions().length, 2);

updateTransaction(a.id, {
  date: '2026-12-03',
  type: 'expense',
  category: 'Makanan',
  amount: 40000,
  note: 'Makan siang + minum'
});
deleteTransaction(b.id);

loadTransactions();
assert.equal(getTransactions().length, 1);
assert.equal(getTransactions()[0].amount, 40000);

// 3. Export -> Import round-trip
const exported = exportTransactionsJson();
const parsedExport = parseTransactionsJson(exported);
assert.equal(parsedExport.valid, true);
resetTransactions();
assert.equal(getTransactions().length, 0);

const restored = replaceTransactions(parsedExport.data);
assert.equal(restored.ok, true);
loadTransactions();
assert.equal(getTransactions().length, 1);
assert.equal(getTransactions()[0].note, 'Makan siang + minum');

// 4. Corrupted storage recovery & quota error handling
storage.setItem(STORAGE_KEY, '{corrupt json');
const badLoad = loadTransactions();
assert.equal(badLoad.ok, false);
assert.equal(getTransactions().length, 0);

setStorageAdapter({
  getItem: () => null,
  setItem: () => {
    throw new Error('QuotaExceededError');
  }
});
const quotaResult = addTransaction({
  date: '2026-12-04',
  type: 'expense',
  category: 'Makanan',
  amount: 10000,
  note: 'Tes kuota'
});
assert.ok(quotaResult._storageError);

setStorageAdapter(null);
console.log('FR-04 self-check passed: all assertions green.');
