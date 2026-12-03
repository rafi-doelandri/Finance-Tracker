import {
  CATEGORIES,
  formatDate,
  formatMonthLabel,
  formatPercentage,
  formatPrintTimestamp,
  formatRupiah,
  formatSignedRupiah,
  getCategoriesForFilter,
  getTodayDateString
} from './utils.js';

const elements = {
  printPeriod: document.getElementById('print-period'),
  printDate: document.getElementById('print-date'),
  periodMonthInput: document.getElementById('period-month'),
  periodToggleBtn: document.getElementById('period-toggle-btn'),
  exportJsonBtn: document.getElementById('export-json-btn'),
  importJsonBtn: document.getElementById('import-json-btn'),
  printPdfBtn: document.getElementById('print-pdf-btn'),
  importJsonInput: document.getElementById('import-json-input'),
  activePeriodLabel: document.getElementById('active-period-label'),
  kpiBalance: document.getElementById('kpi-balance'),
  kpiIncome: document.getElementById('kpi-income'),
  kpiExpense: document.getElementById('kpi-expense'),
  budgetCard: document.getElementById('budget-card'),
  budgetHeading: document.getElementById('budget-heading'),
  budgetStatusPill: document.getElementById('budget-status-pill'),
  budgetSummaryText: document.getElementById('budget-summary-text'),
  budgetEditToggleBtn: document.getElementById('budget-edit-toggle-btn'),
  budgetMeterWrap: document.getElementById('budget-meter-wrap'),
  budgetProgressTrack: document.getElementById('budget-progress-track'),
  budgetProgressFill: document.getElementById('budget-progress-fill'),
  budgetPercentLabel: document.getElementById('budget-percent-label'),
  budgetRemainingLabel: document.getElementById('budget-remaining-label'),
  budgetForm: document.getElementById('budget-form'),
  budgetLimitInput: document.getElementById('budget-limit-input'),
  budgetClearBtn: document.getElementById('budget-clear-btn'),
  budgetCancelBtn: document.getElementById('budget-cancel-btn'),
  budgetError: document.getElementById('error-budget'),
  form: document.getElementById('transaction-form'),
  typeExpense: document.getElementById('type-expense'),
  typeIncome: document.getElementById('type-income'),
  dateInput: document.getElementById('trx-date'),
  categorySelect: document.getElementById('trx-category'),
  amountInput: document.getElementById('trx-amount'),
  noteInput: document.getElementById('trx-note'),
  submitBtn: document.getElementById('submit-btn'),
  cancelEditBtn: document.getElementById('cancel-edit-btn'),
  editBanner: document.getElementById('edit-banner'),
  editBannerText: document.getElementById('edit-banner-text'),
  countLabel: document.getElementById('transaction-count'),
  filterType: document.getElementById('filter-type'),
  filterCategory: document.getElementById('filter-category'),
  filterSearch: document.getElementById('filter-search'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  ledgerLoading: document.getElementById('ledger-loading'),
  ledgerError: document.getElementById('ledger-error'),
  ledgerErrorMessage: document.getElementById('ledger-error-message'),
  ledgerEmpty: document.getElementById('ledger-empty'),
  ledgerEmptyTitle: document.getElementById('ledger-empty-title'),
  ledgerEmptyDesc: document.getElementById('ledger-empty-desc'),
  ledgerEmptyActions: document.getElementById('ledger-empty-actions'),
  emptyResetBtn: document.getElementById('empty-reset-btn'),
  ledgerTableWrap: document.getElementById('ledger-table-wrap'),
  ledgerTbody: document.getElementById('ledger-tbody'),
  deleteModal: document.getElementById('delete-modal'),
  deleteModalTitle: document.getElementById('delete-modal-title'),
  deleteModalDesc: document.getElementById('delete-modal-desc'),
  cancelDeleteBtn: document.getElementById('cancel-delete-btn'),
  confirmDeleteBtn: document.getElementById('confirm-delete-btn'),
  toastRegion: document.getElementById('toast-region')
};

const fieldMap = {
  date: {
    input: elements.dateInput,
    wrapper: elements.dateInput,
    error: document.getElementById('error-date')
  },
  category: {
    input: elements.categorySelect,
    wrapper: elements.categorySelect,
    error: document.getElementById('error-category')
  },
  amount: {
    input: elements.amountInput,
    wrapper: elements.amountInput.closest('.currency-field'),
    error: document.getElementById('error-amount')
  },
  note: {
    input: elements.noteInput,
    wrapper: elements.noteInput,
    error: document.getElementById('error-note')
  }
};

let lastFocusedBeforeModal = null;

export function getElements() {
  return elements;
}

export function getSelectedType() {
  return elements.typeIncome.checked ? 'income' : 'expense';
}

export function renderCategoryOptions(type, selectedValue = '') {
  const list = CATEGORIES[type] || CATEGORIES.expense;
  elements.categorySelect.textContent = '';

  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Pilih kategori';
  elements.categorySelect.appendChild(placeholder);

  for (const name of list) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    elements.categorySelect.appendChild(option);
  }

  elements.categorySelect.value = list.includes(selectedValue) ? selectedValue : list[0];
}

