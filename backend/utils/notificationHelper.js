import Notification from "../models/Notification.js";
import Budget from "../models/Budget.js";
import Expense from "../models/Expense.js";

/**
 * Creates a new notification
 */
export const createNotification = async (userId, type, title, message, link = "") => {
  try {
    let icon = "🔔";
    if (type === "budget_warning") icon = "⚠️";
    if (type === "budget_exceeded") icon = "🚨";
    if (type === "recurring_processed") icon = "🔄";
    if (type === "monthly_report") icon = "📊";

    const notification = new Notification({
      user: userId,
      type,
      title,
      message,
      link,
      icon,
    });
    
    await notification.save();
    return notification;
  } catch (error) {
    console.error("Error creating notification:", error);
  }
};

/**
 * Checks budgets for the current month and creates warning/exceeded notifications
 */
export const createBudgetNotifications = async (userId) => {
  try {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);

    const budgets = await Budget.find({ user: userId, month, year });

    for (const budget of budgets) {
      // Calculate amount spent for this category this month
      const result = await Expense.aggregate([
        {
          $match: {
            user: userId,
            category: budget.category,
            date: { $gte: start, $lte: end },
          },
        },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]);

      const amountSpent = result.length ? result[0].total : 0;
      const percentage = (amountSpent / budget.amount) * 100;

      if (percentage >= 100) {
        // Check if budget_exceeded notification exists for this category this month
        const exists = await Notification.findOne({
          user: userId,
          type: "budget_exceeded",
          message: { $regex: new RegExp(budget.category, "i") },
          createdAt: { $gte: start, $lte: end },
        });

        if (!exists) {
          await createNotification(
            userId,
            "budget_exceeded",
            "Budget Exceeded!",
            `You have exceeded your ${budget.category} budget for this month`,
            "/dashboard/budget"
          );
        }
      } else if (percentage >= 80) {
        // Check if budget_warning notification exists for this category this month
        const exists = await Notification.findOne({
          user: userId,
          type: "budget_warning",
          message: { $regex: new RegExp(budget.category, "i") },
          createdAt: { $gte: start, $lte: end },
        });

        if (!exists) {
          await createNotification(
            userId,
            "budget_warning",
            "Budget Warning",
            `You have used ${percentage.toFixed(1)}% of your ${budget.category} budget`,
            "/dashboard/budget"
          );
        }
      }
    }
  } catch (error) {
    console.error("Error checking budget notifications:", error);
  }
};
