import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, AlertTriangle } from "lucide-react";
import axiosInstance from "../api/axiosInstance";

const SESSION_KEY = "budget_alerts_dismissed";

const BudgetAlertBanner = () => {
  const [alerts, setAlerts]         = useState([]);
  const [dismissed, setDismissed]   = useState(false);
  const [loaded, setLoaded]         = useState(false);

  useEffect(() => {
    // Check if user already dismissed this session
    if (sessionStorage.getItem(SESSION_KEY) === "true") {
      setDismissed(true);
      setLoaded(true);
      return;
    }

    const fetchAlerts = async () => {
      try {
        const { data } = await axiosInstance.get("/api/budget/alerts");
        setAlerts(data.alerts || []);
      } catch {
        // Silently fail – non-critical banner
      } finally {
        setLoaded(true);
      }
    };

    fetchAlerts();
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem(SESSION_KEY, "true");
  };

  if (!loaded || dismissed || alerts.length === 0) return null;

  const exceededAlerts = alerts.filter((a) => a.status === "exceeded");
  const warningAlerts  = alerts.filter((a) => a.status === "warning");
  const isExceeded     = exceededAlerts.length > 0;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className={`mx-4 lg:mx-6 mt-2 mb-0 rounded-xl border px-4 py-3 ${
          isExceeded
            ? "bg-red-500/10 border-red-500/30"
            : "bg-amber-500/10 border-amber-500/30"
        }`}
      >
        <div className="flex items-start gap-3">
          <span className="text-lg shrink-0 mt-0.5">
            {isExceeded ? "🚨" : "⚠️"}
          </span>

          <div className="flex-1 min-w-0 space-y-1">
            <p className={`text-xs font-semibold uppercase tracking-wide ${isExceeded ? "text-red-400" : "text-amber-400"}`}>
              {isExceeded ? "Budget Exceeded" : "Budget Warning"}
            </p>
            {alerts.map((alert, i) => (
              <p key={i} className={`text-sm ${alert.status === "exceeded" ? "text-red-300" : "text-amber-300"}`}>
                {alert.message}
              </p>
            ))}
          </div>

          <button
            onClick={handleDismiss}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
              isExceeded
                ? "hover:bg-red-500/10 text-red-400/70 hover:text-red-400"
                : "hover:bg-amber-500/10 text-amber-400/70 hover:text-amber-400"
            }`}
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BudgetAlertBanner;
