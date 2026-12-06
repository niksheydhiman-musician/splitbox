import { computeEqualSplits, simplifyGroupDebts } from './debtSimplifier';

export interface SplitterExpenseInput {
  id: string;
  description: string;
  amount: number;
  paidBy: string;
  splitMode: 'equal' | 'unequal';
  exactShares: Record<string, number>;
}

export interface SplitterState {
  groupName: string;
  currency: string;
  members: string[];
  expenses: SplitterExpenseInput[];
}

export const DEFAULT_SPLITTER_STATE: SplitterState = {
  groupName: 'Goa Weekend',
  currency: 'INR',
  members: ['Aarav', 'Priya', 'Rohan'],
  expenses: [
    {
      id: 'exp-1',
      description: 'Beach Villa Stay',
      amount: 6000,
      paidBy: 'Aarav',
      splitMode: 'equal',
      exactShares: {},
    },
    {
      id: 'exp-2',
      description: 'Dinner & Cab',
      amount: 2400,
      paidBy: 'Priya',
      splitMode: 'equal',
      exactShares: {},
    },
  ],
};

function toBase64Url(utf8: string): string {
  const bytes = new TextEncoder().encode(utf8);
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeSplitterState(state: SplitterState): string {
  return toBase64Url(JSON.stringify(state));
}

export function decodeSplitterState(encoded: string): SplitterState | null {
  try {
    const parsed = JSON.parse(fromBase64Url(encoded)) as Partial<SplitterState>;
    if (!parsed || !Array.isArray(parsed.members) || !Array.isArray(parsed.expenses)) {
      return null;
    }
    const members = parsed.members
      .map((m) => String(m).trim())
      .filter(Boolean)
      .slice(0, 20);
    if (members.length < 2) return null;

    const expenses: SplitterExpenseInput[] = parsed.expenses
      .map((exp, idx) => ({
        id: typeof exp.id === 'string' && exp.id ? exp.id : `exp-${idx + 1}`,
        description: typeof exp.description === 'string' ? exp.description : 'Shared expense',
        amount: Number(exp.amount) > 0 ? Math.round(Number(exp.amount) * 100) / 100 : 0,
        paidBy: members.includes(String(exp.paidBy)) ? String(exp.paidBy) : members[0],
        splitMode: exp.splitMode === 'unequal' ? ('unequal' as const) : ('equal' as const),
        exactShares:
          exp.exactShares && typeof exp.exactShares === 'object' ? exp.exactShares : {},
      }))
      .filter((e) => e.amount > 0);

    return {
      groupName: typeof parsed.groupName === 'string' && parsed.groupName.trim()
        ? parsed.groupName.trim()
        : 'Shared Split',
      currency: typeof parsed.currency === 'string' && parsed.currency.trim()
        ? parsed.currency.trim()
        : 'INR',
      members,
      expenses,
    };
  } catch {
    return null;
  }
}

export function computeSplitterSummary(state: SplitterState) {
  const validExpenses = state.expenses.filter((e) => e.amount > 0 && state.members.includes(e.paidBy));
  const splits: Array<{ expense_id: string; user_id: string; owed_amount: number }> = [];
  const validationErrors: Record<string, string> = {};

  for (const exp of validExpenses) {
    if (exp.splitMode === 'equal') {
      const equal = computeEqualSplits(exp.amount, state.members);
      for (const s of equal) {
        splits.push({ expense_id: exp.id, user_id: s.user_id, owed_amount: s.owed_amount });
      }
    } else {
      const sumPaise = state.members.reduce(
        (acc, member) => acc + Math.round((Number(exp.exactShares[member]) || 0) * 100),
        0,
      );
      const totalPaise = Math.round(exp.amount * 100);
      if (sumPaise !== totalPaise) {
        validationErrors[exp.id] = `Exact shares must sum to ${exp.amount.toFixed(2)} (currently ${(sumPaise / 100).toFixed(2)}).`;
      }
      for (const member of state.members) {
        const share = Math.round((Number(exp.exactShares[member]) || 0) * 100) / 100;
        if (share > 0) {
          splits.push({ expense_id: exp.id, user_id: member, owed_amount: share });
        }
      }
    }
  }

  const result = simplifyGroupDebts(
    state.members,
    validExpenses.map((e) => ({ id: e.id, paid_by: e.paidBy, amount: e.amount })),
    splits,
    [],
  );

  const totalSpend = validExpenses.reduce((sum, e) => sum + e.amount, 0);

  return {
    totalSpend,
    balances: result.balances,
    transfers: result.transfers,
    validationErrors,
  };
}