export function getFormValues() {
  return {
    type: getSelectedType(),
    date: elements.dateInput.value,
    category: elements.categorySelect.value,
    amount: elements.amountInput.value,
    note: elements.noteInput.value
  };
}

export function clearFieldErrors() {
  for (const field of Object.values(fieldMap)) {
    field.wrapper.classList.remove('is-invalid');
    field.input.removeAttribute('aria-invalid');
    field.error.textContent = '';
    field.error.hidden = true;
  }
}

export function clearSingleFieldError(name) {
  const field = fieldMap[name];
  if (!field) return;
  field.wrapper.classList.remove('is-invalid');
  field.input.removeAttribute('aria-invalid');
  field.error.textContent = '';
  field.error.hidden = true;
}

export function showFieldErrors(errors) {
  clearFieldErrors();
  let firstInvalidInput = null;

  for (const [key, message] of Object.entries(errors)) {
    const field = fieldMap[key];
    if (!field) continue;
    field.wrapper.classList.add('is-invalid');
    field.input.setAttribute('aria-invalid', 'true');
    field.error.textContent = message;
    field.error.hidden = false;
    if (!firstInvalidInput) {
      firstInvalidInput = field.input;
    }
  }

  if (firstInvalidInput) {
    firstInvalidInput.focus();
  }
}

export function resetFormToCreateMode() {
  elements.typeExpense.checked = true;
  elements.dateInput.value = getTodayDateString();
  renderCategoryOptions('expense');
  elements.amountInput.value = '';
  elements.noteInput.value = '';
  elements.editBanner.hidden = true;
  elements.submitBtn.textContent = 'Simpan Transaksi';
  elements.cancelEditBtn.hidden = true;
  clearFieldErrors();
}

export function populateFormForEdit(transaction) {
  clearFieldErrors();
  if (transaction.type === 'income') {
    elements.typeIncome.checked = true;
  } else {
    elements.typeExpense.checked = true;
  }
  renderCategoryOptions(transaction.type, transaction.category);
  elements.dateInput.value = transaction.date;
  elements.amountInput.value = String(transaction.amount);
  elements.noteInput.value = transaction.note;

  elements.editBannerText.textContent = `Sedang mengubah transaksi "${transaction.note}" (${formatDate(transaction.date)}).`;
  elements.editBanner.hidden = false;
  elements.submitBtn.textContent = 'Simpan Perubahan';
  elements.cancelEditBtn.hidden = false;
  elements.amountInput.focus();
}

export function setLedgerState(state, errorMessage = '') {
  elements.ledgerLoading.hidden = state !== 'loading';
  elements.ledgerError.hidden = state !== 'error';
  elements.ledgerEmpty.hidden = state !== 'empty';
  elements.ledgerTableWrap.hidden = state !== 'ready';

  if (state === 'error' && errorMessage) {
    elements.ledgerErrorMessage.textContent = errorMessage;
  }
}

export function renderPeriodControls(selectedMonth) {
  elements.periodMonthInput.value = selectedMonth;
  elements.activePeriodLabel.textContent = formatMonthLabel(selectedMonth);
  elements.periodToggleBtn.textContent = selectedMonth ? 'Semua Periode' : 'Bulan Ini';
}

export function renderPrintHeader(selectedMonth, now = new Date()) {
  elements.printPeriod.textContent = `Periode: ${formatMonthLabel(selectedMonth)}`;
  elements.printDate.textContent = `Dicetak: ${formatPrintTimestamp(now)}`;
}

export function renderSummaryCards(summary) {
  elements.kpiBalance.textContent = formatSignedRupiah(summary.balance);
  elements.kpiIncome.textContent = formatRupiah(summary.income);
  elements.kpiExpense.textContent = formatRupiah(summary.expense);
}

const BUDGET_STATUS_LABELS = {
  normal: { text: 'Dalam Batas', className: 'pill pill--normal' },
  warning: { text: 'Mendekati Batas', className: 'pill pill--warning' },
  over: { text: 'Melebihi Batas', className: 'pill pill--over' }
};

