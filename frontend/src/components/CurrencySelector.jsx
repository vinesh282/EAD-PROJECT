import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { useCurrency } from "../context/CurrencyContext";

const FLAGS = {
  PKR: "🇵🇰",
  USD: "🇺🇸",
  EUR: "🇪🇺",
  GBP: "🇬🇧",
  AED: "🇦🇪",
  SAR: "🇸🇦",
  INR: "🇮🇳",
  CAD: "🇨🇦",
  AUD: "🇦🇺",
};

const CurrencySelector = () => {
  const { userCurrency, currencies, changeCurrency } = useCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = async (code) => {
    setIsOpen(false);
    if (code !== userCurrency) {
      try {
        await changeCurrency(code);
      } catch (e) {
        // Error handled in context with toast
      }
    }
  };

  const currentFlag = FLAGS[userCurrency] || "🌐";

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-hover border border-border text-text-primary text-sm font-medium transition-colors cursor-pointer"
      >
        <span className="text-base leading-none">{currentFlag}</span>
        <span className="hidden sm:inline-block">{userCurrency}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-text-muted transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-48 bg-surface-card border border-border rounded-xl shadow-2xl shadow-black/30 overflow-hidden z-50 py-1"
          >
            <div className="px-3 py-2 border-b border-border mb-1">
              <p className="text-xs font-medium text-text-muted">Select Currency</p>
            </div>
            <div className="max-h-64 overflow-y-auto custom-scrollbar">
              {currencies.map((c) => (
                <button
                  key={c.code}
                  onClick={() => handleSelect(c.code)}
                  className={`w-full flex items-center justify-between px-4 py-2 text-sm transition-colors cursor-pointer ${
                    userCurrency === c.code
                      ? "bg-primary/10 text-primary-light font-medium"
                      : "text-text-secondary hover:text-text-primary hover:bg-surface-hover"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base leading-none">{FLAGS[c.code] || "🌐"}</span>
                    <span>{c.code}</span>
                  </div>
                  <span className="text-text-muted text-xs">{c.symbol}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CurrencySelector;
