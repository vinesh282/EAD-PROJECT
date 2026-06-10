import { useState, useEffect } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const INCOME_CATEGORIES = ["Salary", "Freelance", "Investment", "Business", "Other"];
const EXPENSE_CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Entertainment", "Health", "Education", "Other"];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "highest", label: "Highest Amount" },
  { value: "lowest", label: "Lowest Amount" },
];

const SearchFilterBar = ({ onFilterChange, type, loading }) => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [isExpanded, setIsExpanded] = useState(false);

  // Debounced Search
  useEffect(() => {
    const timer = setTimeout(() => {
      onFilterChange({
        search,
        category,
        minAmount,
        maxAmount,
        startDate,
        endDate,
        sortBy,
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [search]); // ONLY run on search change

  // Apply non-search filters (requires manual apply)
  const handleApplyFilters = () => {
    onFilterChange({
      search,
      category,
      minAmount,
      maxAmount,
      startDate,
      endDate,
      sortBy,
    });
    setIsExpanded(false);
  };

  // Trigger when sortBy changes
  useEffect(() => {
    onFilterChange({
      search,
      category,
      minAmount,
      maxAmount,
      startDate,
      endDate,
      sortBy,
    });
  }, [sortBy]);

  const activeFilterCount = [category, minAmount, maxAmount, startDate, endDate].filter(Boolean).length;

  const handleClearAll = () => {
    setSearch("");
    setCategory("");
    setMinAmount("");
    setMaxAmount("");
    setStartDate("");
    setEndDate("");
    setSortBy("newest");
    onFilterChange({
      search: "",
      category: "",
      minAmount: "",
      maxAmount: "",
      startDate: "",
      endDate: "",
      sortBy: "newest",
    });
  };

  const removeFilter = (filterKey) => {
    let newFilters = { search, category, minAmount, maxAmount, startDate, endDate, sortBy };
    if (filterKey === "search") { setSearch(""); newFilters.search = ""; }
    if (filterKey === "category") { setCategory(""); newFilters.category = ""; }
    if (filterKey === "minAmount") { setMinAmount(""); newFilters.minAmount = ""; }
    if (filterKey === "maxAmount") { setMaxAmount(""); newFilters.maxAmount = ""; }
    if (filterKey === "startDate") { setStartDate(""); newFilters.startDate = ""; }
    if (filterKey === "endDate") { setEndDate(""); newFilters.endDate = ""; }

    onFilterChange(newFilters);
  };

  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="bg-surface-card border border-border rounded-2xl p-4 shadow-sm mb-6">
      {/* Row 1: Always Visible */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-text-muted" />
          <input
            type="text"
            placeholder="Search by description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            disabled={loading}
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-xl text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm transition-all"
          />
        </div>

        {/* Filters Toggle & Sort */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-medium transition-colors cursor-pointer ${
              isExpanded || activeFilterCount > 0
                ? "bg-primary/10 border-primary/20 text-primary-light"
                : "bg-surface border-border text-text-secondary hover:text-text-primary hover:bg-surface-hover"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex items-center justify-center w-5 h-5 bg-primary text-white text-[10px] rounded-full">
                {activeFilterCount}
              </span>
            )}
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            disabled={loading}
            className="px-3 py-2 bg-surface border border-border rounded-xl text-sm text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          {(activeFilterCount > 0 || search) && (
            <button
              onClick={handleClearAll}
              className="text-xs text-danger-light hover:text-danger font-medium px-2 py-2 cursor-pointer transition-colors"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Row 2: Collapsible Filters */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 pt-4 mt-4 border-t border-border">
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Min Amount</label>
                <input
                  type="number"
                  min="0"
                  value={minAmount}
                  onChange={(e) => setMinAmount(e.target.value)}
                  placeholder="0"
                  className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Max Amount</label>
                <input
                  type="number"
                  min="0"
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  placeholder="No limit"
                  className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-text-muted mb-1.5">End Date</label>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
                  />
                  <button
                    onClick={handleApplyFilters}
                    className="px-3 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors shadow-sm cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Filter Chips */}
      {(search || category || minAmount || maxAmount || startDate || endDate) && (
        <div className="flex flex-wrap gap-2 pt-3 mt-3 border-t border-border/50">
          {search && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-border text-xs text-text-secondary">
              Search: <strong className="text-text-primary">"{search}"</strong>
              <button onClick={() => removeFilter("search")} className="hover:text-danger-light"><X className="w-3 h-3" /></button>
            </span>
          )}
          {category && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-border text-xs text-text-secondary">
              Category: <strong className="text-text-primary">{category}</strong>
              <button onClick={() => removeFilter("category")} className="hover:text-danger-light"><X className="w-3 h-3" /></button>
            </span>
          )}
          {minAmount && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-border text-xs text-text-secondary">
              Min: <strong className="text-text-primary">{minAmount}</strong>
              <button onClick={() => removeFilter("minAmount")} className="hover:text-danger-light"><X className="w-3 h-3" /></button>
            </span>
          )}
          {maxAmount && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-border text-xs text-text-secondary">
              Max: <strong className="text-text-primary">{maxAmount}</strong>
              <button onClick={() => removeFilter("maxAmount")} className="hover:text-danger-light"><X className="w-3 h-3" /></button>
            </span>
          )}
          {startDate && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-border text-xs text-text-secondary">
              From: <strong className="text-text-primary">{startDate}</strong>
              <button onClick={() => removeFilter("startDate")} className="hover:text-danger-light"><X className="w-3 h-3" /></button>
            </span>
          )}
          {endDate && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface border border-border text-xs text-text-secondary">
              To: <strong className="text-text-primary">{endDate}</strong>
              <button onClick={() => removeFilter("endDate")} className="hover:text-danger-light"><X className="w-3 h-3" /></button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchFilterBar;
