import assert from 'node:assert/strict';
import {
  formatDate,
  formatRupiah,
  parseRupiahInteger,
  validateTransaction
} from '../js/utils.js';
import {
  addTransaction,
  deleteTransaction,
  getTransactionById,
  getTransactions,
  resetTransactions,
  updateTransaction
} from '../js/store.js';

// 1. Integer Rupiah parsing
assert.equal(parseRupiahInteger('35000'), 35000);
assert.equal(parseRupiahInteger('35.000'), 35000);
assert.equal(parseRupiahInteger('1.250.000'), 1250000);
assert.equal(parseRupiahInteger('0'), null);
assert.equal(parseRupiahInteger('-1000'), null);
assert.equal(parseRupiahInteger('35.5'), null);
assert.equal(parseRupiahInteger('35,5'), null);
assert.equal(parseRupiahInteger('abc'), null);
assert.equal(parseRupiahInteger(''), null);
assert.equal(parseRupiahInteger('99999999999999999999'), null);

// 2. Formatting
assert.equal(formatRupiah(35000), 'Rp 35.000');
assert.equal(formatDate('2026-12-03'), '03 Des 2026');

// 3. Validation rules (FR-01)
const invalidEmpty = validateTransaction({
  date: '',
  type: 'expense',
  category: '',
  amount: '',
  note: '   '
});
assert.equal(invalidEmpty.valid, false);
assert.ok(invalidEmpty.errors.date);
assert.ok(invalidEmpty.errors.category);
assert.ok(invalidEmpty.errors.amount);
assert.ok(invalidEmpty.errors.note);

const invalidZero = validateTransaction({
  date: '2026-12-03',
  type: 'expense',
  category: 'Makanan',
  amount: '0',
  note: 'Nol'
});
assert.equal(invalidZero.valid, false);
assert.ok(invalidZero.errors.amount);

const invalidCategoryMismatch = validateTransaction({
  date: '2026-12-03',
  type: 'income',
  category: 'Makanan',
  amount: '50000',
  note: 'Salah kategori'
});
assert.equal(invalidCategoryMismatch.valid, false);
assert.ok(invalidCategoryMismatch.errors.category);

const validInput = validateTransaction({
  date: '2026-12-03',
  type: 'expense',
  category: 'Makanan',
  amount: '35.000',
  note: '  Makan siang kantin  '
});
assert.equal(validInput.valid, true);
assert.deepEqual(validInput.data, {
  date: '2026-12-03',
  type: 'expense',
  category: 'Makanan',
  amount: 35000,
  note: 'Makan siang kantin'
});

// 4. Store CRUD & date descending order
resetTransactions();
const first = addTransaction({
  date: '2026-12-01',
  type: 'income',
  category: 'Gaji',
  amount: 3000000,
  note: 'Gaji bulanan'
});
const second = addTransaction(validInput.data);

assert.equal(getTransactions().length, 2);
assert.equal(getTransactions()[0].id, second.id);
assert.equal(getTransactionById(first.id).amount, 3000000);

const updated = updateTransaction(second.id, {
  date: '2026-12-03',
  type: 'expense',
  category: 'Makanan',
  amount: 42000,
  note: 'Makan siang dan es teh'
});
assert.equal(updated.amount, 42000);
assert.equal(getTransactionById(second.id).note, 'Makan siang dan es teh');

const deleted = deleteTransaction(first.id);
assert.equal(deleted.id, first.id);
assert.equal(getTransactions().length, 1);
assert.equal(deleteTransaction('trx_missing'), null);

console.log('FR-01 self-check passed: all assertions green.');
