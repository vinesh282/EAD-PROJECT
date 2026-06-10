import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";

const INCOME_CATEGORIES  = ["Salary", "Freelance", "Investment", "Business", "Other"];
const EXPENSE_CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Health", "Education", "Other"];

const FREQUENCIES = [
  { value: "daily",   label: "Daily"   },
  { value: "weekly",  label: "Weekly"  },
  { value: "monthly", label: "Monthly" },
];

const FREQ_PREVIEW = {
  daily:   "every day",
  weekly:  "every week",
  monthly: "every month",
};

const todayISO = () => {
  const d = new Date();
  return d.toISOString().split("T")[0];
};

const RecurringModal = ({ isOpen, onClose, onSuccess, editData }) => {
  const isEdit = Boolean(editData);

  const [type,        setType]        = useState("expense");
  const [description, setDescription] = useState("");
  const [amount,      setAmount]      = useState("");
  const [category,    setCategory]    = useState("");
  const [frequency,   setFrequency]   = useState("monthly");
  const [startDate,   setStartDate]   = useState(todayISO());
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");

  // Populate form when editing
  useEffect(() => {
    if (isOpen) {
      if (editData) {
        setType(editData.type || "expense");
        setDescription(editData.description || "");
        setAmount(String(editData.amount || ""));
        setCategory(editData.category || "");
        setFrequency(editData.frequency || "monthly");
        setStartDate(
          editData.startDate
            ? new Date(editData.startDate).toISOString().split("T")[0]
            : todayISO()
        );
      } else {
        setType("expense");
        setDescription("");
        setAmount("");
        setCategory("");
        setFrequency("monthly");
        setStartDate(todayISO());
      }
      setError("");
    }
  }, [isOpen, editData]);

  // Reset category when type changes
  useEffect(() => {
    setCategory("");
  }, [type]);

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!description.trim())   return setError("Description is required");
    if (!amount || Number(amount) <= 0) return setError("Amount must be greater than 0");
    if (!category)             return setError("Please select a category");
    if (!frequency)            return setError("Please select a frequency");
    if (!startDate)            return setError("Please select a start date");

    setLoading(true);
    try {
      if (isEdit) {
        await axiosInstance.put(`/api/recurring/update/${editData._id}`, {
          description: description.trim(),
          amount: Number(amount),
          category,
          frequency,
        });
        toast.success("Recurring transaction updated!");
      } else {
        await axiosInstance.post("/api/recurring/create", {
          type,
          description: description.trim(),
          amount: Number(amount),
          category,
          frequency,
          startDate,
        });
        toast.success("Recurring transaction created!");
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-surface-card border border-border rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-surface-card z-10">
                <div>
                  <h2 className="text-lg font-bold text-text-primary">
                    {isEdit ? "Edit Recurring" : "Add Recurring Transaction"}
                  </h2>
                  <p className="text-xs text-text-muted mt-0.5">
                    {isEdit
                      ? "Update the recurring transaction details"
                      : "Set up an automatic income or expense"}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl hover:bg-surface-hover text-text-muted hover:text-text-primary transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Type radio — only for create */}
                {!isEdit && (
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Transaction Type
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { value: "income",  label: "Income",  color: "emerald" },
                        { value: "expense", label: "Expense", color: "red"     },
                      ].map(({ value, label, color }) => (
                        <label
                          key={value}
                          className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                            type === value
                              ? color === "emerald"
                                ? "border-emerald-500/50 bg-emerald-500/10"
                                : "border-red-500/50 bg-red-500/10"
                              : "border-border hover:border-border/80 hover:bg-surface-hover"
                          }`}
                        >
                          <input
                            type="radio"
                            name="type"
                            value={value}
                            checked={type === value}
                            onChange={() => setType(value)}
                            className="sr-only"
                          />
                          <div
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              type === value
                                ? color === "emerald"
                                  ? "border-emerald-500"
                                  : "border-red-500"
                                : "border-border"
                            }`}
                          >
                            {type === value && (
                              <div
                                className={`w-2 h-2 rounded-full ${
                                  color === "emerald" ? "bg-emerald-500" : "bg-red-500"
                                }`}
                              />
                            )}
                          </div>
                          <span
                            className={`text-sm font-medium ${
                              type === value
                                ? color === "emerald"
                                  ? "text-emerald-400"
                                  : "text-red-400"
                                : "text-text-secondary"
                            }`}
                          >
                            {label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">
                    Description
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Monthly Rent, Salary"
                    className="w-full bg-surface border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-1.5">
                    Amount (Rs.)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 15000"
                    className="w-full bg-surface border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                  />
                </div>

                {/* Category + Frequency */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1.5">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-surface border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all cursor-pointer"
                    >
                      <option value="">Select…</option>
                      {categories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1.5">
                      Frequency
                    </label>
                    <select
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value)}
                      className="w-full bg-surface border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all cursor-pointer"
                    >
                      {FREQUENCIES.map((f) => (
                        <option key={f.value} value={f.value}>{f.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Start Date — only for create */}
                {!isEdit && (
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-1.5">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-surface border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all cursor-pointer"
                    />
                  </div>
                )}

                {/* Preview */}
                {description && amount && frequency && startDate && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-primary/8 border border-primary/20 text-sm text-text-secondary"
                  >
                    <span className="text-primary-light">📅</span>
                    <span>
                      This will automatically{" "}
                      <span className="font-semibold text-text-primary">
                        add Rs. {Number(amount).toLocaleString("en-PK")}
                      </span>{" "}
                      {FREQ_PREVIEW[frequency]} starting{" "}
                      <span className="font-semibold text-text-primary">
                        {startDate
                          ? format(new Date(startDate + "T00:00:00"), "MMM d, yyyy")
                          : "—"}
                      </span>
                    </span>
                  </motion.div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-2.5 rounded-xl border border-border text-text-secondary hover:text-text-primary hover:bg-surface-hover text-sm font-medium transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                  >
                    {loading ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                    ) : isEdit ? (
                      "Update"
                    ) : (
                      "Create Recurring"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default RecurringModal;
