import { useState, useEffect, useRef } from "react";
import { Search, X, TrendingUp, TrendingDown, Clock, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useCurrency } from "../context/CurrencyContext";
import axiosInstance from "../api/axiosInstance";
import { format } from "date-fns";

const TABS = [
  { id: "all", label: "All" },
  { id: "income", label: "Income" },
  { id: "expense", label: "Expenses" },
];

const GlobalSearchModal = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  
  const { formatAmount } = useCurrency();
  const navigate = useNavigate();
  const inputRef = useRef(null);

  // Load recent searches on mount
  useEffect(() => {
    const saved = localStorage.getItem("expense_tracker_recent_searches");
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        // ignore parsing errors
      }
    }
  }, []);

  // Save recent search
  const saveRecentSearch = (term) => {
    if (!term || term.trim().length < 2) return;
    const updated = [term, ...recentSearches.filter(t => t !== term)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("expense_tracker_recent_searches", JSON.stringify(updated));
  };

  const removeRecentSearch = (term, e) => {
    e.stopPropagation();
    const updated = recentSearches.filter(t => t !== term);
    setRecentSearches(updated);
    localStorage.setItem("expense_tracker_recent_searches", JSON.stringify(updated));
  };

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      setQuery("");
      setResults([]);
    }
  }, [isOpen]);

  // Debounced search
  useEffect(() => {
    const fetchResults = async () => {
      if (query.trim().length < 2) {
        setResults([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await axiosInstance.get(`/api/search?q=${encodeURIComponent(query)}&type=${type}`);
        setResults(res.data.results || []);
      } catch (error) {
        console.error("Global search error:", error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchResults();
    }, 400);

    return () => clearTimeout(timer);
  }, [query, type]);

  const handleResultClick = (item) => {
    saveRecentSearch(query);
    onClose();
    // Navigate with highlight parameter
    navigate(`/dashboard/${item.type}s?highlight=${item._id}`);
  };

  const handleRecentClick = (term) => {
    setQuery(term);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4 sm:px-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl bg-surface-card border border-border shadow-2xl rounded-2xl overflow-hidden flex flex-col max-h-[80vh]"
        >
          {/* Header / Input */}
          <div className="flex items-center gap-3 px-4 py-4 border-b border-border shrink-0">
            <Search className="w-5 h-5 text-text-muted shrink-0" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search descriptions..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent text-text-primary placeholder:text-text-muted focus:outline-none text-lg"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="p-1 rounded-md text-text-muted hover:bg-surface-hover hover:text-text-primary cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <div className="hidden sm:flex px-2 py-1 rounded bg-surface border border-border text-[10px] text-text-muted font-medium ml-2">
              ESC
            </div>
          </div>

          {/* Type Tabs */}
          <div className="flex px-2 pt-2 border-b border-border shrink-0 bg-surface/30">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setType(tab.id)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                  type === tab.id
                    ? "border-primary text-primary-light"
                    : "border-transparent text-text-secondary hover:text-text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                <p className="mt-4 text-sm text-text-muted">Searching...</p>
              </div>
            ) : query.trim().length < 2 ? (
              /* Recent Searches */
              recentSearches.length > 0 ? (
                <div className="py-2">
                  <h4 className="px-3 text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">
                    Recent Searches
                  </h4>
                  {recentSearches.map((term, i) => (
                    <div
                      key={i}
                      onClick={() => handleRecentClick(term)}
                      className="group flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-surface-hover cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-3 text-text-secondary group-hover:text-text-primary">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">{term}</span>
                      </div>
                      <button
                        onClick={(e) => removeRecentSearch(term, e)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-text-muted hover:text-danger transition-all cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <div className="w-12 h-12 bg-surface rounded-full flex items-center justify-center mb-3">
                    <Search className="w-6 h-6 text-text-muted opacity-50" />
                  </div>
                  <p className="text-sm text-text-muted">Type at least 2 characters to search</p>
                </div>
              )
            ) : results.length === 0 ? (
              /* No Results */
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <p className="text-base font-medium text-text-primary mb-1">No results found for "{query}"</p>
                <p className="text-sm text-text-muted">Try adjusting your search or filters</p>
              </div>
            ) : (
              /* Results List */
              <div className="space-y-1">
                {results.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => handleResultClick(item)}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 p-3 rounded-xl hover:bg-surface-hover cursor-pointer transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        item.type === "income" ? "bg-success/10 text-success" : "bg-danger/10 text-danger-light"
                      }`}>
                        {item.type === "income" ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-sm font-semibold text-text-primary truncate">
                            {item.description}
                          </span>
                          <span className="text-[10px] font-medium px-1.5 py-0.5 bg-surface border border-border rounded text-text-secondary hidden sm:inline-block">
                            {item.category}
                          </span>
                        </div>
                        <div className="text-xs text-text-muted flex items-center gap-2">
                          <span>{format(new Date(item.date), "MMM d, yyyy")}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 pl-11 sm:pl-0">
                      <span className={`text-sm font-bold whitespace-nowrap ${
                        item.type === "income" ? "text-success" : "text-text-primary"
                      }`}>
                        {item.type === "income" ? "+" : "-"}{formatAmount(item.amount, item.currency)}
                      </span>
                      <ArrowRight className="w-4 h-4 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0 transform duration-200" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Footer */}
          <div className="px-4 py-2 border-t border-border shrink-0 bg-surface/50 text-xs text-text-muted flex justify-between items-center">
            <span>
              {results.length > 0 ? `${results.length} results` : "Global search"}
            </span>
            <span className="hidden sm:inline">Use <kbd className="font-sans px-1 py-0.5 bg-surface border border-border rounded">↑</kbd> <kbd className="font-sans px-1 py-0.5 bg-surface border border-border rounded">↓</kbd> to navigate</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default GlobalSearchModal;
