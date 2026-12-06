import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Pencil,
  TrendingUp,
  Wallet,
  Users,
  ArrowRight,
  PlusCircle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { formatAmount, normalizeCurrencyCode } from '../lib/currency';
import { formatShortDate, getMonthRange } from '../lib/format';
import { getCategoryMeta } from '../lib/categories';
import { BudgetEditModal } from '../components/BudgetEditModal';
import type { PersonalExpense } from '../types/database';

interface GroupShareItem {
  id: string;
  owed_amount: number;
  expense_id: string;
  group_expenses: {
    id: string;
    group_id: string;
    description: string;
    category: string;
    expense_date: string;
    groups: { name: string } | null;
  };
}

interface ActivityItem {
  id: string;
  kind: 'personal' | 'group';
  title: string;
  subtitle: string;
  category: string;
  amount: number;
  date: string;
  linkTo: string;
}

export function HomePage({
  refreshKey,
  onQuickAdd,
}: {
  refreshKey: number;
  onQuickAdd: () => void;
}) {
  const { user, profile, updateProfile } = useAuth();
  const currencyCode = normalizeCurrencyCode(profile?.currency);
  const month = getMonthRange();

  const [personalExpenses, setPersonalExpenses] = useState<PersonalExpense[]>([]);
  const [groupShares, setGroupShares] = useState<GroupShareItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [personalRes, splitsRes] = await Promise.all([
        supabase
          .from('personal_expenses')
          .select('*')
          .eq('user_id', user.id)
          .gte('expense_date', month.startDate)
          .lte('expense_date', month.endDate)
          .order('expense_date', { ascending: false })
          .order('created_at', { ascending: false }),
        supabase
          .from('expense_splits')
          .select(
            'id, owed_amount, expense_id, group_expenses!inner(id, group_id, description, category, expense_date, groups(name))',
          )
          .eq('user_id', user.id)
          .gte('group_expenses.expense_date', month.startDate)
          .lte('group_expenses.expense_date', month.endDate),
      ]);

      if (!personalRes.error && personalRes.data) {
        setPersonalExpenses(personalRes.data);
      }
      if (!splitsRes.error && splitsRes.data) {
        setGroupShares(splitsRes.data as unknown as GroupShareItem[]);
      }
    } finally {
      setLoading(false);
    }
  }, [user, month.startDate, month.endDate]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard, refreshKey]);

  const personalTotal = personalExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const groupShareTotal = groupShares.reduce((sum, s) => sum + Number(s.owed_amount || 0), 0);
  const combinedTotal = personalTotal + groupShareTotal;

  const monthlyBudget = profile?.monthly_budget ?? 0;
  const budgetPct =
    monthlyBudget > 0 ? Math.min(Math.round((combinedTotal / monthlyBudget) * 100), 100) : 0;
  const overBudget = monthlyBudget > 0 && combinedTotal > monthlyBudget;

  const recentActivity: ActivityItem[] = [
    ...personalExpenses.map((e) => ({
      id: `p-${e.id}`,
      kind: 'personal' as const,
      title: e.note || e.category,
      subtitle: e.category,
      category: e.category,
      amount: Number(e.amount),
      date: e.expense_date,
      linkTo: '/app/personal',
    })),
    ...groupShares.map((s) => ({
      id: `g-${s.id}`,
      kind: 'group' as const,
      title: s.group_expenses.description,
      subtitle: s.group_expenses.groups?.name
        ? `${s.group_expenses.groups.name} • Your share`
        : 'Group share',
      category: s.group_expenses.category,
      amount: Number(s.owed_amount),
      date: s.group_expenses.expense_date,
      linkTo: `/app/groups/${s.group_expenses.group_id}`,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);

  return (
    <div className="space-y-5">
      {/* Unified Monthly Summary Card */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-slate-900 text-white p-5 shadow-xl shadow-emerald-900/15">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
            {month.label} Spend
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-100">
            <TrendingUp className="w-3 h-3" />
            Personal + Group Share
          </span>
        </div>

        <div className="text-4xl font-extrabold tracking-tight tabular-nums mt-1">
          {loading ? '—' : formatAmount(combinedTotal, currencyCode)}
        </div>

        {/* Budget Progress Bar + Edit Modal Trigger */}
        <div className="mt-4 pt-4 border-t border-white/15">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-emerald-100 font-medium">
                {monthlyBudget > 0 ? (
                  <>
                    Budget:{' '}
                    <strong className="tabular-nums">
                      {formatAmount(monthlyBudget, currencyCode)}
                    </strong>{' '}
                    •{' '}
                    <span className={overBudget ? 'text-rose-300 font-bold' : 'text-emerald-200'}>
                      {overBudget
                        ? `Over by ${formatAmount(combinedTotal - monthlyBudget, currencyCode)}`
                        : `${formatAmount(monthlyBudget - combinedTotal, currencyCode)} left`}
                    </span>
                  </>
                ) : (
                  'No monthly budget cap set'
                )}
              </span>
              <button
                type="button"
                onClick={() => setBudgetModalOpen(true)}
                className="inline-flex items-center gap-1 text-emerald-200 hover:text-white font-semibold"
              >
                <Pencil className="w-3 h-3" />
                {monthlyBudget > 0 ? 'Edit' : 'Set Cap'}
              </button>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  overBudget
                    ? 'bg-rose-400'
                    : budgetPct >= 80
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                }`}
                style={{ width: `${monthlyBudget > 0 ? Math.max(budgetPct, 4) : 0}%` }}
              />
            </div>
          </div>
        </div>

        {/* Personal vs Group Share Breakdown */}
        <div className="grid grid-cols-2 gap-2.5 mt-4">
          <Link
            to="/app/personal"
            className="rounded-2xl bg-white/10 hover:bg-white/15 p-3 transition"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200">
              <Wallet className="w-3.5 h-3.5" />
              Personal
            </div>
            <div className="text-lg font-bold tabular-nums mt-0.5">
              {formatAmount(personalTotal, currencyCode)}
            </div>
          </Link>
          <Link
            to="/app/groups"
            className="rounded-2xl bg-white/10 hover:bg-white/15 p-3 transition"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-200">
              <Users className="w-3.5 h-3.5" />
              Group Share
            </div>
            <div className="text-lg font-bold tabular-nums mt-0.5">
              {formatAmount(groupShareTotal, currencyCode)}
            </div>
          </Link>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onQuickAdd}
          className="flex items-center justify-center gap-2 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 py-3 px-4 text-sm font-semibold text-slate-800 shadow-xs transition"
        >
          <PlusCircle className="w-4 h-4 text-emerald-600" />
          Log Expense
        </button>
        <Link
          to="/app/groups"
          className="flex items-center justify-center gap-2 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 py-3 px-4 text-sm font-semibold text-slate-800 shadow-xs transition"
        >
          <Users className="w-4 h-4 text-emerald-600" />
          Split Group Bill
        </Link>
      </section>

      {/* Recent Activity */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">This Month&apos;s Activity</h2>
          <Link
            to="/app/personal"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            View all
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-100 p-6 text-center text-sm text-slate-400">
            Loading your expenses…
          </div>
        ) : recentActivity.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-7 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">No expenses logged this month</p>
            <p className="text-xs text-slate-500">
              Tap the <span className="font-bold text-emerald-700">+</span> button to record your first spend in 3 seconds.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xs divide-y divide-slate-100">
            {recentActivity.map((item) => {
              const meta = getCategoryMeta(item.category);
              const Icon = meta.icon;
              return (
                <Link
                  key={item.id}
                  to={item.linkTo}
                  className="flex items-center gap-3 p-3.5 hover:bg-slate-50/80 first:rounded-t-3xl last:rounded-b-3xl transition"
                >
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${meta.iconBgClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {item.subtitle} • {formatShortDate(item.date)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatAmount(item.amount, currencyCode)}
                    </p>
                    <span
                      className={`inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                        item.kind === 'group'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {item.kind === 'group' ? 'Group' : 'Personal'}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <BudgetEditModal
        open={budgetModalOpen}
        onClose={() => setBudgetModalOpen(false)}
        currentBudget={profile?.monthly_budget ?? null}
        currentCurrency={currencyCode}
        onSaveBudget={async (nextBudget) => {
          await updateProfile({ monthly_budget: nextBudget });
        }}
        onChangeCurrency={async (nextCurrencyCode) => {
          await updateProfile({ currency: nextCurrencyCode });
        }}
      />
    </div>
  );
}
