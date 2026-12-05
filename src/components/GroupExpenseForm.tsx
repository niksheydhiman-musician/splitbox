import React, { useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { EXPENSE_CATEGORIES } from '../lib/categories';
import { formatAmount, getCurrencySymbol, normalizeCurrencyCode } from '../lib/currency';
import { getTodayIsoDate } from '../lib/format';
import { computeEqualSplits, validateExactSplits } from '../lib/debtSimplifier';
import type { SplitType } from '../types/database';

export interface GroupMemberOption {
  userId: string;
  displayName: string;
}

interface GroupExpenseFormProps {
  groupId: string;
  members: GroupMemberOption[];
  currentUserId: string;
  currencyCode?: string;
  onSuccess: () => void;
}

export function GroupExpenseForm({
  groupId,
  members,
  currentUserId,
  currencyCode = 'INR',
  onSuccess,
}: GroupExpenseFormProps) {
  const normalizedCode = normalizeCurrencyCode(currencyCode);
  const currencySymbol = getCurrencySymbol(normalizedCode);

  const [amountStr, setAmountStr] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0].name);
  const [paidBy, setPaidBy] = useState<string>(currentUserId);
  const [splitType, setSplitType] = useState<SplitType>('equal');
  const [expenseDate, setExpenseDate] = useState<string>(getTodayIsoDate());
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    members.map((m) => m.userId),
  );
  const [exactAmounts, setExactAmounts] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedIds(members.map((m) => m.userId));
    if (!members.some((m) => m.userId === paidBy) && members.length > 0) {
      setPaidBy(members[0].userId);
    }
  }, [members, paidBy]);

  const parsedAmount = Number.parseFloat(amountStr);
  const numericAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0;

  const exactNumericMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const m of members) {
      const val = Number.parseFloat(exactAmounts[m.userId] ?? '0');
      map[m.userId] = Number.isFinite(val) && val > 0 ? val : 0;
    }
    return map;
  }, [exactAmounts, members]);

  const exactCheck = useMemo(
    () => validateExactSplits(numericAmount, exactNumericMap),
    [numericAmount, exactNumericMap],
  );

  const toggleMemberSelected = (userId: string) => {
    setSelectedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (numericAmount <= 0) {
      setError(`Enter a valid amount greater than ${formatAmount(0, normalizedCode)}.`);
      return;
    }
    if (!description.trim()) {
      setError('Enter a short description for this bill.');
      return;
    }
    if (members.length === 0) {
      setError('No group members found.');
      return;
    }

    let splitRows: Array<{ user_id: string; owed_amount: number }> = [];

    if (splitType === 'equal') {
      splitRows = computeEqualSplits(
        numericAmount,
        members.map((m) => m.userId),
      );
    } else if (splitType === 'selected') {
      if (selectedIds.length === 0) {
        setError('Select at least one member to split with.');
        return;
      }
      splitRows = computeEqualSplits(numericAmount, selectedIds);
    } else {
      if (!exactCheck.valid) {
        setError(
          `Exact amounts must sum to ${formatAmount(numericAmount, normalizedCode)} (remaining: ${formatAmount(exactCheck.difference, normalizedCode)}).`,
        );
        return;
      }
      splitRows = members
        .map((m) => ({
          user_id: m.userId,
          owed_amount: exactNumericMap[m.userId] ?? 0,
        }))
        .filter((r) => r.owed_amount > 0);
    }

    setSubmitting(true);
    try {
      const { data: expense, error: expError } = await supabase
        .from('group_expenses')
        .insert({
          group_id: groupId,
          paid_by: paidBy,
          amount: Math.round(numericAmount * 100) / 100,
          description: description.trim(),
          category,
          split_type: splitType,
          expense_date: expenseDate,
        })
        .select('id')
        .single();

      if (expError || !expense) {
        throw new Error(expError?.message ?? 'Could not save group expense.');
      }

      const { error: splitsError } = await supabase.from('expense_splits').insert(
        splitRows.map((row) => ({
          expense_id: expense.id,
          user_id: row.user_id,
          owed_amount: row.owed_amount,
        })),
      );

      if (splitsError) {
        throw new Error(splitsError.message);
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add group expense.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Amount */}
      <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 flex items-center gap-2">
        <span className="text-2xl font-extrabold text-emerald-700">{currencySymbol}</span>
        <input
          type="number"
          step="0.01"
          min="0.01"
          inputMode="decimal"
          required
          autoFocus
          value={amountStr}
          onChange={(e) => setAmountStr(e.target.value)}
          placeholder="0"
          className="w-full bg-transparent text-3xl font-extrabold text-slate-900 tabular-nums outline-none placeholder:text-slate-300"
        />
      </div>

      {/* Description & Date */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <input
          type="text"
          required
          maxLength={80}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What was this for? (e.g. Dinner)"
          className="sm:col-span-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-500 outline-none"
        />
        <input
          type="date"
          required
          value={expenseDate}
          onChange={(e) => setExpenseDate(e.target.value)}
          className="rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 focus:border-emerald-500 outline-none"
        />
      </div>

      {/* Categories */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Category
        </label>
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {EXPENSE_CATEGORIES.map((cat) => {
            const active = category === cat.name;
            const Icon = cat.icon;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setCategory(cat.name)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Paid By */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Paid By
        </label>
        <select
          value={paidBy}
          onChange={(e) => setPaidBy(e.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 outline-none"
        >
          {members.map((m) => (
            <option key={m.userId} value={m.userId}>
              {m.displayName} {m.userId === currentUserId ? '(You)' : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Split Type */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
          Split Method
        </label>
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-2xl">
          {(
            [
              { id: 'equal', label: 'Equal' },
              { id: 'selected', label: 'Selected' },
              { id: 'exact', label: `Exact ${currencySymbol}` },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSplitType(opt.id)}
              className={`py-2 text-xs font-semibold rounded-xl transition ${
                splitType === opt.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {splitType === 'equal' && numericAmount > 0 && members.length > 0 && (
          <p className="mt-2 text-xs text-slate-500">
            {formatAmount(numericAmount / members.length, normalizedCode)} each across{' '}
            {members.length} member{members.length === 1 ? '' : 's'}.
          </p>
        )}

        {splitType === 'selected' && (
          <div className="mt-2.5 space-y-1.5 max-h-40 overflow-y-auto pr-1">
            {members.map((m) => {
              const checked = selectedIds.includes(m.userId);
              return (
                <button
                  key={m.userId}
                  type="button"
                  onClick={() => toggleMemberSelected(m.userId)}
                  className={`w-full flex items-center justify-between rounded-xl px-3 py-2 border text-sm transition ${
                    checked
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950 font-semibold'
                      : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  <span>
                    {m.displayName} {m.userId === currentUserId ? '(You)' : ''}
                  </span>
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center ${
                      checked ? 'bg-emerald-600 text-white' : 'border border-slate-300'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {splitType === 'exact' && (
          <div className="mt-2.5 space-y-2 max-h-44 overflow-y-auto pr-1">
            {members.map((m) => (
              <div key={m.userId} className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-700 truncate">
                  {m.displayName} {m.userId === currentUserId ? '(You)' : ''}
                </span>
                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 w-28">
                  <span className="text-xs font-bold text-slate-400">{currencySymbol}</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    inputMode="decimal"
                    value={exactAmounts[m.userId] ?? ''}
                    onChange={(e) =>
                      setExactAmounts((prev) => ({ ...prev, [m.userId]: e.target.value }))
                    }
                    placeholder="0"
                    className="w-full text-right text-sm font-semibold tabular-nums outline-none"
                  />
                </div>
              </div>
            ))}
            <p
              className={`text-xs font-semibold ${
                exactCheck.valid ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {exactCheck.valid
                ? 'Exact split matches total bill!'
                : `Remaining to assign: ${formatAmount(exactCheck.difference, normalizedCode)}`}
            </p>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-3.5 px-4 shadow-lg shadow-emerald-600/20 transition"
      >
        {submitting ? 'Saving Bill…' : 'Save Group Bill'}
      </button>
    </form>
  );
}
