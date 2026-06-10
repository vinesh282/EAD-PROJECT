// ─── Static exchange rates (base: USD) ───────────────────────────────────────
export const EXCHANGE_RATES = {
  USD: 1,
  PKR: 278.50,
  EUR: 0.92,
  GBP: 0.79,
  AED: 3.67,
  SAR: 3.75,
  INR: 83.12,
  CAD: 1.36,
  AUD: 1.53,
};

// ─── Supported currencies list ────────────────────────────────────────────────
export const SUPPORTED_CURRENCIES = [
  { code: "PKR", name: "Pakistani Rupee",  symbol: "Rs." },
  { code: "USD", name: "US Dollar",         symbol: "$"   },
  { code: "EUR", name: "Euro",              symbol: "€"   },
  { code: "GBP", name: "British Pound",     symbol: "£"   },
  { code: "AED", name: "UAE Dirham",        symbol: "AED" },
  { code: "SAR", name: "Saudi Riyal",       symbol: "SAR" },
  { code: "INR", name: "Indian Rupee",      symbol: "₹"   },
  { code: "CAD", name: "Canadian Dollar",   symbol: "CA$" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$"  },
];

// ─── Symbol lookup ────────────────────────────────────────────────────────────
export const getCurrencySymbol = (code) => {
  const found = SUPPORTED_CURRENCIES.find((c) => c.code === code);
  return found ? found.symbol : code;
};

// ─── Conversion helper ────────────────────────────────────────────────────────
/**
 * Convert an amount from one currency to another.
 * Strategy: amount → USD → target currency.
 * @param {number} amount
 * @param {string} fromCurrency  e.g. "PKR"
 * @param {string} toCurrency    e.g. "USD"
 * @returns {number} converted amount rounded to 2 dp
 */
export const convertAmount = (amount, fromCurrency, toCurrency) => {
  if (fromCurrency === toCurrency) return parseFloat(amount.toFixed(2));

  const fromRate = EXCHANGE_RATES[fromCurrency] ?? 1;
  const toRate   = EXCHANGE_RATES[toCurrency]   ?? 1;

  const inUSD = amount / fromRate;
  const converted = inUSD * toRate;
  return parseFloat(converted.toFixed(2));
};
