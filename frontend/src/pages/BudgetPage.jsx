import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Target,
  Plus,
  ChevronLeft,
  ChevronRight,
  Trash2,
  AlertTriangle,
  TrendingUp,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import SetBudgetModal from "../components/SetBudgetModal";
import { formatCurrency } from "../utils/helpers";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const getCategoryIcon = (category) => {
  const icons = {
    Food: "🍔",
    Transport: "🚗",
    Shopping: "🛍️",
    Bills: "💡",
    Entertainment: "🎬",
    Health: "💊",
    Education: "📚",
    Other: "📦",
  };
  return icons[category] || "📦";
};

const statusConfig = {
  safe:     { label: "On Track",  bar: "bg-emerald-500",  badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  warning:  { label: "Warning",   bar: "bg-amber-500",    badge: "bg-amber-500/15 text-amber-400 border-amber-500/30"       },
  exceeded: { label: "Exceeded",  bar: "bg-red-500",      badge: "bg-red-500/15 text-red-400 border-red-500/30"             },
};

const BudgetCard = ({ budget, onDelete }) => {
  const { label, bar, badge } = statusConfig[budget.status] || statusConfig.safe;
  const fillWidth = Math.min(parseFloat(budget.percentage), 100);
  const isNeg = budget.remaining < 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-surface-card border border-border rounded-2xl p-5 relative group hover:border-primary/30 transition-colors"
    >
      {/* Delete button */}
      <button
        onClick={() => onDelete(budget._id)}
        className="absolute top-4 right-4 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-500/10 text-text-muted hover:text-red-400 transition-all cursor-pointer"
        title="Delete budget"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-2xl shrink-0">
          {getCategoryIcon(budget.category)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-text-primary">{budget.category}</p>
          <p className="text-xs text-text-muted">{formatCurrency(budget.amount)} / month</p>
        </div>
        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${badge}`}>
          {label}
        </span>
      </div>

      {/* Amounts */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-surface rounded-xl p-3">
          <p className="text-xs text-text-muted mb-1">Spent</p>
          <p className="text-sm font-semibold text-text-primary">{formatCurrency(budget.amountSpent)}</p>
        </div>
        <div className="bg-surface rounded-xl p-3">
          <p className="text-xs text-text-muted mb-1">Remaining</p>
          <p className={`text-sm font-semibold ${isNeg ? "text-red-400" : "text-emerald-400"}`}>
            {isNeg ? `−${formatCurrency(Math.abs(budget.remaining))}` : formatCurrency(budget.remaining)}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>Progress</span>
          <span className="font-medium">{budget.percentage}% used</span>
        </div>
        <div className="h-2 bg-surface rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${fillWidth}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className={`h-full rounded-full ${bar}`}
          />
        </div>
      </div>
    </motion.div>
  );
};

const BudgetPage = () => {
  const now = new Date();
  const [currentMonth, setCurrentMonth] = useState(now.getMonth() + 1);
  const [currentYear, setCurrentYear]   = useState(now.getFullYear());
  const [budgets, setBudgets]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [showModal, setShowModal]       = useState(false);
  const [alertsDismissed, setAlertsDismissed] = useState(false);

  const fetchBudgets = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axiosInstance.get(
        `/api/budget/get?month=${currentMonth}&year=${currentYear}`
      );
      setBudgets(data.budgets);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load budgets");
    } finally {
      setLoading(false);
    }
  }, [currentMonth, currentYear]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const handleDelete = async (id) => {
    try {
      await axiosInstance.delete(`/api/budget/delete/${id}`);
      toast.success("Budget deleted");
      fetchBudgets();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete budget");
    }
  };

  const navigateMonth = (dir) => {
    if (dir === -1) {
      if (currentMonth === 1) { setCurrentMonth(12); setCurrentYear((y) => y - 1); }
      else setCurrentMonth((m) => m - 1);
    } else {
      if (currentMonth === 12) { setCurrentMonth(1); setCurrentYear((y) => y + 1); }
      else setCurrentMonth((m) => m + 1);
    }
  };

  const alertBudgets = budgets.filter((b) => parseFloat(b.percentage) >= 80);

  const skeletons = [...Array(4)].map((_, i) => (
    <div key={i} className="bg-surface-card border border-border rounded-2xl p-5 h-52 animate-pulse" />
  ));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
            <Target className="w-5 h-5 text-primary-light" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-text-primary">Budget Goals</h1>
            <p className="text-text-muted text-sm">Track your monthly spending limits</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Month navigation */}
          <div className="flex items-center gap-1 bg-surface-card border border-border rounded-xl p-1">
            <button
              onClick={() => navigateMonth(-1)}
              className="p-1.5 rounded-lg hover:bg-surface-hover text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-sm font-medium text-text-primary whitespace-nowrap">
              {MONTH_NAMES[currentMonth - 1]} {currentYear}
            </span>
            <button
              onClick={() => navigateMonth(1)}
              className="p-1.5 rounded-lg hover:bg-surface-hover text-text-muted hover:text-text-primary transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-medium transition-colors cursor-pointer shadow-lg shadow-primary/20"
          >
            <Plus className="w-4 h-4" />
            Set Budget
          </button>
        </div>
      </div>

      {/* Alerts banner */}
      <AnimatePresence>
        {!alertsDismissed && alertBudgets.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-2xl border overflow-hidden"
          >
            {/* Exceeded alerts */}
            {alertBudgets.filter((b) => b.status === "exceeded").length > 0 && (
              <div className="bg-red-500/10 border-red-500/30 border-b px-5 py-3">
                <div className="flex items-start gap-3">
                  <span className="text-lg shrink-0">🚨</span>
                  <div className="flex-1 space-y-1">
                    {alertBudgets
                      .filter((b) => b.status === "exceeded")
                      .map((b) => (
                        <p key={b._id} className="text-sm text-red-400">
                          You have exceeded your{" "}
                          <span className="font-semibold">{b.category}</span> budget by{" "}
                          {formatCurrency(Math.abs(b.remaining))}
                        </p>
                      ))}
                  </div>
                </div>
              </div>
            )}
            {/* Warning alerts */}
            {alertBudgets.filter((b) => b.status === "warning").length > 0 && (
              <div className="bg-amber-500/10 border-amber-500/30 px-5 py-3">
                <div className="flex items-start gap-3">
                  <span className="text-lg shrink-0">⚠️</span>
                  <div className="flex-1 space-y-1">
                    {alertBudgets
                      .filter((b) => b.status === "warning")
                      .map((b) => (
                        <p key={b._id} className="text-sm text-amber-400">
                          You have used{" "}
                          <span className="font-semibold">{b.percentage}%</span> of your{" "}
                          <span className="font-semibold">{b.category}</span> budget
                        </p>
                      ))}
                  </div>
                  <button
                    onClick={() => setAlertsDismissed(true)}
                    className="p-1 rounded-lg hover:bg-amber-500/10 text-amber-400/60 hover:text-amber-400 transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary strip */}
      {!loading && budgets.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Budgeted",  value: formatCurrency(budgets.reduce((s, b) => s + b.amount, 0)),      color: "text-primary-light"  },
            { label: "Total Spent",     value: formatCurrency(budgets.reduce((s, b) => s + b.amountSpent, 0)), color: "text-red-400"         },
            { label: "On Track",        value: budgets.filter((b) => b.status === "safe").length,              color: "text-emerald-400"    },
            { label: "Needs Attention", value: budgets.filter((b) => b.status !== "safe").length,              color: "text-amber-400"       },
          ].map((item) => (
            <div key={item.label} className="bg-surface-card border border-border rounded-2xl p-4">
              <p className="text-xs text-text-muted mb-1">{item.label}</p>
              <p className={`text-lg font-bold ${item.color}`}>{item.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{skeletons}</div>
      ) : budgets.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
            <TrendingUp className="w-10 h-10 text-primary-light opacity-60" />
          </div>
          <h3 className="text-lg font-semibold text-text-primary mb-2">No budgets set</h3>
          <p className="text-text-muted text-sm mb-6">
            Set spending limits for {MONTH_NAMES[currentMonth - 1]} to track your goals.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add your first budget
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {budgets.map((budget) => (
              <BudgetCard key={budget._id} budget={budget} onDelete={handleDelete} />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Modal */}
      <SetBudgetModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={() => {
          setShowModal(false);
          fetchBudgets();
        }}
      />
    </div>
  );
};

export default BudgetPage;
