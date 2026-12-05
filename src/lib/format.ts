import type { PersonalExpense } from '../types/database';
import { getCurrencySymbol } from './currency';

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMonthRange(referenceDate = new Date()): {
  startDate: string;
  endDate: string;
  monthKey: string;
  label: string;
} {
  const y = referenceDate.getFullYear();
  const m = referenceDate.getMonth();
  const start = new Date(y, m, 1);
  const end = new Date(y, m + 1, 0);

  const toIso = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

  return {
    startDate: toIso(start),
    endDate: toIso(end),
    monthKey: `${y}-${String(m + 1).padStart(2, '0')}`,
    label: referenceDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
  };
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('T')[0].split('-');
  if (parts.length !== 3) return isoDate;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dt.getTime())) return isoDate;

  const today = getTodayIsoDate();
  if (isoDate.startsWith(today)) return 'Today';

  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildPersonalExpensesCsv(
  expenses: PersonalExpense[],
  currencyCode = 'INR',
): string {
  const symbol = getCurrencySymbol(currencyCode);
  const headers = ['Date', 'Category', 'Amount', 'Currency', 'Note'];
  const rows = expenses.map((e) => [
    escapeCsvCell(e.expense_date),
    escapeCsvCell(e.category),
    escapeCsvCell(e.amount.toFixed(2)),
    escapeCsvCell(symbol),
    escapeCsvCell(e.note ?? ''),
  ]);
  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

export function downloadPersonalExpensesCsv(
  expenses: PersonalExpense[],
  filename = 'splitbux-expenses.csv',
  currencyCode = 'INR',
): void {
  const csv = buildPersonalExpensesCsv(expenses, currencyCode);
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.setAttribute('download', filename);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
