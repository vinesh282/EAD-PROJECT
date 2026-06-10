import ExcelJS from "exceljs";
import Income from "../models/Income.js";
import { getDateRange } from "../utils/dateFilter.js";
import { convertAmount } from "../utils/currencyRates.js";

/**
 * @desc    Add a new income
 * @route   POST /api/income/add
 * @access  Private
 */
export const addIncome = async (req, res) => {
  try {
    const { description, amount, category, date, currency } = req.body;

    if (!description || !amount || !category || !date) {
      return res.status(400).json({ message: "All fields are required: description, amount, category, date" });
    }
    if (Number(amount) <= 0) {
      return res.status(400).json({ message: "Amount must be greater than 0" });
    }

    const income = new Income({
      user: req.user._id,
      description,
      amount,
      category,
      date,
      currency: currency || req.user.currency || "PKR",
    });

    await income.save();
    res.status(201).json(income);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all incomes for the logged-in user
 * @route   GET /api/income/get
 * @access  Private
 */
export const getAllIncome = async (req, res) => {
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
    
    const total = await Income.countDocuments(filter);
    const incomes = await Income.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);
      
    res.status(200).json({
      incomes,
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
 * @desc    Update an income
 * @route   PUT /api/income/update/:id
 * @access  Private
 */
export const updateIncome = async (req, res) => {
  try {
    const income = await Income.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!income) {
      return res.status(404).json({ message: "Income not found" });
    }

    res.json(income);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete an income
 * @route   DELETE /api/income/delete/:id
 * @access  Private
 */
export const deleteIncome = async (req, res) => {
  try {
    const income = await Income.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!income) {
      return res.status(404).json({ message: "Income not found" });
    }

    res.json({ message: "Income deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Download all incomes as Excel file
 * @route   GET /api/income/download
 * @access  Private
 */
export const downloadIncomeExcel = async (req, res) => {
  try {
    const incomes = await Income.find({ user: req.user._id }).sort({ date: -1 });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Income");

    worksheet.columns = [
      { header: "Description", key: "description", width: 30 },
      { header: "Amount", key: "amount", width: 15 },
      { header: "Category", key: "category", width: 20 },
      { header: "Date", key: "date", width: 20 },
    ];

    // Style header row
    worksheet.getRow(1).font = { bold: true };

    incomes.forEach((income) => {
      worksheet.addRow({
        description: income.description,
        amount: income.amount,
        category: income.category,
        date: new Date(income.date).toISOString().split("T")[0],
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", 'attachment; filename="incomes.xlsx"');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get income overview with date filter
 * @route   GET /api/income/overview
 * @access  Private
 */
export const getIncomeOverview = async (req, res) => {
  try {
    const filter = req.query.filter || "monthly";
    const { start, end } = getDateRange(filter);

    const incomes = await Income.find({
      user: req.user._id,
      date: { $gte: start, $lte: end },
    }).sort({ date: -1 });

    const userCurrency = req.user.currency || "PKR";

    const total = incomes.reduce((sum, inc) => {
      const converted = convertAmount(inc.amount, inc.currency || "PKR", userCurrency);
      return sum + converted;
    }, 0);
    
    const count = incomes.length;
    const average = count > 0 ? total / count : 0;
    const recentTransactions = incomes.slice(0, 3);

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
