import { createTransactionId, parseTransactionsJson } from './utils.js';

export const STORAGE_KEY = 'finance_tracker_transactions';
export const BUDGET_STORAGE_KEY = 'finance_tracker_monthly_budget';

let transactions = [];
let monthlyBudget = null;
let storageAdapter = null;

function resolveStorage() {
  if (storageAdapter !== null) return storageAdapter;
  if (typeof globalThis.window === 'undefined') return null;
  try {
    const ls = globalThis.window.localStorage;
    return ls && typeof ls.getItem === 'function' ? ls : null;
  } catch {
    return null;
  }
}

export function setStorageAdapter(adapter) {
  storageAdapter = adapter;
}

function compareByDateDesc(a, b) {
  if (a.date !== b.date) {
    return a.date < b.date ? 1 : -1;
  }
  return a.id < b.id ? 1 : -1;
}

function persist() {
  const storage = resolveStorage();
  if (!storage) return { ok: true, error: null };

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Gagal menyimpan ke localStorage. Periksa ruang penyimpanan browser Anda.'
    };
  }
}

export function loadTransactions() {
  const storage = resolveStorage();
  if (!storage) {
    transactions = [];
    return { ok: true, error: null };
  }

  let raw;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    transactions = [];
    return { ok: false, error: 'Tidak dapat mengakses localStorage browser.' };
  }

  if (raw === null || raw === '') {
    transactions = [];
    return { ok: true, error: null };
  }

  const parsed = parseTransactionsJson(raw);
  if (!parsed.valid) {
    transactions = [];
    return {
      ok: false,
      error: `Data tersimpan tidak valid (${parsed.error}). Gunakan Impor JSON untuk memulihkan cadangan.`
    };
  }

  transactions = parsed.data;
  return { ok: true, error: null };
}

export function getTransactions() {
  return [...transactions].sort(compareByDateDesc);
}

export function getTransactionById(id) {
  const item = transactions.find((trx) => trx.id === id);
  return item ? { ...item } : null;
}

export function addTransaction(data) {
  const created = {
    id: createTransactionId(),
    date: data.date,
    type: data.type,
    category: data.category,
    amount: data.amount,
    note: data.note
  };
  transactions = [created, ...transactions];
  const saved = persist();
  return Object.assign({ ...created }, { _storageError: saved.error });
}

export function updateTransaction(id, data) {
  const index = transactions.findIndex((trx) => trx.id === id);
  if (index === -1) return null;

  const updated = {
    ...transactions[index],
    date: data.date,
    type: data.type,
    category: data.category,
    amount: data.amount,
    note: data.note
  };
  transactions = transactions.map((trx, idx) => (idx === index ? updated : trx));
  const saved = persist();
  return Object.assign({ ...updated }, { _storageError: saved.error });
}

export function deleteTransaction(id) {
  const existing = transactions.find((trx) => trx.id === id);
  if (!existing) return null;
  transactions = transactions.filter((trx) => trx.id !== id);
  const saved = persist();
  return Object.assign({ ...existing }, { _storageError: saved.error });
}

export function replaceTransactions(nextList) {
  transactions = nextList.map((item) => ({
    id: item.id,
    date: item.date,
    type: item.type,
    category: item.category,
    amount: item.amount,
    note: item.note
  }));
  return persist();
}

export function exportTransactionsJson() {
  return JSON.stringify(getTransactions(), null, 2);
}

export function resetTransactions() {
  transactions = [];
  persist();
}

export function loadMonthlyBudget() {
  const storage = resolveStorage();
  if (!storage) {
    monthlyBudget = null;
    return { ok: true, value: null };
  }

  let raw;
  try {
    raw = storage.getItem(BUDGET_STORAGE_KEY);
  } catch {
    monthlyBudget = null;
    return { ok: false, value: null };
  }

  if (raw === null || raw === '') {
    monthlyBudget = null;
    return { ok: true, value: null };
  }

  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    monthlyBudget = null;
    return { ok: false, value: null };
  }

  monthlyBudget = parsed;
  return { ok: true, value: monthlyBudget };
}

export function getMonthlyBudget() {
  return monthlyBudget;
}

export function setMonthlyBudget(limit) {
  const next = Number.isSafeInteger(limit) && limit > 0 ? limit : null;
  monthlyBudget = next;

  const storage = resolveStorage();
  if (!storage) return { ok: true, error: null, value: monthlyBudget };

  try {
    if (next === null) {
      storage.removeItem(BUDGET_STORAGE_KEY);
    } else {
      storage.setItem(BUDGET_STORAGE_KEY, String(next));
    }
    return { ok: true, error: null, value: monthlyBudget };
  } catch {
    return {
      ok: false,
      error: 'Gagal menyimpan batas anggaran ke localStorage.',
      value: monthlyBudget
    };
  }
}
