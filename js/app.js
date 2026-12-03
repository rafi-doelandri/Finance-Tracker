import { renderBudgetChart } from './chart.js';
import {
  addTransaction,
  deleteTransaction,
  exportTransactionsJson,
  getMonthlyBudget,
  getTransactionById,
  getTransactions,
  loadMonthlyBudget,
  loadTransactions,
  replaceTransactions,
  setMonthlyBudget,
  updateTransaction
} from './store.js';
import {
  clearBudgetError,
  clearSingleFieldError,
  closeBudgetEditor,
  closeDeleteModal,
  getElements,
  getFormValues,
  getSelectedType,
  openBudgetEditor,
  openConfirmModal,
  openDeleteModal,
  populateFormForEdit,
  renderBudgetCard,
  renderCategoryOptions,
  renderFilterCategoryOptions,
  renderPeriodControls,
  renderPrintHeader,
  renderSummaryCards,
  renderTransactionTable,
  resetFormToCreateMode,
  setLedgerState,
  showBudgetError,
  showFieldErrors,
  showToast,
  syncFilterInputs,
  updateResetFilterButton
} from './ui.js';
import {
  calculateBudgetProgress,
  calculateExpenseBreakdown,
  calculateSummary,
  filterTransactions,
  filterTransactionsByMonth,
  formatMonthLabel,
  getCurrentMonthString,
  getTodayDateString,
  parseRupiahInteger,
  parseTransactionsJson,
  validateTransaction
} from './utils.js';

let editingId = null;
let pendingModalAction = null;

const filters = {
  month: getCurrentMonthString(),
  type: 'all',
  category: 'all',
  search: ''
};

function hasActiveTableFilters() {
  return (
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.search.trim() !== ''
  );
}

function render() {
  try {
    const allTransactions = getTransactions();
    const periodTransactions = filterTransactionsByMonth(allTransactions, filters.month);
    const summary = calculateSummary(periodTransactions);
    const breakdown = calculateExpenseBreakdown(periodTransactions);
    const visibleTransactions = filterTransactions(allTransactions, filters);

    const budgetMonth = filters.month || getCurrentMonthString();
    const budgetMonthSummary = filters.month
      ? summary
      : calculateSummary(filterTransactionsByMonth(allTransactions, budgetMonth));
    const budgetProgress = calculateBudgetProgress(budgetMonthSummary.expense, getMonthlyBudget());

    renderPeriodControls(filters.month);
    renderPrintHeader(filters.month);
    renderSummaryCards(summary);
    renderBudgetCard(budgetProgress, formatMonthLabel(budgetMonth));
    renderBudgetChart(breakdown, formatMonthLabel(filters.month));
    updateResetFilterButton(hasActiveTableFilters());
    renderTransactionTable(visibleTransactions, allTransactions.length, editingId);
  } catch {
    setLedgerState('error', 'Terjadi kesalahan saat menampilkan daftar transaksi.');
    showToast('Gagal memuat transaksi.', 'error');
  }
}

function handleTypeChange() {
  const type = getSelectedType();
  const currentCategory = getElements().categorySelect.value;
  renderCategoryOptions(type, currentCategory);
  clearSingleFieldError('category');
}

function syncPeriodIfSavedOutsideActiveMonth(isoDate) {
  const savedMonth = isoDate.slice(0, 7);
  if (filters.month && filters.month !== savedMonth) {
    filters.month = savedMonth;
    return formatMonthLabel(savedMonth);
  }
  return null;
}

function handleFormSubmit(event) {
  event.preventDefault();

  const result = validateTransaction(getFormValues());
  if (!result.valid) {
    showFieldErrors(result.errors);
    return;
  }

  if (editingId) {
    const updated = updateTransaction(editingId, result.data);
    if (!updated) {
      showToast('Transaksi yang diubah tidak ditemukan.', 'error');
      editingId = null;
      resetFormToCreateMode();
      render();
      return;
    }
    const switchedLabel = syncPeriodIfSavedOutsideActiveMonth(updated.date);
    editingId = null;
    resetFormToCreateMode();
    render();
    if (updated._storageError) {
      showToast(updated._storageError, 'error');
      return;
    }
    showToast(
      switchedLabel
        ? `Perubahan disimpan. Periode berpindah ke ${switchedLabel}.`
        : 'Perubahan transaksi disimpan.'
    );
    return;
  }

  const created = addTransaction(result.data);
  const switchedLabel = syncPeriodIfSavedOutsideActiveMonth(created.date);
  resetFormToCreateMode();
  render();
  if (created._storageError) {
    showToast(created._storageError, 'error');
    return;
  }
  showToast(
    switchedLabel
      ? `Transaksi ditambahkan. Periode berpindah ke ${switchedLabel}.`
      : 'Transaksi berhasil ditambahkan.'
  );
}

