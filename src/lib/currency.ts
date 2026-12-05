export interface CurrencyOption {
  code: string;
  symbol: string;
  locale: string;
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'INR', symbol: '₹', locale: 'en-IN' },
  { code: 'USD', symbol: '$', locale: 'en-US' },
  { code: 'EUR', symbol: '€', locale: 'en-IE' },
  { code: 'GBP', symbol: '£', locale: 'en-GB' },
  { code: 'AED', symbol: 'د.إ', locale: 'en-AE' },
  { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
  { code: 'SGD', symbol: 'S$', locale: 'en-SG' },
  { code: 'AUD', symbol: 'A$', locale: 'en-AU' },
  { code: 'CAD', symbol: 'C$', locale: 'en-CA' },
  { code: 'KRW', symbol: '₩', locale: 'ko-KR' },
  { code: 'THB', symbol: '฿', locale: 'th-TH' },
  { code: 'TRY', symbol: '₺', locale: 'tr-TR' },
];

const BY_CODE = new Map<string, CurrencyOption>(
  CURRENCIES.map((c) => [c.code.toUpperCase(), c]),
);

const BY_SYMBOL = new Map<string, CurrencyOption>(
  CURRENCIES.map((c) => [c.symbol, c]),
);

export function resolveCurrency(currencyCodeOrSymbol?: string | null): CurrencyOption {
  const raw = currencyCodeOrSymbol?.trim();
  if (!raw) return CURRENCIES[0];

  return (
    BY_CODE.get(raw.toUpperCase()) ??
    BY_SYMBOL.get(raw) ??
    CURRENCIES[0]
  );
}

export function normalizeCurrencyCode(currencyCodeOrSymbol?: string | null): string {
  return resolveCurrency(currencyCodeOrSymbol).code;
}

export function getCurrencySymbol(currencyCode = 'INR'): string {
  return resolveCurrency(currencyCode).symbol;
}

/**
 * Formats an amount with the exact currency symbol prefix (never a 3-letter ISO code).
 * Omits decimals when .00 (e.g. ₹15,000) and keeps 2 decimals when non-zero (e.g. ₹250.50).
 */
export function formatAmount(amount: number, currencyCode = 'INR'): string {
  const { symbol, locale } = resolveCurrency(currencyCode);
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const roundedPaise = Math.round(Math.abs(safeAmount) * 100);
  const hasDecimals = roundedPaise % 100 !== 0;

  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(roundedPaise / 100);

  const sign = safeAmount < 0 ? '-' : '';
  return `${sign}${symbol}${formatted}`;
}
