import Budget from "../models/Budget.js";
import Expense from "../models/Expense.js";

// ─── helpers ───────────────────────────────────────────────────────────────

/**
 * Sum all expenses for a given user/category within a calendar month.
 */
const calcAmountSpent = async (userId, category, month, year) => {
  const start = new Date(year, month - 1, 1);          // first day of month
  const end   = new Date(year, month, 0, 23, 59, 59);  // last day of month

  const result = await Expense.aggregate([
    {
      $match: {
        user: userId,
        category,
        date: { $gte: start, $lte: end },
      },
    },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  return result.length ? result[0].total : 0;
};

/**
 * Derive status/percentage/remaining from raw numbers.
 */
const enrichBudget = (budget, amountSpent) => {
  const percentage = ((amountSpent / budget.amount) * 100).toFixed(1);
  const pct        = parseFloat(percentage);
  const status     = pct >= 100 ? "exceeded" : pct >= 80 ? "warning" : "safe";
  const remaining  = budget.amount - amountSpent;

  return {
    ...budget.toObject(),
    amountSpent,
    percentage,
    status,
    remaining,
  };
};

// ─── controllers ───────────────────────────────────────────────────────────

/**
 * POST /api/budget/set
 * Create or update a monthly budget for a category.
 */
export const setBudget = async (req, res) => {
  try {
    const { category, amount, month, year } = req.body;

    if (!category || !amount || !month || !year) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (Number(amount) <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, category, month: Number(month), year: Number(year) },
      { amount: Number(amount) },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({ budget });
  } catch (err) {
    console.error("setBudget error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

/**
 * GET /api/budget/get?month=6&year=2026
 * Return all budgets for the user in the given month, enriched with spend data.
 */
export const getBudgets = async (req, res) => {
  try {
    const now   = new Date();
    const month = Number(req.query.month) || now.getMonth() + 1;
    const year  = Number(req.query.year)  || now.getFullYear();

    const budgets = await Budget.find({ user: req.user._id, month, year });

    const enriched = await Promise.all(
      budgets.map(async (b) => {
        const amountSpent = await calcAmountSpent(req.user._id, b.category, month, year);
        return enrichBudget(b, amountSpent);
      })
    );

    return res.status(200).json({ budgets: enriched });
  } catch (err) {
    console.error("getBudgets error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

/**
 * DELETE /api/budget/delete/:id
 */
export const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    return res.status(200).json({ message: "Budget deleted" });
  } catch (err) {
    console.error("deleteBudget error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

/**
 * GET /api/budget/alerts
 * Return budgets at ≥80 % usage for the current month.
 */
export const getBudgetAlerts = async (req, res) => {
  try {
    const now   = new Date();
    const month = now.getMonth() + 1;
    const year  = now.getFullYear();

    const budgets = await Budget.find({ user: req.user._id, month, year });

    const enriched = await Promise.all(
      budgets.map(async (b) => {
        const amountSpent = await calcAmountSpent(req.user._id, b.category, month, year);
        return enrichBudget(b, amountSpent);
      })
    );

    const alerts = enriched
      .filter((b) => parseFloat(b.percentage) >= 80)
      .map((b) => {
        const pct = parseFloat(b.percentage);
        let message;
        if (b.status === "exceeded") {
          const over = Math.abs(b.remaining).toLocaleString("en-PK");
          message = `You have exceeded your ${b.category} budget by Rs. ${over}`;
        } else {
          message = `You have used ${b.percentage}% of your ${b.category} budget`;
        }

        return {
          category:     b.category,
          budgetAmount: b.amount,
          amountSpent:  b.amountSpent,
          percentage:   b.percentage,
          status:       b.status,
          message,
        };
      });

    return res.status(200).json({ alerts });
  } catch (err) {
    console.error("getBudgetAlerts error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};
