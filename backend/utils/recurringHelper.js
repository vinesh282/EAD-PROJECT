import RecurringTransaction from "../models/RecurringTransaction.js";
import Income from "../models/Income.js";
import Expense from "../models/Expense.js";

/**
 * Calculate the next run date based on frequency.
 * @param {"daily"|"weekly"|"monthly"} frequency
 * @param {Date} fromDate
 * @returns {Date}
 */
export const calculateNextRunDate = (frequency, fromDate) => {
  const date = new Date(fromDate);

  switch (frequency) {
    case "daily":
      date.setDate(date.getDate() + 1);
      break;
    case "weekly":
      date.setDate(date.getDate() + 7);
      break;
    case "monthly":
      date.setMonth(date.getMonth() + 1);
      break;
    default:
      throw new Error(`Unknown frequency: ${frequency}`);
  }

  return date;
};

/**
 * Find all active recurring transactions that are due (nextRunDate <= now),
 * create the corresponding Income / Expense documents, and advance nextRunDate.
 * @returns {Promise<number>} count of processed transactions
 */
export const processRecurringTransactions = async () => {
  const now = new Date();

  const due = await RecurringTransaction.find({
    isActive: true,
    nextRunDate: { $lte: now },
  });

  let count = 0;

  for (const rec of due) {
    try {
      // Create the actual income / expense record
      if (rec.type === "income") {
        await Income.create({
          user:        rec.user,
          description: rec.description,
          amount:      rec.amount,
          category:    rec.category,
          date:        rec.nextRunDate,
        });
      } else {
        await Expense.create({
          user:        rec.user,
          description: rec.description,
          amount:      rec.amount,
          category:    rec.category,
          date:        rec.nextRunDate,
        });
      }

      // Advance the recurring record
      rec.lastRunDate  = now;
      rec.nextRunDate  = calculateNextRunDate(rec.frequency, now);
      await rec.save();

      count++;
    } catch (err) {
      // Log but don't abort the whole batch
      console.error(`Failed to process recurring ${rec._id}:`, err.message);
    }
  }

  return count;
};
