import { useState } from "react";
import { motion } from "framer-motion";
import { Lightbulb, TrendingUp, Target } from "lucide-react";

const AIInsightsPage = () => {
  const [activeTab, setActiveTab] = useState("spending");

  const tabs = [
    { id: "spending", label: "Spending Insights", icon: TrendingUp },
    { id: "budget", label: "Budget Recommendations", icon: Target },
    { id: "savings", label: "Savings Tips", icon: Lightbulb },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary flex items-center gap-2">
          <Lightbulb className="w-6 h-6 text-yellow-500" />
          AI Insights
        </h1>
        <p className="text-text-muted text-sm mt-1">
          Get AI-powered insights on your spending habits and financial recommendations
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-border">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-3 font-medium transition-all border-b-2 ${
              activeTab === id
                ? "border-primary text-primary-light"
                : "border-transparent text-text-secondary hover:text-text-primary"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Content Area - Placeholder for Gemini Integration */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-surface-card border border-border rounded-2xl p-8 min-h-96 flex items-center justify-center"
      >
        <div className="text-center">
          <Lightbulb className="w-16 h-16 text-yellow-500/30 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-text-primary mb-2">
            AI Insights Coming Soon
          </h3>
          <p className="text-text-secondary">
            Google Gemini AI integration will provide personalized financial insights here.
            Check back soon!
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default AIInsightsPage;
