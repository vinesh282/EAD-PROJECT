import { formatCurrency } from "../utils/helpers";
import { motion } from "framer-motion";

const COLORS = [
  "bg-primary",
  "bg-success",
  "bg-warning",
  "bg-danger",
  "bg-primary-light",
];

const CategoryBreakdown = ({ data = [] }) => {
  const top5 = [...data]
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const maxVal = top5[0]?.total || 1;
  const totalAll = top5.reduce((s, d) => s + d.total, 0) || 1;

  if (top5.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-text-muted text-sm">
        No category data available
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {top5.map((item, idx) => {
        const widthPct = (item.total / maxVal) * 100;
        const sharePct = ((item.total / totalAll) * 100).toFixed(1);
        return (
          <div key={item.category || idx} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary font-medium">{item.category}</span>
              <div className="flex items-center gap-2">
                <span className="text-text-muted text-xs">{sharePct}%</span>
                <span className="text-text-primary font-semibold">{formatCurrency(item.total)}</span>
              </div>
            </div>
            <div className="h-2 bg-surface rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${widthPct}%` }}
                transition={{ duration: 0.6, delay: idx * 0.08 }}
                className={`h-full rounded-full ${COLORS[idx % COLORS.length]}`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CategoryBreakdown;
