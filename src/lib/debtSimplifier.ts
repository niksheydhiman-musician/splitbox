import type { ExpenseSplit, GroupExpense, Settlement } from '../types/database';

export interface SimplifiedTransfer {
  fromUserId: string;
  toUserId: string;
  amount: number;
}

export interface MemberBalanceSummary {
  userId: string;
  /** Positive means this member is owed money; negative means they owe money. */
  netBalance: number;
}

const toPaise = (amount: number): number => Math.round(Number(amount) * 100);
const toRupees = (paise: number): number => Math.round(paise) / 100;

/**
 * Computes net balance per user and simplifies group debts using a greedy
 * minimum-cash-flow matching algorithm in integer paise.
 */
export function simplifyGroupDebts(
  memberIds: string[],
  expenses: Pick<GroupExpense, 'id' | 'paid_by' | 'amount'>[],
  splits: Pick<ExpenseSplit, 'expense_id' | 'user_id' | 'owed_amount'>[],
  settlements: Pick<Settlement, 'paid_by' | 'paid_to' | 'amount'>[],
): {
  balances: MemberBalanceSummary[];
  transfers: SimplifiedTransfer[];
} {
  const netPaise = new Map<string, number>();

  for (const id of memberIds) {
    netPaise.set(id, 0);
  }

  const validExpenseIds = new Set<string>();
  for (const exp of expenses) {
    validExpenseIds.add(exp.id);
    netPaise.set(exp.paid_by, (netPaise.get(exp.paid_by) ?? 0) + toPaise(exp.amount));
  }

  for (const split of splits) {
    if (!validExpenseIds.has(split.expense_id)) continue;
    netPaise.set(split.user_id, (netPaise.get(split.user_id) ?? 0) - toPaise(split.owed_amount));
  }

  for (const st of settlements) {
    const p = toPaise(st.amount);
    netPaise.set(st.paid_by, (netPaise.get(st.paid_by) ?? 0) + p);
    netPaise.set(st.paid_to, (netPaise.get(st.paid_to) ?? 0) - p);
  }

  const balances: MemberBalanceSummary[] = Array.from(netPaise.entries()).map(
    ([userId, paise]) => ({
      userId,
      netBalance: toRupees(paise),
    }),
  );

  const creditors: Array<{ userId: string; paise: number }> = [];
  const debtors: Array<{ userId: string; paise: number }> = [];

  for (const [userId, paise] of netPaise.entries()) {
    // Ignore sub-1-paisa rounding noise
    if (paise >= 1) {
      creditors.push({ userId, paise });
    } else if (paise <= -1) {
      debtors.push({ userId, paise: -paise });
    }
  }

  creditors.sort((a, b) => b.paise - a.paise || a.userId.localeCompare(b.userId));
  debtors.sort((a, b) => b.paise - a.paise || a.userId.localeCompare(b.userId));

  const transfers: SimplifiedTransfer[] = [];
  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const creditor = creditors[ci];
    const debtor = debtors[di];
    const settledPaise = Math.min(creditor.paise, debtor.paise);

    if (settledPaise >= 1) {
      transfers.push({
        fromUserId: debtor.userId,
        toUserId: creditor.userId,
        amount: toRupees(settledPaise),
      });
    }

    creditor.paise -= settledPaise;
    debtor.paise -= settledPaise;

    if (creditor.paise < 1) ci += 1;
    if (debtor.paise < 1) di += 1;
  }

  return { balances, transfers };
}

/**
 * Splits a rupee amount across target user IDs so the sum of owed amounts
 * equals the exact total down to the paisa.
 */
export function computeEqualSplits(
  totalAmount: number,
  userIds: string[],
): Array<{ user_id: string; owed_amount: number }> {
  if (userIds.length === 0) return [];
  const totalPaise = toPaise(totalAmount);
  const baseShare = Math.floor(totalPaise / userIds.length);
  let remainder = totalPaise - baseShare * userIds.length;

  return userIds.map((userId) => {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) remainder -= 1;
    return {
      user_id: userId,
      owed_amount: toRupees(baseShare + extra),
    };
  });
}

export function validateExactSplits(
  totalAmount: number,
  exactByUser: Record<string, number>,
): { valid: boolean; difference: number } {
  const totalPaise = toPaise(totalAmount);
  const sumPaise = Object.values(exactByUser).reduce((acc, val) => acc + toPaise(val || 0), 0);
  return {
    valid: totalPaise > 0 && totalPaise === sumPaise,
    difference: toRupees(totalPaise - sumPaise),
  };
}