export function renderBudgetCard(progress, monthLabel) {
  elements.budgetHeading.textContent = `Batas Anggaran (${monthLabel})`;

  if (!progress.isSet) {
    elements.budgetCard.classList.add('is-unset');
    elements.budgetStatusPill.hidden = true;
    elements.budgetMeterWrap.hidden = true;
    elements.budgetEditToggleBtn.textContent = 'Atur Batas';
    elements.budgetSummaryText.textContent = 'Belum ditetapkan. Tetapkan batas pengeluaran bulanan untuk memantau pemakaian anggaran.';
    return;
  }

  elements.budgetCard.classList.remove('is-unset');
  elements.budgetMeterWrap.hidden = false;
  elements.budgetEditToggleBtn.textContent = 'Ubah Batas';

  const statusMeta = BUDGET_STATUS_LABELS[progress.status] || BUDGET_STATUS_LABELS.normal;
  elements.budgetStatusPill.textContent = statusMeta.text;
  elements.budgetStatusPill.className = statusMeta.className;
  elements.budgetStatusPill.hidden = false;

  elements.budgetSummaryText.textContent = `Pengeluaran ${formatRupiah(progress.expense)} dari batas ${formatRupiah(progress.limit)}`;
  elements.budgetProgressFill.style.width = `${progress.barWidth}%`;
  elements.budgetProgressFill.className = `budget-track__fill budget-track__fill--${progress.status}`;

  const roundedNow = Math.round(progress.percentage);
  elements.budgetProgressTrack.setAttribute('aria-valuenow', String(roundedNow));
  elements.budgetProgressTrack.setAttribute(
    'aria-valuetext',
    `${formatPercentage(progress.percentage)} (${statusMeta.text})`
  );

  elements.budgetPercentLabel.textContent = `${formatPercentage(progress.percentage)} terpakai`;
  if (progress.remaining < 0) {
    elements.budgetRemainingLabel.textContent = `Melebihi ${formatRupiah(Math.abs(progress.remaining))}`;
    elements.budgetRemainingLabel.className = 'budget-meter__remaining budget-meter__remaining--over';
  } else {
    elements.budgetRemainingLabel.textContent = `Sisa ${formatRupiah(progress.remaining)}`;
    elements.budgetRemainingLabel.className = 'budget-meter__remaining';
  }
}

export function clearBudgetError() {
  const wrapper = elements.budgetLimitInput.closest('.currency-field');
  wrapper.classList.remove('is-invalid');
  elements.budgetLimitInput.removeAttribute('aria-invalid');
  elements.budgetError.textContent = '';
  elements.budgetError.hidden = true;
}

export function showBudgetError(message) {
  const wrapper = elements.budgetLimitInput.closest('.currency-field');
  wrapper.classList.add('is-invalid');
  elements.budgetLimitInput.setAttribute('aria-invalid', 'true');
  elements.budgetError.textContent = message;
  elements.budgetError.hidden = false;
  elements.budgetLimitInput.focus();
}

export function openBudgetEditor(currentLimit) {
  clearBudgetError();
  elements.budgetLimitInput.value = currentLimit ? String(currentLimit) : '';
  elements.budgetClearBtn.hidden = !currentLimit;
  elements.budgetForm.hidden = false;
  elements.budgetLimitInput.focus();
}

export function closeBudgetEditor() {
  clearBudgetError();
  elements.budgetForm.hidden = true;
}

export function renderFilterCategoryOptions(type, selectedValue = 'all') {
  const list = getCategoriesForFilter(type);
  elements.filterCategory.textContent = '';

  const allOption = document.createElement('option');
  allOption.value = 'all';
  allOption.textContent = 'Semua Kategori';
  elements.filterCategory.appendChild(allOption);

  for (const name of list) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    elements.filterCategory.appendChild(option);
  }

  const nextValue = list.includes(selectedValue) ? selectedValue : 'all';
  elements.filterCategory.value = nextValue;
  return nextValue;
}

export function syncFilterInputs(filters) {
  elements.filterType.value = filters.type;
  renderFilterCategoryOptions(filters.type, filters.category);
  elements.filterSearch.value = filters.search;
}

export function updateResetFilterButton(hasActiveTableFilters) {
  elements.resetFiltersBtn.disabled = !hasActiveTableFilters;
}

