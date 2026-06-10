import { TrendingUp, TrendingDown } from "lucide-react";
import { motion } from "framer-motion";

const StatsCard = ({ title, value, icon: Icon, color = "primary", change }) => {
  const colorMap = {
    primary: "bg-primary/15 text-primary-light",
    success: "bg-success/15 text-success-light",
    danger: "bg-danger/15 text-danger-light",
    warning: "bg-warning/15 text-warning-light",
  };

  const isPositive = change !== undefined && parseFloat(change) >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-surface-card border border-border rounded-2xl p-5 shadow-lg shadow-black/10 flex flex-col gap-4"
    >
      <div className="flex items-start justify-between">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${colorMap[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {change !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${isPositive ? "bg-success/10 text-success-light" : "bg-danger/10 text-danger-light"}`}>
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(parseFloat(change)).toFixed(1)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-text-muted text-xs font-medium uppercase tracking-wider mb-1">{title}</p>
        <p className="text-2xl font-bold text-text-primary">{value}</p>
      </div>
    </motion.div>
  );
};

export default StatsCard;
