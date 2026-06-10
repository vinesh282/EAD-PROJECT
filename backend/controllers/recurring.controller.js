import RecurringTransaction from "../models/RecurringTransaction.js";
import {
  calculateNextRunDate,
  processRecurringTransactions,
} from "../utils/recurringHelper.js";
import { createNotification } from "../utils/notificationHelper.js";

// ─── createRecurring ──────────────────────────────────────────────────────
export const createRecurring = async (req, res) => {
  try {
    const { type, description, amount, category, frequency, startDate } =
      req.body;

    if (!type || !description || !amount || !category || !frequency || !startDate) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const start       = new Date(startDate);
    const nextRunDate = calculateNextRunDate(frequency, start);

    const recurring = await RecurringTransaction.create({
      user: req.user._id,
      type,
      description,
      amount:      Number(amount),
      category,
      frequency,
      startDate:   start,
      nextRunDate,
    });

    return res.status(201).json({ recurring });
  } catch (err) {
    console.error("createRecurring error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

// ─── getRecurringTransactions ─────────────────────────────────────────────
export const getRecurringTransactions = async (req, res) => {
  try {
    const recurringTransactions = await RecurringTransaction.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({ recurringTransactions });
  } catch (err) {
    console.error("getRecurringTransactions error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

// ─── updateRecurring ──────────────────────────────────────────────────────
export const updateRecurring = async (req, res) => {
  try {
    const { description, amount, category, frequency, isActive } = req.body;

    // Build update payload
    const updateFields = {};
    if (description !== undefined) updateFields.description = description;
    if (amount      !== undefined) updateFields.amount      = Number(amount);
    if (category    !== undefined) updateFields.category    = category;
    if (isActive    !== undefined) updateFields.isActive    = isActive;

    // Re-calculate nextRunDate if frequency changed
    if (frequency !== undefined) {
      updateFields.frequency    = frequency;
      updateFields.nextRunDate  = calculateNextRunDate(frequency, new Date());
    }

    const recurring = await RecurringTransaction.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updateFields,
      { new: true, runValidators: true }
    );

    if (!recurring) {
      return res.status(404).json({ message: "Recurring transaction not found" });
    }

    return res.status(200).json({ recurring });
  } catch (err) {
    console.error("updateRecurring error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

// ─── deleteRecurring ──────────────────────────────────────────────────────
export const deleteRecurring = async (req, res) => {
  try {
    const recurring = await RecurringTransaction.findOneAndDelete({
      _id:  req.params.id,
      user: req.user._id,
    });

    if (!recurring) {
      return res.status(404).json({ message: "Recurring transaction not found" });
    }

    return res.status(200).json({ message: "Recurring transaction deleted" });
  } catch (err) {
    console.error("deleteRecurring error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

// ─── toggleRecurring ──────────────────────────────────────────────────────
export const toggleRecurring = async (req, res) => {
  try {
    const recurring = await RecurringTransaction.findOne({
      _id:  req.params.id,
      user: req.user._id,
    });

    if (!recurring) {
      return res.status(404).json({ message: "Recurring transaction not found" });
    }

    recurring.isActive = !recurring.isActive;
    await recurring.save();

    return res.status(200).json({ recurring });
  } catch (err) {
    console.error("toggleRecurring error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};

// ─── processRecurring ─────────────────────────────────────────────────────
export const processRecurring = async (req, res) => {
  try {
    const count = await processRecurringTransactions();
    
    if (count > 0 && req.user) {
      await createNotification(
        req.user._id,
        "recurring_processed",
        "Recurring Transactions Processed",
        `${count} recurring transaction${count !== 1 ? "s have" : " has"} been automatically added today`,
        "/dashboard/recurring"
      );
    }

    return res.status(200).json({
      message: `Processed ${count} transaction${count !== 1 ? "s" : ""}`,
      count,
    });
  } catch (err) {
    console.error("processRecurring error:", err);
    return res.status(500).json({ message: err.message || "Server error" });
  }
};
