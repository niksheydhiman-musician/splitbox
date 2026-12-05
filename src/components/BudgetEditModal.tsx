import React, { useEffect, useState } from 'react';
import { X, SlidersHorizontal } from 'lucide-react';
import { getCurrencySymbol, normalizeCurrencyCode } from '../lib/currency';
import { CurrencySelector } from './CurrencySelector';

interface BudgetEditModalProps {
  open: boolean;
  onClose: () => void;
  currentBudget: number | null;
  currentCurrency: string | null | undefined;
  onSaveBudget: (nextBudget: number | null) => Promise<void>;
  onChangeCurrency: (nextCurrencyCode: string) => Promise<void>;
}

export function BudgetEditModal({
  open,
  onClose,
  currentBudget,
  currentCurrency,
  onSaveBudget,
  onChangeCurrency,
}: BudgetEditModalProps) {
  const [budgetInput, setBudgetInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [updatingCurrency, setUpdatingCurrency] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currencyCode = normalizeCurrencyCode(currentCurrency);
  const currencySymbol = getCurrencySymbol(currencyCode);

  useEffect(() => {
    if (!open) return;
    setBudgetInput(currentBudget && currentBudget > 0 ? String(currentBudget) : '');
    setError(null);
  }, [open, currentBudget]);

  if (!open) return null;

  const handleCurrencySelect = async (nextCode: string) => {
    setError(null);
    setUpdatingCurrency(true);
    try {
      await onChangeCurrency(nextCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update currency.');
    } finally {
      setUpdatingCurrency(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = Number.parseFloat(budgetInput);
    const nextBudget =
      Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 100) / 100 : null;

    setSaving(true);
    try {
      await onSaveBudget(nextBudget);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save monthly budget.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6 shadow-2xl max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Budget &amp; Currency</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
              Monthly Budget Cap ({currencySymbol})
            </label>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 flex items-center gap-2 focus-within:bg-white focus-within:border-emerald-500">
              <span className="text-xl font-extrabold text-emerald-700">{currencySymbol}</span>
              <input
                type="number"
                step="100"
                min="0"
                inputMode="decimal"
                autoFocus
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                placeholder="e.g. 25000 (leave blank to clear)"
                className="w-full bg-transparent text-2xl font-extrabold text-slate-900 tabular-nums outline-none placeholder:text-slate-300 placeholder:text-base placeholder:font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Currency
            </label>
            <CurrencySelector
              value={currencyCode}
              onChange={(code) => void handleCurrencySelect(code)}
              disabled={updatingCurrency}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-3.5 px-4 shadow-lg shadow-emerald-600/20 transition"
          >
            {saving ? 'Saving…' : 'Save Budget'}
          </button>
        </form>
      </div>
    </div>
  );
}
