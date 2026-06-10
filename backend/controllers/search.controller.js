import Income from "../models/Income.js";
import Expense from "../models/Expense.js";

/**
 * @desc    Global search across incomes and expenses
 * @route   GET /api/search
 * @access  Private
 */
export const globalSearch = async (req, res) => {
  try {
    const q = req.query.q || "";
    const type = req.query.type || "all";

    if (q.trim().length < 2) {
      return res.status(400).json({ message: "Search query too short. Minimum 2 characters required." });
    }

    const regex = new RegExp(q, "i");
    const filter = { user: req.user._id, description: { $regex: regex } };

    let results = [];
    
    // Search Income
    if (type === "all" || type === "income") {
      const incomes = await Income.find(filter)
        .sort({ date: -1 })
        .limit(5)
        .lean();
      
      const formattedIncomes = incomes.map(inc => ({ ...inc, type: "income" }));
      results = [...results, ...formattedIncomes];
    }

    // Search Expense
    if (type === "all" || type === "expense") {
      const expenses = await Expense.find(filter)
        .sort({ date: -1 })
        .limit(5)
        .lean();
        
      const formattedExpenses = expenses.map(exp => ({ ...exp, type: "expense" }));
      results = [...results, ...formattedExpenses];
    }

    // Sort combined results by date descending
    results.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json({
      results,
      total: results.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
