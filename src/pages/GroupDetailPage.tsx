import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Receipt,
  Scale,
  CheckCircle2,
  ArrowRight,
  Radio,
  Trash2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { getCategoryMeta } from '../lib/categories';
import { formatAmount, normalizeCurrencyCode } from '../lib/currency';
import { formatShortDate } from '../lib/format';
import { simplifyGroupDebts } from '../lib/debtSimplifier';
import { AddGroupExpenseModal } from '../components/AddGroupExpenseModal';
import { ShareInviteButton } from '../components/ShareInviteButton';
import type { GroupMemberOption } from '../components/GroupExpenseForm';
import type { ExpenseSplit, Group, GroupExpense, Settlement } from '../types/database';

export function GroupDetailPage({ refreshKey }: { refreshKey: number }) {
  const { groupId } = useParams<{ groupId: string }>();
  const { user, profile } = useAuth();
  const currencyCode = normalizeCurrencyCode(profile?.currency);

  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<GroupMemberOption[]>([]);
  const [expenses, setExpenses] = useState<GroupExpense[]>([]);
  const [splits, setSplits] = useState<ExpenseSplit[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'feed' | 'balances'>('feed');
  const [addOpen, setAddOpen] = useState(false);
  const [settlingKey, setSettlingKey] = useState<string | null>(null);
  const [realtimeLive, setRealtimeLive] = useState(false);

  const loadGroupData = useCallback(async () => {
    if (!groupId) return;
    try {
      const [groupRes, membersRes, expensesRes, settlementsRes] = await Promise.all([
        supabase.from('groups').select('*').eq('id', groupId).maybeSingle(),
        supabase
          .from('group_members')
          .select('user_id, profiles(id, display_name, email)')
          .eq('group_id', groupId),
        supabase
          .from('group_expenses')
          .select('*')
          .eq('group_id', groupId)
          .order('expense_date', { ascending: false })
          .order('created_at', { ascending: false }),
        supabase
          .from('settlements')
          .select('*')
          .eq('group_id', groupId)
          .order('settled_at', { ascending: false }),
      ]);

      if (groupRes.data) setGroup(groupRes.data);

      const mappedMembers: GroupMemberOption[] = (membersRes.data ?? []).map((row) => {
        const prof = (row as unknown as {
          profiles: { id: string; display_name: string | null; email: string | null } | null;
        }).profiles;
        return {
          userId: row.user_id,
          displayName:
            prof?.display_name ?? (prof?.email ? prof.email.split('@')[0] : 'Member'),
        };
      });
      setMembers(mappedMembers);

      const expList = expensesRes.data ?? [];
      setExpenses(expList);
      setSettlements(settlementsRes.data ?? []);

      if (expList.length > 0) {
        const { data: splitRows } = await supabase
          .from('expense_splits')
          .select('*')
          .in(
            'expense_id',
            expList.map((e) => e.id),
          );
        setSplits(splitRows ?? []);
      } else {
        setSplits([]);
      }
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    setLoading(true);
    void loadGroupData();
  }, [loadGroupData, refreshKey]);

  // Supabase Realtime subscription for live Expenses Feed & Balances
  useEffect(() => {
    if (!groupId) return;

    const channel = supabase
      .channel(`group-live-${groupId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'group_expenses',
          filter: `group_id=eq.${groupId}`,
        },
        () => {
          void loadGroupData();
        },
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'expense_splits',
        },
        () => {
          void loadGroupData();
        },
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'settlements',
          filter: `group_id=eq.${groupId}`,
        },
        () => {
          void loadGroupData();
        },
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'group_members',
          filter: `group_id=eq.${groupId}`,
        },
        () => {
          void loadGroupData();
        },
      )
      .subscribe((status) => {
        setRealtimeLive(status === 'SUBSCRIBED');
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [groupId, loadGroupData]);

  const memberNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of members) {
      map.set(m.userId, m.userId === user?.id ? `${m.displayName} (You)` : m.displayName);
    }
    return map;
  }, [members, user?.id]);

  const getName = (uid: string) => memberNameMap.get(uid) ?? 'Member';

  const { balances, transfers } = useMemo(() => {
    return simplifyGroupDebts(
      members.map((m) => m.userId),
      expenses,
      splits,
      settlements,
    );
  }, [members, expenses, splits, settlements]);

  const splitsByExpense = useMemo(() => {
    const map = new Map<string, ExpenseSplit[]>();
    for (const s of splits) {
      const list = map.get(s.expense_id) ?? [];
      list.push(s);
      map.set(s.expense_id, list);
    }
    return map;
  }, [splits]);

  const totalGroupSpend = useMemo(
    () => expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [expenses],
  );

  const handleMarkSettled = async (fromUserId: string, toUserId: string, amount: number) => {
    if (!groupId) return;
    const key = `${fromUserId}-${toUserId}`;
    setSettlingKey(key);
    try {
      const { error } = await supabase.from('settlements').insert({
        group_id: groupId,
        paid_by: fromUserId,
        paid_to: toUserId,
        amount,
      });
      if (!error) {
        await loadGroupData();
      }
    } finally {
      setSettlingKey(null);
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    const { error } = await supabase.from('group_expenses').delete().eq('id', expenseId);
    if (!error) {
      await loadGroupData();
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-8 text-center text-sm text-slate-400">
        Loading group…
      </div>
    );
  }

  if (!group) {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-8 text-center space-y-3">
        <p className="text-base font-bold text-slate-800">Group not found</p>
        <p className="text-xs text-slate-500">
          You may not have access to this group or the invite link is invalid.
        </p>
        <Link
          to="/app/groups"
          className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold px-4 py-2.5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Groups
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Group Header Card */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/app/groups"
              className="p-2 -ml-1 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold text-slate-900 truncate">{group.name}</h1>
                {realtimeLive && (
                  <span
                    title="Live Supabase Realtime updates"
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700 shrink-0"
                  >
                    <Radio className="w-2.5 h-2.5 animate-pulse" />
                    Live
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {members.length} member{members.length === 1 ? '' : 's'} • Total:{' '}
                <strong className="text-slate-800 tabular-nums">
                  {formatAmount(totalGroupSpend, currencyCode)}
                </strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2.5 shadow-sm shrink-0 transition"
          >
            <Plus className="w-4 h-4" />
            Add Bill
          </button>
        </div>

        {/* Member pills */}
        <div className="flex flex-wrap gap-1.5">
          {members.map((m) => (
            <span
              key={m.userId}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700"
            >
              {m.displayName}
              {m.userId === user?.id ? ' (You)' : ''}
            </span>
          ))}
        </div>

        {/* Invite Share */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">Invite Code</span>
            <span className="font-mono font-bold tracking-widest text-slate-800">
              {group.invite_code}
            </span>
          </div>
          <ShareInviteButton inviteCode={group.invite_code} groupName={group.name} />
        </div>
      </div>

      {/* Sub-tabs: Expenses Feed vs Balances & Settle Up */}
      <div className="grid grid-cols-2 gap-1.5 bg-slate-200/70 p-1 rounded-2xl">
        <button
          type="button"
          onClick={() => setActiveTab('feed')}
          className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-xl transition ${
            activeTab === 'feed'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Receipt className="w-4 h-4 text-emerald-600" />
          Expenses Feed ({expenses.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('balances')}
          className={`flex items-center justify-center gap-1.5 py-2.5 text-xs font-bold rounded-xl transition ${
            activeTab === 'balances'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Scale className="w-4 h-4 text-emerald-600" />
          Balances &amp; Settle Up
          {transfers.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px]">
              {transfers.length}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'feed' ? (
        expenses.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-8 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700">No group bills yet</p>
            <p className="text-xs text-slate-500">
              Add your first shared bill to automatically calculate who owes whom.
            </p>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="mt-2 inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold px-4 py-2.5"
            >
              <Plus className="w-4 h-4" />
              Add Group Expense
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xs divide-y divide-slate-100">
            {expenses.map((exp) => {
              const meta = getCategoryMeta(exp.category);
              const Icon = meta.icon;
              const expSplits = splitsByExpense.get(exp.id) ?? [];
              const myShare = expSplits.find((s) => s.user_id === user?.id);

              return (
                <div key={exp.id} className="p-4 flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${meta.iconBgClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {exp.description}
                      </p>
                      <span className="text-sm font-extrabold text-slate-900 tabular-nums shrink-0">
                        {formatAmount(Number(exp.amount), currencyCode)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Paid by <strong className="text-slate-700">{getName(exp.paid_by)}</strong> •{' '}
                      {formatShortDate(exp.expense_date)}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                          {exp.split_type}
                        </span>
                        {myShare && (
                          <span className="text-[11px] font-semibold text-emerald-700">
                            Your share: {formatAmount(Number(myShare.owed_amount), currencyCode)}
                          </span>
                        )}
                      </div>
                      {exp.paid_by === user?.id && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteExpense(exp.id)}
                          aria-label="Delete group expense"
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        <div className="space-y-4">
          {/* Simplified Debt Transfers */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
              Suggested Settlements (Minimum Cash Flow)
            </h2>

            {transfers.length === 0 ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-emerald-950">All settled up!</p>
                  <p className="text-xs text-emerald-800">
                    Every member in {group.name} has a {formatAmount(0, currencyCode)} net balance.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                {transfers.map((t) => {
                  const key = `${t.fromUserId}-${t.toUserId}`;
                  return (
                    <div
                      key={key}
                      className="bg-white rounded-3xl border border-slate-100 shadow-xs p-4 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 flex items-center flex-wrap gap-1.5">
                          <span className="text-rose-700">{getName(t.fromUserId)}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="text-emerald-700">{getName(t.toUserId)}</span>
                        </p>
                        <p className="text-lg font-extrabold text-slate-900 tabular-nums mt-0.5">
                          {formatAmount(t.amount, currencyCode)}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={settlingKey === key}
                        onClick={() => void handleMarkSettled(t.fromUserId, t.toUserId, t.amount)}
                        className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold px-3.5 py-2.5 shadow-xs shrink-0 transition"
                      >
                        {settlingKey === key ? 'Settling…' : 'Mark Settled'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Net Member Balances */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Member Net Balances
            </h3>
            <div className="divide-y divide-slate-100">
              {balances.map((b) => (
                <div key={b.userId} className="py-2.5 flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-800">{getName(b.userId)}</span>
                  <span
                    className={`font-bold tabular-nums ${
                      b.netBalance > 0.01
                        ? 'text-emerald-700'
                        : b.netBalance < -0.01
                          ? 'text-rose-600'
                          : 'text-slate-400'
                    }`}
                  >
                    {b.netBalance > 0.01
                      ? `+${formatAmount(b.netBalance, currencyCode)}`
                      : b.netBalance < -0.01
                        ? formatAmount(b.netBalance, currencyCode)
                        : formatAmount(0, currencyCode)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Settlement Log */}
          {settlements.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Settlement History
              </h3>
              <div className="divide-y divide-slate-100">
                {settlements.map((s) => (
                  <div key={s.id} className="py-2.5 flex items-center justify-between text-xs">
                    <span className="text-slate-700">
                      <strong>{getName(s.paid_by)}</strong> paid{' '}
                      <strong>{getName(s.paid_to)}</strong>
                    </span>
                    <span className="font-bold text-emerald-700 tabular-nums">
                      {formatAmount(Number(s.amount), currencyCode)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {user && (
        <AddGroupExpenseModal
          open={addOpen}
          onClose={() => setAddOpen(false)}
          groupId={group.id}
          members={members}
          currentUserId={user.id}
          currencyCode={currencyCode}
          onAdded={() => void loadGroupData()}
        />
      )}
    </div>
  );
}