function handleCancelEdit() {
  editingId = null;
  resetFormToCreateMode();
  render();
}

function handleLedgerClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const { action, id } = button.dataset;
  const transaction = getTransactionById(id);
  if (!transaction) {
    showToast('Transaksi tidak ditemukan.', 'error');
    render();
    return;
  }

  if (action === 'edit') {
    editingId = id;
    populateFormForEdit(transaction);
    render();
    return;
  }

  if (action === 'delete') {
    pendingModalAction = { type: 'delete', id };
    openDeleteModal(transaction, button);
  }
}

function applyImportedData(importedList) {
  const saved = replaceTransactions(importedList);
  editingId = null;
  resetFormToCreateMode();

  // If current month has no rows in imported backup, show all periods so restored data is immediately visible
  if (importedList.length > 0 && filters.month) {
    const matchesCurrentMonth = importedList.some((trx) => trx.date.startsWith(`${filters.month}-`));
    if (!matchesCurrentMonth) {
      filters.month = '';
    }
  }

  filters.type = 'all';
  filters.category = 'all';
  filters.search = '';
  syncFilterInputs(filters);
  render();

  if (!saved.ok) {
    showToast(saved.error, 'error');
    return;
  }
  showToast(`Berhasil memulihkan ${importedList.length} transaksi dari JSON.`);
}

function handleConfirmModal() {
  const action = pendingModalAction;
  pendingModalAction = null;
  closeDeleteModal();

  if (!action) return;

  if (action.type === 'import') {
    applyImportedData(action.data);
    return;
  }

  if (action.type === 'delete') {
    const deleted = deleteTransaction(action.id);
    const wasEditingDeleted = editingId === action.id;

    if (!deleted) {
      showToast('Transaksi sudah dihapus sebelumnya.', 'error');
      render();
      return;
    }

    if (wasEditingDeleted) {
      editingId = null;
      resetFormToCreateMode();
    }

    render();
    if (deleted._storageError) {
      showToast(deleted._storageError, 'error');
      return;
    }
    showToast('Transaksi berhasil dihapus.');
  }
}

function handleCancelModal() {
  pendingModalAction = null;
  closeDeleteModal();
}

