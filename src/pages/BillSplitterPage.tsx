import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Plus,
  Share2,
  Trash2,
  UserPlus,
  Users,
  Sparkles,
} from 'lucide-react';
import { PublicShell } from '../components/PublicShell';
import { BILL_SPLITTER_FAQS } from '../data/faqs';
import { CURRENCIES, formatAmount } from '../lib/currency';
import {
  computeSplitterSummary,
  decodeSplitterState,
  DEFAULT_SPLITTER_STATE,
  encodeSplitterState,
  type SplitterExpenseInput,
  type SplitterState,
} from '../lib/billSplitterShare';

export function BillSplitterPage() {
  const [state, setState] = useState<SplitterState>(DEFAULT_SPLITTER_STATE);
  const [newMember, setNewMember] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#state=')) {
      const decoded = decodeSplitterState(hash.slice('#state='.length));
      if (decoded) {
        setState(decoded);
      }
    }
  }, []);

  const summary = useMemo(() => computeSplitterSummary(state), [state]);
  const encodedState = useMemo(() => encodeSplitterState(state), [state]);
  const importAppHref = `/app/groups#import=${encodedState}`;

  const handleAddMember = () => {
    const trimmed = newMember.trim();
    if (!trimmed || state.members.includes(trimmed)) return;
    setState((prev) => ({
      ...prev,
      members: [...prev.members, trimmed],
    }));
    setNewMember('');
  };

  const handleRemoveMember = (name: string) => {
    if (state.members.length <= 2) return;
    setState((prev) => {
      const nextMembers = prev.members.filter((m) => m !== name);
      return {
        ...prev,
        members: nextMembers,
        expenses: prev.expenses.map((exp) => {
          const nextShares = { ...exp.exactShares };
          delete nextShares[name];
          return {
            ...exp,
            paidBy: nextMembers.includes(exp.paidBy) ? exp.paidBy : nextMembers[0],
            exactShares: nextShares,
          };
        }),
      };
    });
  };

  const handleAddExpense = () => {
    const id = `exp-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      expenses: [
        ...prev.expenses,
        {
          id,
          description: `Expense ${prev.expenses.length + 1}`,
          amount: 500,
          paidBy: prev.members[0],
          splitMode: 'equal',
          exactShares: {},
        },
      ],
    }));
  };

  const updateExpense = (id: string, patch: Partial<SplitterExpenseInput>) => {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((exp) => (exp.id === id ? { ...exp, ...patch } : exp)),
    }));
  };

  const removeExpense = (id: string) => {
    if (state.expenses.length <= 1) return;
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((exp) => exp.id !== id),
    }));
  };

  const handleSaveAndShare = async () => {
    const shareUrl = `${window.location.origin}/tools/bill-splitter#state=${encodedState}`;
    window.history.replaceState(null, '', `#state=${encodedState}`);
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <PublicShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-600 flex items-center gap-2">
          <Link to="/" className="hover:text-brand-700">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span>Tools</span>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900">Bill Splitter</span>
        </nav>

        <header className="space-y-3 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-brand-900 px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-brand-700" />
            100% Client-Side • Zero Sign-Up Needed
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Free Online Bill Splitter &amp; Settlement Calculator
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Split group bills equally or by exact ₹ shares, see minimum transfers instantly, and
            share a private URL where every number stays in your link hash—nothing is sent to our
            servers.
          </p>
        </header>

        {/* Interactive Calculator */}
        <section aria-label="Bill splitter calculator" className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            {/* Group Name & Currency */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="splitter-group-name" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Trip or Group Name
                  </label>
                  <input
                    id="splitter-group-name"
                    type="text"
                    maxLength={50}
                    value={state.groupName}
                    onChange={(e) => setState((p) => ({ ...p, groupName: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:border-brand-700"
                  />
                </div>
                <div>
                  <label htmlFor="splitter-currency" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Currency
                  </label>
                  <select
                    id="splitter-currency"
                    value={state.currency}
                    onChange={(e) => setState((p) => ({ ...p, currency: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:border-brand-700"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.symbol} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* People */}
              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Participants ({state.members.length})
                </span>
                <div className="flex flex-wrap gap-2">
                  {state.members.map((member) => (
                    <span
                      key={member}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-brand-900"
                    >
                      {member}
                      {state.members.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(member)}
                          aria-label={`Remove ${member}`}
                          className="text-brand-700 hover:text-rose-700 font-extrabold ml-0.5"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMember}
                    onChange={(e) => setNewMember(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddMember();
                      }
                    }}
                    placeholder="Add friend name (e.g. Meera)"
                    aria-label="Add participant name"
                    className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:bg-white focus:border-brand-700"
                  />
                  <button
                    type="button"
                    onClick={handleAddMember}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2 shrink-0"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add Person
                  </button>
                </div>
              </div>
            </div>

            {/* Expenses */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900">Bills &amp; Expenses</h2>
                <button
                  type="button"
                  onClick={handleAddExpense}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-bold px-3.5 py-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Expense
                </button>
              </div>

              {state.expenses.map((exp, idx) => (
                <div
                  key={exp.id}
                  className="bg-white rounded-3xl border border-slate-200 p-4 shadow-xs space-y-3"
                >
                  <div className="grid gap-3 sm:grid-cols-12 items-end">
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Description #{idx + 1}
                      </label>
                      <input
                        type="text"
                        value={exp.description}
                        onChange={(e) => updateExpense(exp.id, { description: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Amount
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={exp.amount || ''}
                        onChange={(e) =>
                          updateExpense(exp.id, {
                            amount: Number.parseFloat(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-bold tabular-nums text-slate-900"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Paid By
                      </label>
                      <select
                        value={exp.paidBy}
                        onChange={(e) => updateExpense(exp.id, { paidBy: e.target.value })}
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900"
                      >
                        {state.members.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-1 flex justify-end">
                      {state.expenses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeExpense(exp.id)}
                          aria-label={`Delete ${exp.description}`}
                          className="p-2 rounded-xl text-slate-500 hover:text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs font-bold text-slate-600">Split mode:</span>
                    <button
                      type="button"
                      onClick={() => updateExpense(exp.id, { splitMode: 'equal' })}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                        exp.splitMode === 'equal'
                          ? 'bg-brand-700 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      Equal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const equalShare =
                          Math.round((exp.amount / state.members.length) * 100) / 100;
                        const seeded: Record<string, number> = {};
                        state.members.forEach((m, i) => {
                          seeded[m] =
                            i === 0
                              ? Math.round(
                                  (exp.amount - equalShare * (state.members.length - 1)) * 100,
                                ) / 100
                              : equalShare;
                        });
                        updateExpense(exp.id, {
                          splitMode: 'unequal',
                          exactShares: Object.keys(exp.exactShares).length ? exp.exactShares : seeded,
                        });
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                        exp.splitMode === 'unequal'
                          ? 'bg-brand-700 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      Unequal (Exact)
                    </button>
                  </div>

                  {exp.splitMode === 'unequal' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
                      {state.members.map((member) => (
                        <div key={member}>
                          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                            {member} share
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={exp.exactShares[member] ?? 0}
                            onChange={(e) =>
                              updateExpense(exp.id, {
                                exactShares: {
                                  ...exp.exactShares,
                                  [member]: Number.parseFloat(e.target.value) || 0,
                                },
                              })
                            }
                            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-sm font-semibold tabular-nums text-slate-900"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {summary.validationErrors[exp.id] && (
                    <p className="text-xs font-semibold text-rose-700">
                      {summary.validationErrors[exp.id]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Live Settlement Output */}
          <aside className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl bg-brand-900 text-white p-6 space-y-5 shadow-lg">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                  {state.groupName} • Total Spend
                </p>
                <p className="text-3xl font-extrabold tabular-nums mt-1">
                  {formatAmount(summary.totalSpend, state.currency)}
                </p>
              </div>

              <div className="space-y-2 border-t border-white/15 pt-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                  Minimum Transfers to Settle
                </h2>
                {summary.transfers.length === 0 ? (
                  <p className="text-sm text-emerald-100">Everyone is settled up!</p>
                ) : (
                  <ul className="space-y-2">
                    {summary.transfers.map((tr) => (
                      <li
                        key={`${tr.fromUserId}-${tr.toUserId}`}
                        className="rounded-2xl bg-white/10 px-4 py-3 flex items-center justify-between gap-2 text-sm"
                      >
                        <span>
                          <strong className="font-bold">{tr.fromUserId}</strong> pays{' '}
                          <strong className="font-bold">{tr.toUserId}</strong>
                        </span>
                        <span className="font-extrabold tabular-nums text-emerald-200">
                          {formatAmount(tr.amount, state.currency)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-2 border-t border-white/15 pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                  Net Balances
                </h3>
                <ul className="grid grid-cols-2 gap-2 text-xs">
                  {summary.balances.map((b) => (
                    <li
                      key={b.userId}
                      className="rounded-xl bg-white/10 px-3 py-2 flex items-center justify-between gap-1"
                    >
                      <span className="font-semibold truncate">{b.userId}</span>
                      <span
                        className={`font-extrabold tabular-nums ${
                          b.netBalance > 0
                            ? 'text-emerald-300'
                            : b.netBalance < 0
                              ? 'text-rose-200'
                              : 'text-slate-200'
                        }`}
                      >
                        {b.netBalance >= 0 ? '+' : ''}
                        {formatAmount(b.netBalance, state.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => void handleSaveAndShare()}
                  className="w-full rounded-2xl bg-white text-brand-900 hover:bg-emerald-50 font-bold text-sm py-3 px-4 flex items-center justify-center gap-2 transition"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-brand-700" />
                      Link Copied (State Stored in URL Hash)
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-brand-700" />
                      Save &amp; Share via Link
                    </>
                  )}
                </button>

                <Link
                  to={importAppHref}
                  className="w-full rounded-2xl bg-brand-700 hover:bg-brand-600 border border-emerald-400/30 text-white font-bold text-sm py-3 px-4 flex items-center justify-center gap-2 transition"
                >
                  <Users className="w-4 h-4" />
                  Import into Splitbux App
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </aside>
        </section>

        {/* Explanatory Content & How-To */}
        <section className="grid gap-6 md:grid-cols-2 pt-4 border-t border-slate-200">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-xl font-extrabold text-slate-900">How to use the Bill Splitter</h2>
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
              <li>Add everyone sharing the trip, dinner, or flat expenses.</li>
              <li>Enter each bill, choose who paid, and select Equal or Unequal (Exact) shares.</li>
              <li>Read the simplified Minimum Transfers list to settle in the fewest UPI payments.</li>
              <li>
                Tap <strong>Save &amp; Share via Link</strong> to put the calculation inside a
                client-only URL hash, or import straight into <Link to="/app" className="font-semibold text-brand-700 underline">Splitbux App</Link>.
              </li>
            </ol>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-xl font-extrabold text-slate-900">Why minimum transfers matter</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Pairwise settling forces friends to send dozens of tiny payments back and forth. By
              summing each person&apos;s paid total minus their owed share in integer paise,
              Splitbux eliminates circular debts and reduces settlement clutter—ideal for Goa trips,
              flatmates, and office lunches.
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              Want full live sync and WhatsApp group invites? Read our{' '}
              <Link to="/blog/minimum-transfers-debt-simplification-explained" className="font-semibold text-brand-700 underline">
                debt simplification guide
              </Link>{' '}
              or <Link to="/app" className="font-semibold text-brand-700 underline">launch Splitbux</Link>.
            </p>
          </div>
        </section>

        {/* Visible FAQs matching FAQPage JSON-LD */}
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {BILL_SPLITTER_FAQS.map((faq) => (
              <div key={faq.question} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
                <h3 className="text-base font-bold text-slate-900">{faq.question}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
