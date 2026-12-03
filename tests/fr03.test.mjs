import assert from 'node:assert/strict';
import {
  CHART_OTHER_COLOR,
  CHART_PRIMARY_COLORS,
  calculateExpenseBreakdown,
  calculateSummary,
  filterTransactions,
  formatPercentage
} from '../js/utils.js';

// 1. Empty & income-only produce empty breakdown
assert.deepEqual(calculateExpenseBreakdown([]), { total: 0, items: [] });
assert.deepEqual(
  calculateExpenseBreakdown([
    { id: '1', date: '2026-12-01', type: 'income', category: 'Gaji', amount: 3000000, note: 'Gaji' }
  ]),
  { total: 0, items: [] }
);

// 2. Single expense category = 100%
const single = calculateExpenseBreakdown([
  { id: '1', date: '2026-12-01', type: 'expense', category: 'Makanan', amount: 50000, note: 'Makan' }
]);
assert.equal(single.total, 50000);
assert.equal(single.items.length, 1);
assert.equal(single.items[0].percentage, 100);
assert.equal(single.items[0].color, CHART_PRIMARY_COLORS[0]);
assert.equal(formatPercentage(single.items[0].percentage), '100,0%');

// 3. Multiple categories sorted descending + explicit Lainnya gets Slate color
const multi = calculateExpenseBreakdown([
  { id: '1', date: '2026-12-01', type: 'expense', category: 'Transportasi', amount: 20000, note: 'Ojek' },
  { id: '2', date: '2026-12-02', type: 'expense', category: 'Makanan', amount: 50000, note: 'Makan 1' },
  { id: '3', date: '2026-12-03', type: 'expense', category: 'Makanan', amount: 30000, note: 'Makan 2' },
  { id: '4', date: '2026-12-04', type: 'expense', category: 'Lainnya', amount: 100000, note: 'Darurat' },
  { id: '5', date: '2026-12-04', type: 'income', category: 'Gaji', amount: 500000, note: 'Ignored' }
]);
assert.equal(multi.total, 200000);
assert.equal(multi.items.length, 3);
assert.equal(multi.items[0].category, 'Makanan');
assert.equal(multi.items[0].amount, 80000);
assert.equal(multi.items[0].percentage, 40);
assert.equal(multi.items[0].color, '#0F766E');
assert.equal(multi.items[1].category, 'Transportasi');
assert.equal(multi.items[1].amount, 20000);
assert.equal(multi.items[1].percentage, 10);
assert.equal(multi.items[1].color, '#0284C7');
assert.equal(multi.items[2].category, 'Lainnya');
assert.equal(multi.items[2].amount, 100000);
assert.equal(multi.items[2].percentage, 50);
assert.equal(multi.items[2].color, CHART_OTHER_COLOR);

// 4. More than 6 categories collapse rank 6+ into Lainnya (max 6 segments)
const sevenCategories = [
  { type: 'expense', category: 'Makanan', amount: 60000 },
  { type: 'expense', category: 'Transportasi', amount: 50000 },
  { type: 'expense', category: 'Belanja', amount: 40000 },
  { type: 'expense', category: 'Pendidikan', amount: 30000 },
  { type: 'expense', category: 'Kesehatan', amount: 20000 },
  { type: 'expense', category: 'Hiburan', amount: 15000 },
  { type: 'expense', category: 'Tagihan & Utilitas', amount: 10000 },
  { type: 'expense', category: 'Lainnya', amount: 5000 }
];
const collapsed = calculateExpenseBreakdown(sevenCategories);
assert.equal(collapsed.total, 230000);
assert.equal(collapsed.items.length, 6);
assert.equal(collapsed.items[5].category, 'Lainnya');
assert.equal(collapsed.items[5].amount, 30000);
assert.equal(collapsed.items[5].color, '#64748B');
assert.equal(
  collapsed.items.reduce((sum, item) => sum + item.amount, 0),
  collapsed.total
);

// 5. Performance check for 500 rows (PRD NFR < 100ms)
const bulk = Array.from({ length: 500 }, (_, i) => ({
  id: `trx_${i}`,
  date: '2026-12-04',
  type: i % 4 === 0 ? 'income' : 'expense',
  category: i % 4 === 0 ? 'Gaji' : ['Makanan', 'Transportasi', 'Belanja', 'Pendidikan'][i % 4],
  amount: (i + 1) * 1000,
  note: `Transaksi ke-${i}`
}));
const start = performance.now();
calculateSummary(bulk);
calculateExpenseBreakdown(bulk);
filterTransactions(bulk, { month: '2026-12', type: 'all', category: 'all', search: 'Transaksi' });
const elapsed = performance.now() - start;
assert.ok(elapsed < 100, `Expected < 100ms for 500 rows, got ${elapsed.toFixed(2)}ms`);

console.log(`FR-03 self-check passed (${elapsed.toFixed(2)}ms for 500 rows).`);