export function renderTransactionTable(transactions, totalCount, editingId = null) {
  elements.countLabel.textContent = transactions.length === totalCount
    ? `${totalCount} transaksi`
    : `Menampilkan ${transactions.length} dari ${totalCount} transaksi`;
  elements.ledgerTbody.textContent = '';

  if (transactions.length === 0) {
    if (totalCount === 0) {
      elements.ledgerEmptyTitle.textContent = 'Belum ada transaksi tercatat.';
      elements.ledgerEmptyDesc.textContent = 'Isi formulir di atas lalu tekan Simpan Transaksi untuk mulai mencatat arus kas Anda.';
      elements.ledgerEmptyActions.hidden = true;
    } else {
      elements.ledgerEmptyTitle.textContent = 'Tidak ada transaksi yang cocok.';
      elements.ledgerEmptyDesc.textContent = 'Ubah periode atau filter di atas, atau tampilkan seluruh transaksi yang tersimpan.';
      elements.ledgerEmptyActions.hidden = false;
    }
    setLedgerState('empty');
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const trx of transactions) {
    const row = document.createElement('tr');
    row.dataset.id = trx.id;
    if (trx.id === editingId) {
      row.classList.add('is-editing');
    }

    const tdDate = document.createElement('td');
    tdDate.className = 'col-left cell-date numeric';
    tdDate.dataset.label = 'Tanggal';
    tdDate.textContent = formatDate(trx.date);

    const tdNote = document.createElement('td');
    tdNote.className = 'col-left cell-note';
    tdNote.dataset.label = 'Keterangan';
    tdNote.textContent = trx.note;

    const tdCategory = document.createElement('td');
    tdCategory.className = 'col-left';
    tdCategory.dataset.label = 'Kategori';
    const catPill = document.createElement('span');
    catPill.className = 'pill pill--category';
    catPill.textContent = trx.category;
    tdCategory.appendChild(catPill);

    const tdType = document.createElement('td');
    tdType.className = 'col-left';
    tdType.dataset.label = 'Jenis';
    const typePill = document.createElement('span');
    typePill.className = trx.type === 'income' ? 'pill pill--income' : 'pill pill--expense';
    typePill.textContent = trx.type === 'income' ? 'Pemasukan' : 'Pengeluaran';
    tdType.appendChild(typePill);

    const tdAmount = document.createElement('td');
    tdAmount.className = `col-right numeric ${trx.type === 'income' ? 'amount-income' : 'amount-expense'}`;
    tdAmount.dataset.label = 'Nominal';
    const sign = trx.type === 'income' ? '+' : '-';
    tdAmount.textContent = `${sign}${formatRupiah(trx.amount)}`;

    const tdActions = document.createElement('td');
    tdActions.className = 'col-center cell-actions no-print';
    tdActions.dataset.label = 'Aksi';

    const actionWrap = document.createElement('div');
    actionWrap.className = 'row-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn--secondary btn--table';
    editBtn.dataset.action = 'edit';
    editBtn.dataset.id = trx.id;
    editBtn.setAttribute('aria-label', `Ubah transaksi ${trx.note}`);
    editBtn.textContent = 'Ubah';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn--ghost-danger btn--table';
    deleteBtn.dataset.action = 'delete';
    deleteBtn.dataset.id = trx.id;
    deleteBtn.setAttribute('aria-label', `Hapus transaksi ${trx.note}`);
    deleteBtn.textContent = 'Hapus';

    actionWrap.append(editBtn, deleteBtn);
    tdActions.appendChild(actionWrap);

    row.append(tdDate, tdNote, tdCategory, tdType, tdAmount, tdActions);
    fragment.appendChild(row);
  }

  elements.ledgerTbody.appendChild(fragment);
  setLedgerState('ready');
}

export function openConfirmModal({ title, description, confirmLabel, variant = 'danger', triggerElement }) {
  lastFocusedBeforeModal = triggerElement || document.activeElement;
  elements.deleteModalTitle.textContent = title;
  elements.deleteModalDesc.textContent = description;
  elements.confirmDeleteBtn.textContent = confirmLabel;
  elements.confirmDeleteBtn.className = variant === 'primary' ? 'btn btn--primary' : 'btn btn--danger';
  elements.deleteModal.hidden = false;
  elements.cancelDeleteBtn.focus();
}

export function openDeleteModal(transaction, triggerElement) {
  const amountText = formatRupiah(transaction.amount);
  openConfirmModal({
    title: 'Hapus Transaksi?',
    description: `Hapus transaksi "${transaction.note}" sebesar ${amountText} pada ${formatDate(transaction.date)}? Tindakan ini tidak dapat dibatalkan.`,
    confirmLabel: 'Hapus',
    variant: 'danger',
    triggerElement
  });
}

export function closeDeleteModal() {
  elements.deleteModal.hidden = true;
  if (lastFocusedBeforeModal && document.contains(lastFocusedBeforeModal)) {
    lastFocusedBeforeModal.focus();
  }
  lastFocusedBeforeModal = null;
}

export function showToast(message, variant = 'default') {
  const toast = document.createElement('div');
  toast.className = variant === 'error' ? 'toast toast--error' : 'toast';
  toast.textContent = message;
  elements.toastRegion.appendChild(toast);

  window.setTimeout(() => {
    toast.remove();
  }, 3000);
}
