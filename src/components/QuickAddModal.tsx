import React, { useEffect, useState } from 'react';
import { X, Wallet, Users } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { EXPENSE_CATEGORIES } from '../lib/categories';
import { formatAmount, getCurrencySymbol, normalizeCurrencyCode } from '../lib/currency';
import { getTodayIsoDate } from '../lib/format';
import type { Group, PersonalExpense } from '../types/database';
import { GroupExpenseForm, type GroupMemberOption } from './GroupExpenseForm';

interface QuickAddModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editingExpense?: PersonalExpense | null;
}

export function QuickAddModal({
  open,
  onClose,
  onSaved,
  editingExpense = null,
}: QuickAddModalProps) {
  const { user, profile } = useAuth();
  const currencyCode = normalizeCurrencyCode(profile?.currency);
  const currencySymbol = getCurrencySymbol(currencyCode);

  const [tab, setTab] = useState<'personal' | 'group'>('personal');
  const [amountStr, setAmountStr] = useState('');
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0].name);
  const [note, setNote] = useState('');
  const [expenseDate, setExpenseDate] = useState(getTodayIsoDate());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [groupMembers, setGroupMembers] = useState<GroupMemberOption[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingExpense) {
      setTab('personal');
      setAmountStr(String(editingExpense.amount));
      setCategory(editingExpense.category);
      setNote(editingExpense.note ?? '');
      setExpenseDate(editingExpense.expense_date.split('T')[0]);
    } else {
      setAmountStr('');
      setCategory(EXPENSE_CATEGORIES[0].name);
      setNote('');
      setExpenseDate(getTodayIsoDate());
    }
  }, [open, editingExpense]);

  useEffect(() => {
    if (!open || !user || tab !== 'group') return;
    let active = true;
    setLoadingGroups(true);

    supabase
      .from('group_members')
      .select('group_id, groups(*)')
      .eq('user_id', user.id)
      .then(({ data }) => {
        if (!active) return;
        const list = (data ?? [])
          .map((row) => (row as unknown as { groups: Group | null }).groups)
          .filter((g): g is Group => Boolean(g));
        setGroups(list);
        if (list.length > 0 && !list.some((g) => g.id === selectedGroupId)) {
          setSelectedGroupId(list[0].id);
        }
        setLoadingGroups(false);
      });

    return () => {
      active = false;
    };
  }, [open, user, tab, selectedGroupId]);

  useEffect(() => {
    if (!open || tab !== 'group' || !selectedGroupId) return;
    let active = true;

    supabase
      .from('group_members')
      .select('user_id, profiles(id, display_name, email)')
      .eq('group_id', selectedGroupId)
      .then(({ data }) => {
        if (!active) return;
        const options: GroupMemberOption[] = (data ?? []).map((row) => {
          const prof = (row as unknown as {
            profiles: { id: string; display_name: string | null; email: string | null } | null;
          }).profiles;
          return {
            userId: row.user_id,
            displayName:
              prof?.display_name ??
              (prof?.email ? prof.email.split('@')[0] : 'Member'),
          };
        });
        setGroupMembers(options);
      });

    return () => {
      active = false;
    };
  }, [open, tab, selectedGroupId]);

  if (!open || !user) return null;

  const handlePersonalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const amount = Number.parseFloat(amountStr);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError(`Enter a valid amount greater than ${formatAmount(0, currencyCode)}.`);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        user_id: user.id,
        amount: Math.round(amount * 100) / 100,
        category,
        note: note.trim() || null,
        expense_date: expenseDate,
      };

      if (editingExpense) {
        const { error: updateErr } = await supabase
          .from('personal_expenses')
          .update(payload)
          .eq('id', editingExpense.id);
        if (updateErr) throw new Error(updateErr.message);
      } else {
        const { error: insertErr } = await supabase
          .from('personal_expenses')
          .insert(payload);
        if (insertErr) throw new Error(insertErr.message);
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save expense.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6 shadow-2xl max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            {editingExpense ? 'Edit Expense' : 'Quick Add'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!editingExpense && (
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-2xl mb-4">
            <button
              type="button"
              onClick={() => setTab('personal')}
              className={`flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-xl transition ${
                tab === 'personal'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Wallet className="w-3.5 h-3.5 text-emerald-600" />
              Personal Expense
            </button>
            <button
              type="button"
              onClick={() => setTab('group')}
              className={`flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-xl transition ${
                tab === 'group'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Users className="w-3.5 h-3.5 text-emerald-600" />
              Group Bill
            </button>
          </div>
        )}

        {tab === 'personal' ? (
          <form onSubmit={handlePersonalSubmit} className="space-y-4">
            {error && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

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

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Category
              </label>
              <div className="flex flex-wrap gap-1.5">
                {EXPENSE_CATEGORIES.map((cat) => {
                  const active = category === cat.name;
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => setCategory(cat.name)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                maxLength={100}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note (e.g. Chai, Metro, Swiggy)"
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

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-3.5 px-4 shadow-lg shadow-emerald-600/20 transition"
            >
              {submitting
                ? 'Saving…'
                : editingExpense
                  ? 'Update Expense'
                  : 'Add Expense'}
            </button>
          </form>
        ) : loadingGroups ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading your groups…</div>
        ) : groups.length === 0 ? (
          <div className="py-6 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">No groups yet</p>
            <p className="text-xs text-slate-500">
              Head to the Groups tab to create a group or join via an invite code.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Select Group
              </label>
              <select
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 outline-none"
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedGroupId && groupMembers.length > 0 && (
              <GroupExpenseForm
                groupId={selectedGroupId}
                members={groupMembers}
                currentUserId={user.id}
                currencyCode={currencyCode}
                onSuccess={() => {
                  onSaved();
                  onClose();
                }}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
