import { CURRENCIES, normalizeCurrencyCode } from '../lib/currency';

interface CurrencySelectorProps {
  value?: string | null;
  onChange: (currencyCode: string) => void;
  disabled?: boolean;
}

export function CurrencySelector({
  value,
  onChange,
  disabled = false,
}: CurrencySelectorProps) {
  const activeCode = normalizeCurrencyCode(value);

  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Currency">
      {CURRENCIES.map((item) => {
        const selected = item.code === activeCode;
        return (
          <button
            key={item.code}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(item.code)}
            className={`min-w-[2.6rem] px-3 py-1.5 rounded-full text-sm font-bold border transition ${
              selected
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-white'
            } disabled:opacity-50`}
          >
            {item.symbol}
          </button>
        );
      })}
    </div>
  );
}
