import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import RecurringModal from "../components/RecurringModal";
import { formatCurrency } from "../utils/helpers";

// ─── Config maps ──────────────────────────────────────────────────────────
const FREQ_CONFIG = {
  daily:   { label: "Daily",   cls: "bg-violet-500/15 text-violet-400 border-violet-500/30"  },
  weekly:  { label: "Weekly",  cls: "bg-blue-500/15 text-blue-400 border-blue-500/30"         },
  monthly: { label: "Monthly", cls: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30"         },
};

const TABS = ["All", "Active", "Paused"];

// ─── Toggle Switch ─────────────────────────────────────────────────────────
const ToggleSwitch = ({ checked, onChange, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={onChange}
    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${
      checked ? "bg-emerald-500" : "bg-surface"
    }`}
  >
    <span
      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
        checked ? "translate-x-4" : "translate-x-0"
      }`}
    />
  </button>
);

// ─── Single card ──────────────────────────────────────────────────────────
const RecurringCard = ({ item, onEdit, onDelete, onToggle, toggling }) => {
  const freq = FREQ_CONFIG[item.frequency] || FREQ_CONFIG.monthly;
  const isIncome = item.type === "income";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className={`bg-surface-card border rounded-2xl p-5 transition-colors ${
        item.isActive ? "border-border" : "border-border/50 opacity-60"
      } hover:border-primary/25`}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          {/* Type icon */}
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isIncome ? "bg-emerald-500/15" : "bg-red-500/15"
            }`}
          >
            {isIncome ? (
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            ) : (
              <TrendingDown className="w-5 h-5 text-red-400" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-text-primary truncate">
                {item.description}
              </p>
              {/* Type badge */}
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  isIncome
                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                    : "bg-red-500/15 text-red-400 border-red-500/30"
                }`}
              >
                {item.type.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-text-muted mt-0.5">{item.category}</p>
          </div>
        </div>

        {/* Toggle */}
        <ToggleSwitch
          checked={item.isActive}
          onChange={() => onToggle(item._id)}
          disabled={toggling === item._id}
        />
      </div>

      {/* Amount + Frequency */}
      <div className="flex items-center justify-between mb-4">
        <p
          className={`text-xl font-bold ${
            isIncome ? "text-emerald-400" : "text-red-400"
          }`}
        >
          {isIncome ? "+" : "−"} {formatCurrency(item.amount)}
        </p>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${freq.cls}`}
        >
          {freq.label}
        </span>
      </div>

      {/* Dates */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="flex items-center gap-1.5 text-xs text-text-muted">
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          <span>
            Next:{" "}
            <span className="text-text-secondary font-medium">
              {format(new Date(item.nextRunDate), "MMM d, yyyy")}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-text-muted">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>
            {item.lastRunDate
              ? `Last: ${format(new Date(item.lastRunDate), "MMM d, yyyy")}`
              : "Never ran"}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-border">
        <button
          onClick={() => onEdit(item)}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-hover border border-border transition-colors cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>
        <button
          onClick={() => onDelete(item._id)}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-red-500/20 transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete
        </button>
      </div>
    </motion.div>
  );
};

// ─── Page ────────────────────────────────────────────────────────────────
const RecurringPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [showModal, setShowModal]       = useState(false);
  const [editItem, setEditItem]         = useState(null);
  const [activeTab, setActiveTab]       = useState("All");
  const [toggling, setToggling]         = useState(null);
  const [deleting, setDeleting]         = useState(null);

  // Process due transactions then load the list
  const fetchAll = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      // Fire-and-forget process (don't block UI)
      axiosInstance.post("/api/recurring/process").catch(() => {});
      const { data } = await axiosInstance.get("/api/recurring/get");
      setTransactions(data.recurringTransactions || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load recurring transactions");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Filtered list
  const filtered = transactions.filter((t) => {
    if (activeTab === "Active") return t.isActive;
    if (activeTab === "Paused") return !t.isActive;
    return true;
  });

  const handleToggle = async (id) => {
    setToggling(id);
    try {
      const { data } = await axiosInstance.patch(`/api/recurring/toggle/${id}`);
      setTransactions((prev) =>
        prev.map((t) => (t._id === id ? data.recurring : t))
      );
      toast.success(
        data.recurring.isActive ? "Recurring activated" : "Recurring paused"
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to toggle");
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this recurring transaction? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await axiosInstance.delete(`/api/recurring/delete/${id}`);
      setTransactions((prev) => prev.filter((t) => t._id !== id));
      toast.success("Recurring transaction deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete");
    } finally {
      setDeleting(null);
    }
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditItem(null);
  };

  const handleSuccess = () => {
    handleModalClose();
    fetchAll({ silent: true });
  };

  // Summary counts
  const activeCount  = transactions.filter((t) => t.isActive).length;
  const pausedCount  = transactions.filter((t) => !t.isActive).length;
  const monthlyTotal = transactions
    .filter((t) => t.isActive)
    .reduce((sum, t) => {
      const mult = t.frequency === "daily" ? 30 : t.frequency === "weekly" ? 4 : 1;
      return sum + t.amount * mult * (t.type === "income" ? 1 : -1);
    }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
            <RefreshCw className="w-5 h-5 text-primary-light" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-text-primary">
              Recurring Transactions
            </h1>
            <p className="text-text-muted text-sm">
              Automate your regular income &amp; expenses
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-medium transition-colors cursor-pointer shadow-lg shadow-primary/20"
        >
          <Plus className="w-4 h-4" />
          Add Recurring
        </button>
      </div>

      {/* Summary strip */}
      {!loading && transactions.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: "Active",         value: activeCount,               color: "text-emerald-400" },
            { label: "Paused",         value: pausedCount,               color: "text-amber-400"   },
            { label: "Est. Monthly Net", value: formatCurrency(Math.abs(monthlyTotal)),
              color: monthlyTotal >= 0 ? "text-emerald-400" : "text-red-400" },
          ].map((s) => (
            <div key={s.label} className="bg-surface-card border border-border rounded-2xl p-4">
              <p className="text-xs text-text-muted mb-1">{s.label}</p>
              <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex bg-surface-card border border-border rounded-xl p-1 gap-1 w-fit">
        {TABS.map((tab) => {
          const count =
            tab === "Active"
              ? activeCount
              : tab === "Paused"
              ? pausedCount
              : transactions.length;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === tab
                  ? "bg-primary text-white shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab}
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  activeTab === tab ? "bg-white/20" : "bg-surface"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-surface-card border border-border rounded-2xl p-5 h-52 animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
            <RefreshCw className="w-10 h-10 text-primary-light opacity-60" />
          </div>
          <h3 className="text-lg font-semibold text-text-primary mb-2">
            {activeTab === "All"
              ? "No recurring transactions yet"
              : `No ${activeTab.toLowerCase()} recurring transactions`}
          </h3>
          <p className="text-text-muted text-sm mb-6">
            {activeTab === "All"
              ? "Set up automatic income or expenses that repeat on a schedule."
              : "Switch to the All tab to manage your transactions."}
          </p>
          {activeTab === "All" && (
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-medium transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add your first recurring transaction
            </button>
          )}
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {filtered.map((item) => (
              <RecurringCard
                key={item._id}
                item={item}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggle={handleToggle}
                toggling={toggling}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Modal */}
      <RecurringModal
        isOpen={showModal}
        onClose={handleModalClose}
        onSuccess={handleSuccess}
        editData={editItem}
      />
    </div>
  );
};

export default RecurringPage;
