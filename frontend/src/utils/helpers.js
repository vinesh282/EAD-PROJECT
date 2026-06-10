import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";

/**
 * Returns { start, end } Date objects for a given filter string.
 */
export const getDateRange = (filter) => {
  const now = new Date();
  switch (filter) {
    case "today":
      return { start: startOfDay(now), end: endOfDay(now) };
    case "weekly":
      return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
    case "yearly":
      return { start: startOfYear(now), end: endOfYear(now) };
    case "monthly":
    default:
      return { start: startOfMonth(now), end: endOfMonth(now) };
  }
};

/**
 * Formats a number as a currency string with a given symbol.
 */
export const formatCurrency = (amount, symbol = "Rs.") => {
  if (amount === null || amount === undefined) return `${symbol} 0`;
  const num = Number(amount);
  return `${symbol} ${num.toLocaleString("en-PK", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

/**
 * Returns initials from a full name string (up to 2 chars).
 */
export const getInitials = (name) => {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/**
 * Calculates savings rate as a percentage string.
 */
export const calculateSavingsRate = (income, expense) => {
  const inc = Number(income) || 0;
  const exp = Number(expense) || 0;
  if (inc === 0) return "0%";
  const rate = ((inc - exp) / inc) * 100;
  return `${Math.max(0, rate).toFixed(1)}%`;
};
