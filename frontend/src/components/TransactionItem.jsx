import { format } from "date-fns";
import { Trash2, Utensils, Car, ShoppingBag, FileText, Film, Heart, GraduationCap, Briefcase, TrendingUp, Building2, DollarSign, MoreHorizontal } from "lucide-react";
import { motion } from "framer-motion";
import { useCurrency } from "../context/CurrencyContext";

const categoryIconMap = {
  // Income
  Salary: { icon: Briefcase, color: "bg-primary/15 text-primary-light" },
  Freelance: { icon: DollarSign, color: "bg-success/15 text-success-light" },
  Investment: { icon: TrendingUp, color: "bg-warning/15 text-warning-light" },
  Business: { icon: Building2, color: "bg-primary/15 text-primary-light" },
  // Expense
  Food: { icon: Utensils, color: "bg-danger/15 text-danger-light" },
  Transport: { icon: Car, color: "bg-warning/15 text-warning-light" },
  Shopping: { icon: ShoppingBag, color: "bg-primary/15 text-primary-light" },
  Bills: { icon: FileText, color: "bg-danger/15 text-danger-light" },
  Entertainment: { icon: Film, color: "bg-success/15 text-success-light" },
  Health: { icon: Heart, color: "bg-danger/15 text-danger-light" },
  Education: { icon: GraduationCap, color: "bg-primary/15 text-primary-light" },
  Other: { icon: MoreHorizontal, color: "bg-surface-hover text-text-secondary" },
};

const TransactionItem = ({ transaction, onDelete }) => {
  const { _id, description, amount, category, date, type, currency } = transaction;
  const catInfo = categoryIconMap[category] || categoryIconMap["Other"];
  const Icon = catInfo.icon;
  const isIncome = type === "income";
  const { formatAmount } = useCurrency();

  let formattedDate = "";
  try {
    formattedDate = format(new Date(date), "MMM dd, yyyy");
  } catch {
    formattedDate = date;
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className="group flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-surface-hover transition-all"
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${catInfo.color}`}>
        <Icon className="w-4.5 h-4.5" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary truncate">{description}</p>
        <p className="text-xs text-text-muted mt-0.5">
          {category} · {formattedDate}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <span className={`text-sm font-semibold ${isIncome ? "text-success-light" : "text-danger-light"}`}>
          {isIncome ? "+" : "-"}{formatAmount(amount, currency || "PKR")}
        </span>
        {onDelete && (
          <button
            onClick={() => onDelete(_id)}
            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger-light transition-all cursor-pointer"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default TransactionItem;
