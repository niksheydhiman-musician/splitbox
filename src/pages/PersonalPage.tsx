import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, Download, Trash2, Pencil, Filter } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { EXPENSE_CATEGORIES, getCategoryMeta } from '../lib/categories';
import { formatAmount, getCurrencySymbol, normalizeCurrencyCode } from '../lib/currency';
import {
  downloadPersonalExpensesCsv,
  formatShortDate,
  getMonthRange,
} from '../lib/format';
import { CategoryChart } from '../components/CategoryChart';
import type { PersonalExpense } from '../types/database';

interface PersonalPageProps {
  refreshKey: number;
  onEditExpense: (expense: PersonalExpense) => void;
}

export function PersonalPage({ refreshKey, onEditExpense }: PersonalPageProps) {
  const { user, profile } = useAuth();
  const currencyCode = normalizeCurrencyCode(profile?.currency);
  const currencySymbol = getCurrencySymbol(currencyCode);

  const [expenses, setExpenses] = useState<PersonalExpense[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [timeframe, setTimeframe] = useState<'this_month' | 'all'>('this_month');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const month = useMemo(() => getMonthRange(), []);

  const loadExpenses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      let query = supabase
        .from('personal_expenses')
        .select('*')
        .eq('user_id', user.id)
        .order('expense_date', { ascending: false })
        .order('created_at', { ascending: false });

      if (timeframe === 'this_month') {
        query = query
          .gte('expense_date', month.startDate)
          .lte('expense_date', month.endDate);
      }

      const { data, error } = await query;
      if (!error && data) {
        setExpenses(data);
      }
    } finally {
      setLoading(false);
    }
  }, [user, timeframe, month.startDate, month.endDate]);

  useEffect(() => {
    void loadExpenses();
  }, [loadExpenses, refreshKey]);

  const filteredExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return expenses.filter((exp) => {
      if (selectedCategory !== 'ALL' && exp.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const inNote = (exp.note ?? '').toLowerCase().includes(q);
      const inCategory = exp.category.toLowerCase().includes(q);
      const inAmount = String(exp.amount).includes(q);
      return inNote || inCategory || inAmount;
    });
  }, [expenses, searchQuery, selectedCategory]);

  const chartSlices = useMemo(() => {
    const totals = new Map<string, number>();
    for (const exp of filteredExpenses) {
      totals.set(exp.category, (totals.get(exp.category) ?? 0) + Number(exp.amount || 0));
    }
    return Array.from(totals.entries()).map(([category, total]) => ({ category, total }));
  }, [filteredExpenses]);

  const totalFiltered = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [filteredExpenses],
  );

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const { error } = await supabase.from('personal_expenses').delete().eq('id', id);
      if (!error) {
        setExpenses((prev) => prev.filter((e) => e.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Personal Tracker</h1>
          <p className="text-xs text-slate-500">
            {timeframe === 'this_month' ? month.label : 'All recorded expenses'}
          </p>
        </div>

        <button
          type="button"
          disabled={filteredExpenses.length === 0}
          onClick={() =>
            downloadPersonalExpensesCsv(
              filteredExpenses,
              `splitbux-personal-${timeframe === 'this_month' ? month.monthKey : 'all'}.csv`,
              currencyCode,
            )
          }
          className="inline-flex items-center gap-1.5 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 disabled:opacity-40 px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition"
        >
          <Download className="w-3.5 h-3.5 text-emerald-600" />
          Export CSV
        </button>
      </div>

      {/* Category Breakdown Chart */}
      <CategoryChart
        slices={chartSlices}
        totalAmount={totalFiltered}
        currencyCode={currencyCode}
      />

      {/* Search & Timeframe Filter */}
      <div className="space-y-2.5">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search note, category, or ${currencySymbol} amount…`}
              className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setTimeframe((t) => (t === 'this_month' ? 'all' : 'this_month'))
            }
            className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 shrink-0"
          >
            <Filter className="w-3.5 h-3.5 text-emerald-600" />
            {timeframe === 'this_month' ? 'This Month' : 'All Time'}
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
              selectedCategory === 'ALL'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            All
          </button>
          {EXPENSE_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border transition ${
                selectedCategory === cat.name
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              {cat.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction List */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 text-center text-sm text-slate-400">
          Loading personal expenses…
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-7 text-center">
          <p className="text-sm font-semibold text-slate-700">No matching expenses</p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your search filter or add a new expense with +.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xs divide-y divide-slate-100">
          {filteredExpenses.map((exp) => {
            const meta = getCategoryMeta(exp.category);
            const Icon = meta.icon;
            return (
              <div key={exp.id} className="flex items-center gap-3 p-3.5">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${meta.iconBgClass}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {exp.note || exp.category}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {exp.category} • {formatShortDate(exp.expense_date)}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-sm font-bold text-slate-900 tabular-nums mr-1.5">
                    {formatAmount(Number(exp.amount), currencyCode)}
                  </span>
                  <button
                    type="button"
                    aria-label="Edit expense"
                    onClick={() => onEditExpense(exp)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete expense"
                    disabled={deletingId === exp.id}
                    onClick={() => void handleDelete(exp.id)}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-40 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