function handleExportJson() {
  const count = getTransactions().length;
  const jsonContent = exportTransactionsJson();
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `pelacak-keuangan-${getTodayDateString()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  showToast(`Cadangan JSON diunduh (${count} transaksi).`);
}

async function handleImportFileChange(event) {
  const input = event.target;
  const file = input.files && input.files[0];
  input.value = '';
  if (!file) return;

  let rawText;
  try {
    rawText = await file.text();
  } catch {
    showToast('Gagal membaca berkas JSON yang dipilih.', 'error');
    return;
  }

  const parsed = parseTransactionsJson(rawText);
  if (!parsed.valid) {
    showToast(`Impor gagal: ${parsed.error}`, 'error');
    return;
  }

  const existingCount = getTransactions().length;
  if (existingCount > 0) {
    pendingModalAction = { type: 'import', data: parsed.data };
    openConfirmModal({
      title: 'Pulihkan Cadangan JSON?',
      description: `Data saat ini (${existingCount} transaksi) akan diganti dengan ${parsed.data.length} transaksi dari berkas "${file.name}".`,
      confirmLabel: 'Pulihkan Data',
      variant: 'primary',
      triggerElement: getElements().importJsonBtn
    });
    return;
  }

  applyImportedData(parsed.data);
}

function handlePrintPdf() {
  renderPrintHeader(filters.month);
  window.print();
}

function handleToggleBudgetEditor() {
  const el = getElements();
  if (el.budgetForm.hidden) {
    openBudgetEditor(getMonthlyBudget());
  } else {
    closeBudgetEditor();
  }
}

function handleSaveBudget(event) {
  event.preventDefault();
  const raw = getElements().budgetLimitInput.value;
  if (String(raw).trim() === '') {
    showBudgetError('Batas anggaran wajib diisi.');
    return;
  }

  const parsed = parseRupiahInteger(raw);
  if (parsed === null) {
    showBudgetError('Batas anggaran harus bilangan bulat lebih dari 0.');
    return;
  }

  const saved = setMonthlyBudget(parsed);
  closeBudgetEditor();
  render();
  if (!saved.ok) {
    showToast(saved.error, 'error');
    return;
  }
  showToast('Batas anggaran bulanan disimpan.');
}

function handleClearBudget() {
  const saved = setMonthlyBudget(null);
  closeBudgetEditor();
  render();
  if (!saved.ok) {
    showToast(saved.error, 'error');
    return;
  }
  showToast('Batas anggaran bulanan dihapus.');
}

function handlePeriodMonthChange(event) {
  filters.month = event.target.value;
  render();
}

function handlePeriodToggle() {
  filters.month = filters.month ? '' : getCurrentMonthString();
  render();
}

function handleFilterTypeChange(event) {
  filters.type = event.target.value;
  filters.category = renderFilterCategoryOptions(filters.type, filters.category);
  render();
}

function handleFilterCategoryChange(event) {
  filters.category = event.target.value;
  render();
}

function handleFilterSearchInput(event) {
  filters.search = event.target.value;
  render();
}

function handleResetTableFilters() {
  filters.type = 'all';
  filters.category = 'all';
  filters.search = '';
  syncFilterInputs(filters);
  render();
}

function handleShowAllTransactions() {
  filters.month = '';
  filters.type = 'all';
  filters.category = 'all';
  filters.search = '';
  syncFilterInputs(filters);
  render();
}

function init() {
  const el = getElements();

  const loaded = loadTransactions();
  loadMonthlyBudget();
  resetFormToCreateMode();
  syncFilterInputs(filters);
  render();

  if (!loaded.ok) {
    setLedgerState('error', loaded.error);
    showToast(loaded.error, 'error');
  }

  el.periodMonthInput.addEventListener('change', handlePeriodMonthChange);
  el.periodToggleBtn.addEventListener('click', handlePeriodToggle);
  el.exportJsonBtn.addEventListener('click', handleExportJson);
  el.importJsonBtn.addEventListener('click', () => el.importJsonInput.click());
  el.printPdfBtn.addEventListener('click', handlePrintPdf);
  el.importJsonInput.addEventListener('change', handleImportFileChange);
  window.addEventListener('beforeprint', () => renderPrintHeader(filters.month));

  el.budgetEditToggleBtn.addEventListener('click', handleToggleBudgetEditor);
  el.budgetForm.addEventListener('submit', handleSaveBudget);
  el.budgetClearBtn.addEventListener('click', handleClearBudget);
  el.budgetCancelBtn.addEventListener('click', closeBudgetEditor);
  el.budgetLimitInput.addEventListener('input', clearBudgetError);

  el.typeExpense.addEventListener('change', handleTypeChange);
  el.typeIncome.addEventListener('change', handleTypeChange);
  el.form.addEventListener('submit', handleFormSubmit);
  el.cancelEditBtn.addEventListener('click', handleCancelEdit);
  el.ledgerTbody.addEventListener('click', handleLedgerClick);

  el.filterType.addEventListener('change', handleFilterTypeChange);
  el.filterCategory.addEventListener('change', handleFilterCategoryChange);
  el.filterSearch.addEventListener('input', handleFilterSearchInput);
  el.resetFiltersBtn.addEventListener('click', handleResetTableFilters);
  el.emptyResetBtn.addEventListener('click', handleShowAllTransactions);

  el.dateInput.addEventListener('input', () => clearSingleFieldError('date'));
  el.categorySelect.addEventListener('change', () => clearSingleFieldError('category'));
  el.amountInput.addEventListener('input', () => clearSingleFieldError('amount'));
  el.noteInput.addEventListener('input', () => clearSingleFieldError('note'));

  el.confirmDeleteBtn.addEventListener('click', handleConfirmModal);
  el.cancelDeleteBtn.addEventListener('click', handleCancelModal);
  el.deleteModal.addEventListener('click', (event) => {
    if (event.target === el.deleteModal) {
      handleCancelModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!el.deleteModal.hidden) {
      handleCancelModal();
    } else if (!el.budgetForm.hidden) {
      closeBudgetEditor();
    }
  });
}

init();
