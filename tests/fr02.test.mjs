import assert from 'node:assert/strict';
import {
  calculateSummary,
  filterTransactions,
  filterTransactionsByMonth,
  formatMonthLabel,
  formatSignedRupiah,
  getCategoriesForFilter
} from '../js/utils.js';

const sample = [
  { id: '1', date: '2026-12-03', type: 'income', category: 'Gaji', amount: 3000000, note: 'Gaji bulanan' },
  { id: '2', date: '2026-12-04', type: 'expense', category: 'Makanan', amount: 35000, note: 'Makan siang kantin' },
  { id: '3', date: '2026-12-04', type: 'expense', category: 'Transportasi', amount: 15000, note: 'Ongkos ojek' },
  { id: '4', date: '2026-11-20', type: 'expense', category: 'Makanan', amount: 50000, note: 'Makan malam bareng' }
];

// 1. Month labels & signed Rupiah
assert.equal(formatMonthLabel('2026-12'), 'Desember 2026');
assert.equal(formatMonthLabel(''), 'Semua Periode');
assert.equal(formatSignedRupiah(0), 'Rp 0');
assert.equal(formatSignedRupiah(2950000), 'Rp 2.950.000');
assert.equal(formatSignedRupiah(-50000), '-Rp 50.000');

// 2. Summary calculation (integer math)
const decTrx = filterTransactionsByMonth(sample, '2026-12');
assert.equal(decTrx.length, 3);
assert.deepEqual(calculateSummary(decTrx), {
  income: 3000000,
  expense: 50000,
  balance: 2950000
});

const novTrx = filterTransactionsByMonth(sample, '2026-11');
assert.deepEqual(calculateSummary(novTrx), {
  income: 0,
  expense: 50000,
  balance: -50000
});

assert.deepEqual(calculateSummary([]), {
  income: 0,
  expense: 0,
  balance: 0
});

// 3. Multi-criteria filtering (month, type, category, search)
assert.equal(filterTransactions(sample, { month: '', type: 'all', category: 'all', search: '' }).length, 4);
assert.equal(filterTransactions(sample, { month: '2026-12', type: 'expense', category: 'all', search: '' }).length, 2);
assert.equal(filterTransactions(sample, { month: '2026-12', type: 'expense', category: 'Makanan', search: '' }).length, 1);
assert.equal(filterTransactions(sample, { month: '', type: 'all', category: 'all', search: 'MAKAN' }).length, 2);
assert.equal(filterTransactions(sample, { month: '2026-12', type: 'all', category: 'all', search: 'tidakada' }).length, 0);

// 4. Filter categories deduplication
const allCats = getCategoriesForFilter('all');
assert.equal(allCats.filter((c) => c === 'Lainnya').length, 1);
assert.equal(allCats[allCats.length - 1], 'Lainnya');

console.log('FR-02 self-check passed: all assertions green.');
