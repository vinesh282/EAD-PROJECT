import ExcelJS from "exceljs";
import Expense from "../models/Expense.js";
import { getDateRange } from "../utils/dateFilter.js";
import { convertAmount } from "../utils/currencyRates.js";
import { createBudgetNotifications } from "../utils/notificationHelper.js";

/**
 * @desc    Add a new expense
 * @route   POST /api/expense/add
 * @access  Private
 */
export const addExpense = async (req, res) => {
  try {
    const { description, amount, category, date, currency } = req.body;

    if (!description || !amount || !category || !date) {
      return res.status(400).json({ message: "All fields are required: description, amount, category, date" });
    }
    if (Number(amount) <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const expense = new Expense({
      user: req.user._id,
      description,
      amount,
      category,
      date,
      currency: currency || req.user.currency || "PKR",
    });

    await expense.save();

    // Trigger budget notification check asynchronously
    createBudgetNotifications(req.user._id).catch(err => 
      console.error("Budget notification error:", err)
    );

    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all expenses for the logged-in user
 * @route   GET /api/expense/get
 * @access  Private
 */
export const getAllExpense = async (req, res) => {
  try {
    const { search, category, minAmount, maxAmount, startDate, endDate, sortBy, page, limit } = req.query;
    
    const filter = { user: req.user._id };
    
    if (search) {
      filter.description = { $regex: search, $options: "i" };
    }
    if (category) {
      filter.category = category;
    }
    if (minAmount || maxAmount) {
      filter.amount = {};
      if (minAmount) filter.amount.$gte = Number(minAmount);
      if (maxAmount) filter.amount.$lte = Number(maxAmount);
    }
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    
    let sortObj = { date: -1 };
    if (sortBy === "oldest") sortObj = { date: 1 };
    else if (sortBy === "highest") sortObj = { amount: -1 };
    else if (sortBy === "lowest") sortObj = { amount: 1 };
    
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;
    
    const total = await Expense.countDocuments(filter);
    const expenses = await Expense.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);
      
    res.status(200).json({
      expenses,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
        hasMore: pageNum < Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update an expense
 * @route   PUT /api/expense/update/:id
 * @access  Private
 */
export const updateExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete an expense
 * @route   DELETE /api/expense/delete/:id
 * @access  Private
 */
export const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }

    res.json({ message: "Expense deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Download all expenses as Excel file
 * @route   GET /api/expense/download
 * @access  Private
 */
export const downloadExpenseExcel = async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user._id }).sort({ date: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Expenses");

    worksheet.columns = [
      { header: "Description", key: "description", width: 30 },
      { header: "Amount", key: "amount", width: 15 },
      { header: "Category", key: "category", width: 20 },
      { header: "Date", key: "date", width: 20 },
    ];

    // Style header row
    worksheet.getRow(1).font = { bold: true };

    expenses.forEach((expense) => {
      worksheet.addRow({
        description: expense.description,
        amount: expense.amount,
        category: expense.category,
        date: new Date(expense.date).toISOString().split("T")[0],
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", 'attachment; filename="expenses.xlsx"');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get expense overview with date filter
 * @route   GET /api/expense/overview
 * @access  Private
 */
export const getExpenseOverview = async (req, res) => {
  try {
    const filter = req.query.filter || "monthly";
    const { start, end } = getDateRange(filter);

    const expenses = await Expense.find({
      user: req.user._id,
      date: { $gte: start, $lte: end },
    }).sort({ date: -1 });

    const userCurrency = req.user.currency || "PKR";

    const total = expenses.reduce((sum, exp) => {
      const converted = convertAmount(exp.amount, exp.currency || "PKR", userCurrency);
      return sum + converted;
    }, 0);
    
    const count = expenses.length;
    const average = count > 0 ? total / count : 0;
    const recentTransactions = expenses.slice(0, 3);

    res.json({
      total: parseFloat(total.toFixed(2)),
      average: parseFloat(average.toFixed(2)),
      count,
      recentTransactions,
      userCurrency,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
