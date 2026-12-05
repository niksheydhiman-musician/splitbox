import { EXPENSE_CATEGORIES, getCategoryMeta } from '../lib/categories';
import { formatAmount } from '../lib/currency';

export interface CategorySlice {
  category: string;
  total: number;
}

interface CategoryChartProps {
  slices: CategorySlice[];
  totalAmount: number;
  currencyCode?: string;
}

export function CategoryChart({
  slices,
  totalAmount,
  currencyCode = 'INR',
}: CategoryChartProps) {
  const activeSlices = slices
    .filter((s) => s.total > 0)
    .sort((a, b) => b.total - a.total);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-4">
      <div className="flex items-center gap-5">
        <div className="relative w-32 h-32 shrink-0">
          <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="transparent"
              stroke="#f1f5f9"
              strokeWidth="16"
            />
            {totalAmount > 0 &&
              activeSlices.map((slice) => {
                const meta = getCategoryMeta(slice.category);
                const fraction = slice.total / totalAmount;
                const dash = fraction * circumference;
                const gap = circumference - dash;
                const offset = -cumulativeOffset;
                cumulativeOffset += dash;

                return (
                  <circle
                    key={slice.category}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="transparent"
                    stroke={meta.colorHex}
                    strokeWidth="16"
                    strokeDasharray={`${dash} ${gap}`}
                    strokeDashoffset={offset}
                    strokeLinecap="butt"
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Total
            </span>
            <span className="text-sm font-extrabold text-slate-900 tabular-nums leading-tight">
              {formatAmount(totalAmount, currencyCode)}
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          {activeSlices.length === 0 ? (
            <p className="text-xs text-slate-400">No personal expenses logged for this period.</p>
          ) : (
            EXPENSE_CATEGORIES.filter((cat) =>
              activeSlices.some((s) => s.category === cat.name),
            )
              .map((cat) => {
                const match = activeSlices.find((s) => s.category === cat.name)!;
                const pct = totalAmount > 0 ? Math.round((match.total / totalAmount) * 100) : 0;
                return { cat, total: match.total, pct };
              })
              .sort((a, b) => b.total - a.total)
              .slice(0, 5)
              .map(({ cat, total, pct }) => (
                <div key={cat.name} className="space-y-0.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-slate-700 truncate">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: cat.colorHex }}
                      />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <span className="font-semibold text-slate-900 tabular-nums shrink-0 ml-2">
                      {formatAmount(total, currencyCode)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.max(pct, 3)}%`,
                        backgroundColor: cat.colorHex,
                      }}
                    />
                  </div>
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  );
}
