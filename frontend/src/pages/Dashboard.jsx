import { useState, useEffect, useCallback } from "react";
import { Wallet, TrendingUp, TrendingDown, PiggyBank, RefreshCw, ChevronRight, Target, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import StatsCard from "../components/StatsCard";
import TransactionItem from "../components/TransactionItem";
import CategoryBreakdown from "../components/CategoryBreakdown";
import { formatCurrency, calculateSavingsRate } from "../utils/helpers";
import { useCurrency } from "../context/CurrencyContext";

const FILTERS = ["today", "weekly", "monthly", "yearly"];
const PIE_COLORS = ["#4F46E5", "#10B981", "#F59E0B", "#EF4444", "#6366F1", "#34D399"];

const MOCK_TREND = [
  { month: "Jan", income: 0, expense: 0 },
  { month: "Feb", income: 0, expense: 0 },
  { month: "Mar", income: 0, expense: 0 },
  { month: "Apr", income: 0, expense: 0 },
  { month: "May", income: 0, expense: 0 },
  { month: "Jun", income: 0, expense: 0 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-surface-card border border-border rounded-xl px-4 py-3 shadow-xl text-sm">
        <p className="text-text-muted mb-1 font-medium">{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }} className="font-semibold">
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const [overview, setOverview] = useState(null);
  const [timeframe, setTimeframe] = useState("monthly");
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [showAllTxns, setShowAllTxns] = useState(false);
  const [trendData, setTrendData] = useState(MOCK_TREND);
  const [budgetAlerts, setBudgetAlerts] = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [recurringData, setRecurringData] = useState([]);
  const [recurringLoading, setRecurringLoading] = useState(true);

  const { formatAmount } = useCurrency();

  const fetchDashboard = useCallback(async (filter) => {
    setLoading(true);
    try {
      const { data } = await axiosInstance.get(`/api/dashboard?filter=${filter}`);
      setOverview(data);
      if (data.trend && data.trend.length > 0) setTrendData(data.trend);
      else setTrendData(MOCK_TREND);
      setLastUpdated(new Date());
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard(timeframe);
  }, [fetchDashboard, timeframe]);

  // Fetch budget alerts
  useEffect(() => {
    const fetchAlerts = async () => {
      setAlertsLoading(true);
      try {
        const { data } = await axiosInstance.get("/api/budget/alerts");
        setBudgetAlerts(data.alerts || []);
      } catch {
        // Non-critical – silently ignore
      } finally {
        setAlertsLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  // Process + fetch recurring on mount
  useEffect(() => {
    const fetchRecurring = async () => {
      setRecurringLoading(true);
      try {
        // Process any due transactions first
        await axiosInstance.post("/api/recurring/process").catch(() => {});
        const { data } = await axiosInstance.get("/api/recurring/get");
        setRecurringData(data.recurringTransactions || []);
      } catch {
        // Non-critical
      } finally {
        setRecurringLoading(false);
      }
    };
    fetchRecurring();
  }, []);

  const income = overview?.totalIncome ?? 0;
  const expense = overview?.totalExpense ?? 0;
  const balance = income - expense;
  const recentTxns = overview?.recentTransactions ?? [];
  const categoryData = overview?.expenseByCategory ?? [];
  const pieData = categoryData.map((c) => ({ name: c.category, value: c.total }));

  const displayTxns = showAllTxns ? recentTxns : recentTxns.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
          <p className="text-text-muted text-sm mt-0.5">
            {lastUpdated ? `Updated ${format(lastUpdated, "hh:mm a")}` : "Loading..."}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {/* Timeframe filters */}
          <div className="flex bg-surface-card border border-border rounded-xl p-1 gap-1">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setTimeframe(f)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-all cursor-pointer ${
                  timeframe === f
                    ? "bg-primary text-white shadow-sm"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            onClick={() => fetchDashboard(timeframe)}
            disabled={loading}
            className="p-2 rounded-xl bg-surface-card border border-border text-text-muted hover:text-text-primary transition-colors cursor-pointer disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-surface-card border border-border rounded-2xl p-5 h-32 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatsCard title="Total Balance" value={formatAmount(balance, overview?.userCurrency)} icon={Wallet} color="primary" />
          <StatsCard title="Total Income" value={formatAmount(income, overview?.userCurrency)} icon={TrendingUp} color="success" />
          <StatsCard title="Total Expenses" value={formatAmount(expense, overview?.userCurrency)} icon={TrendingDown} color="danger" />
          <StatsCard title="Savings Rate" value={calculateSavingsRate(income, expense)} icon={PiggyBank} color="warning" />
        </div>
      )}

      {/* Budget Alerts Panel */}
      {!alertsLoading && budgetAlerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-card border border-border rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <h2 className="text-base font-semibold text-text-primary">Budget Alerts</h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 font-medium">
                {budgetAlerts.length}
              </span>
            </div>
            <Link
              to="/dashboard/budget"
              className="flex items-center gap-1 text-xs text-primary-light hover:text-primary transition-colors"
            >
              View All Budgets
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2">
            {budgetAlerts.map((alert, i) => (
              <div
                key={i}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-sm ${
                  alert.status === "exceeded"
                    ? "bg-red-500/8 border-red-500/20"
                    : "bg-amber-500/8 border-amber-500/20"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-base">
                    {alert.status === "exceeded" ? "🚨" : "⚠️"}
                  </span>
                  <span className="text-text-secondary">{alert.message}</span>
                </div>
                <span
                  className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                    alert.status === "exceeded"
                      ? "bg-red-500/15 text-red-400 border-red-500/30"
                      : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                  }`}
                >
                  {alert.percentage}% used
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Upcoming Recurring Panel */}
      {!recurringLoading && recurringData.length > 0 && (() => {
        const active = recurringData.filter((r) => r.isActive);
        const upcoming = [...recurringData]
          .filter((r) => r.isActive)
          .sort((a, b) => new Date(a.nextRunDate) - new Date(b.nextRunDate))
          .slice(0, 3);

        return (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface-card border border-border rounded-2xl p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-primary-light" />
                <h2 className="text-base font-semibold text-text-primary">Recurring</h2>
                <span className="text-xs px-2 py-0.5 rounded-full bg-primary/15 text-primary-light border border-primary/30 font-medium">
                  {active.length} active
                </span>
              </div>
              <Link
                to="/dashboard/recurring"
                className="flex items-center gap-1 text-xs text-primary-light hover:text-primary transition-colors"
              >
                View All
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              {upcoming.map((r) => (
                <div
                  key={r._id}
                  className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-surface border border-border text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                      r.type === "income"
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : "bg-red-500/15 text-red-400 border-red-500/30"
                    }`}>
                      {r.type.toUpperCase()}
                    </span>
                    <span className="text-text-secondary truncate">{r.description}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-3">
                    <span className={`font-semibold ${r.type === "income" ? "text-emerald-400" : "text-red-400"}`}>
                      {r.type === "income" ? "+" : "−"} {formatAmount(r.amount, r.currency || "PKR")}
                    </span>
                    <span className="text-xs text-text-muted">
                      {format(new Date(r.nextRunDate), "MMM d")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        );
      })()}

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Area Chart */}
        <div className="xl:col-span-2 bg-surface-card border border-border rounded-2xl p-5">
          <h2 className="text-base font-semibold text-text-primary mb-4">Income vs Expense Trend</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748B", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="income" name="Income" stroke="#10B981" strokeWidth={2} fill="url(#incGrad)" dot={false} activeDot={{ r: 4 }} />
              <Area type="monotone" dataKey="expense" name="Expense" stroke="#EF4444" strokeWidth={2} fill="url(#expGrad)" dot={false} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-surface-card border border-border rounded-2xl p-5">
          <h2 className="text-base font-semibold text-text-primary mb-4">Expense Breakdown</h2>
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-text-muted text-sm">No expense data</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="45%" outerRadius={70} innerRadius={40}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={8} formatter={(val) => <span style={{ color: "#94A3B8", fontSize: 11 }}>{val}</span>} />
                <Tooltip formatter={(val) => formatCurrency(val)} contentStyle={{ background: "#1E293B", border: "1px solid #334155", borderRadius: 12 }} labelStyle={{ color: "#F1F5F9" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Transactions */}
        <div className="xl:col-span-2 bg-surface-card border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-text-primary">Recent Transactions</h2>
            {recentTxns.length > 5 && (
              <button
                onClick={() => setShowAllTxns(!showAllTxns)}
                className="flex items-center gap-1 text-xs text-primary-light hover:text-primary transition-colors cursor-pointer"
              >
                {showAllTxns ? "Show less" : "View all"}
                <ChevronRight className={`w-3.5 h-3.5 transition-transform ${showAllTxns ? "rotate-90" : ""}`} />
              </button>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-14 bg-surface rounded-xl animate-pulse" />
              ))}
            </div>
          ) : displayTxns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-text-muted">
              <Wallet className="w-10 h-10 mb-3 opacity-30" />
              <p className="text-sm">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-1 -mx-2">
              {displayTxns.map((txn) => (
                <TransactionItem key={txn._id} transaction={txn} />
              ))}
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="bg-surface-card border border-border rounded-2xl p-5">
          <h2 className="text-base font-semibold text-text-primary mb-4">Top Categories</h2>
          {loading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-8 bg-surface rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <CategoryBreakdown data={categoryData} />
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
