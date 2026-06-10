import Income from "../models/Income.js";
import Expense from "../models/Expense.js";
import { convertAmount } from "../utils/currencyRates.js";

/**
 * @desc    Get dashboard overview for the current month
 * @route   GET /api/dashboard
 * @access  Private
 */
export const getDashboardOverview = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Current month boundaries
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // Fetch current month data
    const monthlyIncomes = await Income.find({
      user: userId,
      date: { $gte: monthStart, $lte: monthEnd },
    });

    const monthlyExpenses = await Expense.find({
      user: userId,
      date: { $gte: monthStart, $lte: monthEnd },
    });

    const userCurrency = req.user.currency || "PKR";

    // Calculate totals for current month
    const totalIncome = monthlyIncomes.reduce((sum, inc) => {
      return sum + convertAmount(inc.amount, inc.currency || "PKR", userCurrency);
    }, 0);
    const totalExpense = monthlyExpenses.reduce((sum, exp) => {
      return sum + convertAmount(exp.amount, exp.currency || "PKR", userCurrency);
    }, 0);

    // All-time totals for balance
    const allIncomes = await Income.find({ user: userId });
    const allExpenses = await Expense.find({ user: userId });

    const allTimeIncome = allIncomes.reduce((sum, inc) => {
      return sum + convertAmount(inc.amount, inc.currency || "PKR", userCurrency);
    }, 0);
    const allTimeExpense = allExpenses.reduce((sum, exp) => {
      return sum + convertAmount(exp.amount, exp.currency || "PKR", userCurrency);
    }, 0);
    const totalBalance = allTimeIncome - allTimeExpense;

    // Savings rate: (income - expense) / income * 100
    const savingsRate =
      totalIncome > 0
        ? parseFloat((((totalIncome - totalExpense) / totalIncome) * 100).toFixed(2))
        : 0;

    // Recent transactions: merge income + expense, last 5, sort by date desc
    const recentIncomes = monthlyIncomes.map((inc) => ({
      _id: inc._id,
      description: inc.description,
      amount: convertAmount(inc.amount, inc.currency || "PKR", userCurrency),
      category: inc.category,
      date: inc.date,
      type: "income",
      currency: userCurrency,
    }));

    const recentExpenses = monthlyExpenses.map((exp) => ({
      _id: exp._id,
      description: exp.description,
      amount: convertAmount(exp.amount, exp.currency || "PKR", userCurrency),
      category: exp.category,
      date: exp.date,
      type: "expense",
      currency: userCurrency,
    }));

    const recentTransactions = [...recentIncomes, ...recentExpenses]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    // Category breakdown: group expenses by category, sum amounts, top 5
    const categoryMap = {};
    monthlyExpenses.forEach((exp) => {
      const convertedAmt = convertAmount(exp.amount, exp.currency || "PKR", userCurrency);
      if (categoryMap[exp.category]) {
        categoryMap[exp.category] += convertedAmt;
      } else {
        categoryMap[exp.category] = convertedAmt;
      }
    });

    const expenseByCategory = Object.entries(categoryMap)
      .map(([category, amount]) => ({ category, total: parseFloat(amount.toFixed(2)) }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    res.json({
      totalIncome: parseFloat(totalIncome.toFixed(2)),
      totalExpense: parseFloat(totalExpense.toFixed(2)),
      totalBalance: parseFloat(totalBalance.toFixed(2)),
      savingsRate,
      recentTransactions,
      expenseByCategory,
      userCurrency,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
