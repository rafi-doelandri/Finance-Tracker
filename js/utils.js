export const CATEGORIES = {
  expense: [
    'Makanan',
    'Transportasi',
    'Tagihan & Utilitas',
    'Belanja',
    'Pendidikan',
    'Kesehatan',
    'Hiburan',
    'Lainnya'
  ],
  income: [
    'Gaji',
    'Uang Saku',
    'Freelance',
    'Beasiswa',
    'Investasi',
    'Lainnya'
  ]
};

const MONTHS_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];

const MONTHS_FULL_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

let idSequence = 0;

export function createTransactionId() {
  idSequence += 1;
  return `trx_${Date.now()}_${idSequence}`;
}

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentMonthString() {
  return getTodayDateString().slice(0, 7);
}

export function formatMonthLabel(monthString) {
  if (typeof monthString !== 'string' || !/^\d{4}-\d{2}$/.test(monthString)) {
    return 'Semua Periode';
  }
  const [year, month] = monthString.split('-').map(Number);
  if (month < 1 || month > 12) return 'Semua Periode';
  return `${MONTHS_FULL_ID[month - 1]} ${year}`;
}

export function getCategoriesForFilter(type) {
  if (type === 'expense') return [...CATEGORIES.expense];
  if (type === 'income') return [...CATEGORIES.income];
  const merged = [...CATEGORIES.expense, ...CATEGORIES.income];
  const unique = [...new Set(merged)].filter((name) => name !== 'Lainnya');
  unique.push('Lainnya');
  return unique;
}

export function isValidIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function formatDate(isoDate) {
  if (!isValidIsoDate(isoDate)) return isoDate || '';
  const [year, month, day] = isoDate.split('-').map(Number);
  return `${String(day).padStart(2, '0')} ${MONTHS_ID[month - 1]} ${year}`;
}

export function formatPrintTimestamp(date = new Date()) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = MONTHS_ID[date.getMonth()];
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

/**
 * Parses Rupiah integer input. Accepts plain digits ("35000") or
 * Indonesian dot-grouped integers ("35.000"). Rejects decimals,
 * negative signs, non-digits, zero, or unsafe integers.
 */
export function parseRupiahInteger(raw) {
  const text = String(raw ?? '').trim();
  if (!text) return null;

  const isPlainDigits = /^\d+$/.test(text);
  const isDotGrouped = /^\d{1,3}(\.\d{3})+$/.test(text);
  if (!isPlainDigits && !isDotGrouped) return null;

  const numeric = Number(text.replace(/\./g, ''));
  if (!Number.isSafeInteger(numeric) || numeric <= 0) return null;
  return numeric;
}

export function formatRupiah(amount) {
  const safe = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  return `Rp ${Math.abs(safe).toLocaleString('id-ID')}`;
}

export function formatSignedRupiah(amount) {
  const safe = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  return safe < 0 ? `-${formatRupiah(safe)}` : formatRupiah(safe);
}

export function filterTransactionsByMonth(transactions, month) {
  if (!month) return [...transactions];
  const prefix = `${month}-`;
  return transactions.filter((trx) => typeof trx.date === 'string' && trx.date.startsWith(prefix));
}

export function filterTransactions(transactions, filters = {}) {
  const { month = '', type = 'all', category = 'all', search = '' } = filters;
  const query = String(search).trim().toLowerCase();

  return filterTransactionsByMonth(transactions, month).filter((trx) => {
    if (type !== 'all' && trx.type !== type) return false;
    if (category !== 'all' && trx.category !== category) return false;
    if (query && !trx.note.toLowerCase().includes(query)) return false;
    return true;
  });
}

export function calculateSummary(transactions) {
  let income = 0;
  let expense = 0;

  for (const trx of transactions) {
    const amount = Number.isSafeInteger(trx.amount) ? trx.amount : 0;
    if (trx.type === 'income') {
      income += amount;
    } else if (trx.type === 'expense') {
      expense += amount;
    }
  }

  return {
    income,
    expense,
    balance: income - expense
  };
}

export function calculateBudgetProgress(expense, limit) {
  const safeExpense = Number.isSafeInteger(expense) && expense > 0 ? expense : 0;
  if (!Number.isSafeInteger(limit) || limit <= 0) {
    return {
      isSet: false,
      limit: null,
      expense: safeExpense,
      percentage: 0,
      barWidth: 0,
      remaining: 0,
      status: 'unset'
    };
  }

  const percentage = (safeExpense / limit) * 100;
  let status = 'normal';
  if (safeExpense > limit) {
    status = 'over';
  } else if (safeExpense * 100 >= limit * 80) {
    status = 'warning';
  }

  return {
    isSet: true,
    limit,
    expense: safeExpense,
    percentage,
    barWidth: Math.min(100, percentage),
    remaining: limit - safeExpense,
    status
  };
}

export const CHART_PRIMARY_COLORS = [
  '#0F766E',
  '#0284C7',
  '#D97706',
  '#7C3AED',
  '#DB2777'
];

export const CHART_OTHER_COLOR = '#64748B';

