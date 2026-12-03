import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { formatPrintTimestamp } from '../js/utils.js';

// 1. Print timestamp formatting
const fixed = new Date(2026, 11, 4, 9, 5);
assert.equal(formatPrintTimestamp(fixed), '04 Des 2026, 09:05');

// 2. Verify required print structure in index.html & css/styles.css
const html = fs.readFileSync(path.resolve('index.html'), 'utf8');
const css = fs.readFileSync(path.resolve('css/styles.css'), 'utf8');

assert.ok(html.includes('id="print-pdf-btn"'), 'Missing print PDF button');
assert.ok(html.includes('class="print-only print-header"'), 'Missing print-only report header');
assert.ok(html.includes('Laporan Keuangan Bulanan'), 'Missing report title');
assert.ok(html.includes('class="card form-panel no-print"'), 'Form must be hidden on print');
assert.ok(html.includes('class="filter-bar no-print"'), 'Filter bar must be hidden on print');
assert.ok(html.includes('class="col-center no-print">Aksi'), 'Action header must be hidden on print');

assert.ok(css.includes('@page'), 'Missing @page rule');
assert.ok(css.includes('size: A4 portrait'), 'Missing A4 portrait page size');
assert.ok(css.includes('margin: 15mm'), 'Missing 15mm print margin');
assert.ok(css.includes('print-color-adjust: exact'), 'Missing exact color print adjust');
assert.ok(css.includes('display: table-header-group'), 'Missing repeating table header on print');
assert.ok(css.includes('break-inside: avoid'), 'Missing break-inside: avoid on print');
assert.ok(!css.includes('@media (max-width: 767px)'), 'Mobile breakpoint must be scoped to @media screen');

console.log('FR-05 self-check passed: all assertions green.');
