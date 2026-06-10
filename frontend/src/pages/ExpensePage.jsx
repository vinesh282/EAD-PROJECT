import { useState, useEffect, useCallback } from "react";
import { Plus, Download, TrendingDown, BarChart2, Inbox } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import AddTransactionModal from "../components/AddTransactionModal";
import TransactionItem from "../components/TransactionItem";
import SearchFilterBar from "../components/SearchFilterBar";
import Pagination from "../components/Pagination";
import SkeletonRow from "../components/SkeletonRow";
import { useCurrency } from "../context/CurrencyContext";

const FILTERS = ["today", "weekly", "monthly", "yearly"];

const ExpensePage = () => {
  const [expenses, setExpenses] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [timeframe, setTimeframe] = useState("monthly");
  
  const [filters, setFilters] = useState({
    search: "", category: "", minAmount: "", maxAmount: "", startDate: "", endDate: "", sortBy: "newest"
  });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, hasMore: false });
  
  const { formatAmount, userCurrency } = useCurrency();

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page,
        limit: 10,
        ...(filters.search && { search: filters.search }),
        ...(filters.category && { category: filters.category }),
        ...(filters.minAmount && { minAmount: filters.minAmount }),
        ...(filters.maxAmount && { maxAmount: filters.maxAmount }),
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
        ...(filters.sortBy && { sortBy: filters.sortBy }),
      });

      const [listRes, overviewRes] = await Promise.all([
        axiosInstance.get(`/api/expense/get?${params}`),
        axiosInstance.get(`/api/expense/overview?filter=${timeframe}`),
      ]);
      
      if (listRes.data.expenses) {
        setExpenses(listRes.data.expenses);
        setPagination(listRes.data.pagination);
      } else {
        setExpenses(listRes.data || []);
      }
      
      setOverview(overviewRes.data || null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load expenses");
    } finally {
      setLoading(false);
    }
  }, [filters, page, timeframe]);

  useEffect(() => { 
    fetchExpenses(); 
  }, [fetchExpenses]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleDelete = async (id) => {
    setDeleting(true);
    try {
      await axiosInstance.delete(`/api/expense/delete/${id}`);
      toast.success("Expense deleted");
      fetchExpenses();
      setDeleteConfirmId(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const handleDownload = async () => {
    try {
      const res = await axiosInstance.get("/api/expense/download", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `expenses_${format(new Date(), "yyyyMMdd")}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Download started");
    } catch {
      toast.error("Download failed");
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Expenses</h1>
          <p className="text-text-muted text-sm mt-0.5">Track and manage all your expenses</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-surface-card border border-border text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            id="add-expense-btn"
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl bg-danger hover:bg-danger-light text-white transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Timeframe + Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex bg-surface-card border border-border rounded-xl p-1 gap-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setTimeframe(f)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-all cursor-pointer ${
                timeframe === f ? "bg-danger text-white shadow-sm" : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {overview && (
          <div className="flex gap-4 flex-wrap">
            {[
              { label: "Total", value: formatAmount(overview.total, overview.userCurrency), icon: TrendingDown },
              { label: "Average", value: formatAmount(overview.average, overview.userCurrency), icon: BarChart2 },
              { label: "Transactions", value: overview.count, icon: TrendingDown },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-center gap-2 bg-surface-card border border-border rounded-xl px-4 py-2">
                <Icon className="w-4 h-4 text-danger-light" />
                <div>
                  <p className="text-xs text-text-muted">{label}</p>
                  <p className="text-sm font-semibold text-text-primary">{value}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Search & Filters */}
      <SearchFilterBar 
        type="expense" 
        onFilterChange={handleFilterChange} 
        loading={loading} 
      />

      {/* Transactions List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-text-primary">
            Transactions
          </h2>
          <span className="text-sm text-text-muted">
            Showing {expenses.length} of {pagination.total} results
          </span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </div>
        ) : expenses.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-14 text-text-muted bg-surface-card border border-border rounded-2xl"
          >
            <Inbox className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-sm font-medium">No expense records found</p>
            <p className="text-xs mt-1">Adjust your filters or add a new entry</p>
          </motion.div>
        ) : (
          <div className="space-y-1">
            {expenses.map((exp) => (
              <div key={exp._id}>
                {deleteConfirmId === exp._id ? (
                  <div className="flex items-center justify-between p-4 bg-danger/10 border border-danger/20 rounded-2xl mb-1">
                    <p className="text-sm text-danger-light font-medium">Delete this expense?</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDelete(exp._id)}
                        disabled={deleting}
                        className="px-3 py-1.5 text-xs font-medium bg-danger hover:bg-danger/80 text-white rounded-lg cursor-pointer disabled:opacity-50 transition-colors"
                      >
                        {deleting ? "Deleting..." : "Yes, Delete"}
                      </button>
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="px-3 py-1.5 text-xs font-medium bg-surface-hover text-text-secondary rounded-lg cursor-pointer hover:text-text-primary transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <TransactionItem
                    transaction={{ ...exp, type: "expense" }}
                    onDelete={() => setDeleteConfirmId(exp._id)}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={pagination.page}
        totalPages={pagination.pages}
        hasMore={pagination.hasMore}
        onPageChange={(newPage) => setPage(newPage)}
      />

      <AddTransactionModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        type="expense"
        onSuccess={fetchExpenses}
      />
    </div>
  );
};

export default ExpensePage;