export function formatPercentage(value) {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toLocaleString('id-ID', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  })}%`;
}

export function calculateExpenseBreakdown(transactions) {
  const totalsByCategory = new Map();
  let total = 0;

  for (const trx of transactions) {
    if (trx.type !== 'expense') continue;
    if (!Number.isSafeInteger(trx.amount) || trx.amount <= 0) continue;
    total += trx.amount;
    totalsByCategory.set(trx.category, (totalsByCategory.get(trx.category) || 0) + trx.amount);
  }

  if (total === 0) {
    return { total: 0, items: [] };
  }

  let otherAmount = totalsByCategory.get('Lainnya') || 0;
  totalsByCategory.delete('Lainnya');

  const sortedNamed = [...totalsByCategory.entries()].sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0].localeCompare(b[0], 'id');
  });

  const topFive = sortedNamed.slice(0, 5);
  for (const [, amount] of sortedNamed.slice(5)) {
    otherAmount += amount;
  }

  const items = topFive.map(([category, amount], index) => ({
    category,
    amount,
    percentage: (amount / total) * 100,
    color: CHART_PRIMARY_COLORS[index]
  }));

  if (otherAmount > 0) {
    items.push({
      category: 'Lainnya',
      amount: otherAmount,
      percentage: (otherAmount / total) * 100,
      color: CHART_OTHER_COLOR
    });
  }

  return { total, items };
}

export function validateTransaction(input) {
  const errors = {};
  const type = input?.type === 'income' || input?.type === 'expense' ? input.type : '';
  const date = String(input?.date ?? '').trim();
  const category = String(input?.category ?? '').trim();
  const note = String(input?.note ?? '').trim();
  const amount = parseRupiahInteger(input?.amount);

  if (!type) {
    errors.type = 'Pilih jenis transaksi yang valid.';
  }

  if (!date) {
    errors.date = 'Tanggal wajib diisi.';
  } else if (!isValidIsoDate(date)) {
    errors.date = 'Format tanggal tidak valid.';
  }

  if (!category) {
    errors.category = 'Kategori wajib dipilih.';
  } else if (type && !CATEGORIES[type].includes(category)) {
    errors.category = 'Kategori tidak sesuai dengan jenis transaksi.';
  }

  if (String(input?.amount ?? '').trim() === '') {
    errors.amount = 'Nominal wajib diisi.';
  } else if (amount === null) {
    errors.amount = 'Nominal harus bilangan bulat lebih dari 0 (tanpa koma atau simbol).';
  }

  if (!note) {
    errors.note = 'Keterangan wajib diisi.';
  } else if (note.length > 120) {
    errors.note = 'Keterangan maksimal 120 karakter.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, data: null };
  }

  return {
    valid: true,
    errors: {},
    data: {
      date,
      type,
      category,
      amount,
      note
    }
  };
}

/**
 * Validates raw JSON text against the PRD transaction array schema.
 * Strips unknown properties and rejects duplicate IDs or malformed rows.
 */
export function parseTransactionsJson(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, error: 'Berkas bukan format JSON yang valid.', data: null };
  }

  if (!Array.isArray(parsed)) {
    return {
      valid: false,
      error: 'Struktur berkas tidak valid. Data harus berupa array transaksi.',
      data: null
    };
  }

  const seenIds = new Set();
  const sanitized = [];

  for (let i = 0; i < parsed.length; i += 1) {
    const item = parsed[i];
    const rowNum = i + 1;

    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return { valid: false, error: `Baris ke-${rowNum}: format transaksi harus berupa objek.`, data: null };
    }

    const id = typeof item.id === 'string' ? item.id.trim() : '';
    if (!id) {
      return { valid: false, error: `Baris ke-${rowNum}: properti id wajib berupa teks tidak kosong.`, data: null };
    }
    if (seenIds.has(id)) {
      return { valid: false, error: `Baris ke-${rowNum}: ditemukan id duplikat (${id}).`, data: null };
    }
    seenIds.add(id);

    const date = typeof item.date === 'string' ? item.date.trim() : '';
    if (!isValidIsoDate(date)) {
      return { valid: false, error: `Baris ke-${rowNum}: tanggal tidak valid (harus YYYY-MM-DD).`, data: null };
    }

    const type = item.type === 'income' || item.type === 'expense' ? item.type : '';
    if (!type) {
      return { valid: false, error: `Baris ke-${rowNum}: jenis harus "income" atau "expense".`, data: null };
    }

    const category = typeof item.category === 'string' ? item.category.trim() : '';
    if (!category || !CATEGORIES[type].includes(category)) {
      return { valid: false, error: `Baris ke-${rowNum}: kategori tidak valid untuk jenis ${type}.`, data: null };
    }

    if (typeof item.amount !== 'number' || !Number.isSafeInteger(item.amount) || item.amount <= 0) {
      return { valid: false, error: `Baris ke-${rowNum}: nominal harus bilangan bulat lebih dari 0.`, data: null };
    }

    const note = typeof item.note === 'string' ? item.note.trim() : '';
    if (!note || note.length > 120) {
      return { valid: false, error: `Baris ke-${rowNum}: keterangan wajib diisi (maksimal 120 karakter).`, data: null };
    }

    sanitized.push({
      id,
      date,
      type,
      category,
      amount: item.amount,
      note
    });
  }

  return { valid: true, error: null, data: sanitized };
}
