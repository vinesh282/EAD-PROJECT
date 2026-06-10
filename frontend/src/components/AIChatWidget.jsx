import { useState } from "react";
import { Lightbulb, Send, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const AIChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 text-white shadow-lg hover:shadow-xl flex items-center justify-center transition-all z-40"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        title="Ask AI Assistant"
      >
        <Lightbulb className="w-6 h-6" />
      </motion.button>

      {/* Chat Popup */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-96 max-w-[90vw] bg-surface-card border border-border rounded-2xl shadow-2xl z-40"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
                  <Lightbulb className="w-4 h-4 text-yellow-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-text-primary text-sm">
                    AI Assistant
                  </h3>
                  <p className="text-xs text-text-muted">Coming soon</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-surface-hover rounded-lg transition-colors text-text-secondary hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message Area - Placeholder */}
            <div className="h-64 p-4 flex items-center justify-center text-center">
              <div>
                <Lightbulb className="w-12 h-12 text-yellow-500/30 mx-auto mb-3" />
                <p className="text-text-secondary text-sm">
                  Ask me about your spending, budgets, and financial insights!
                </p>
                <p className="text-text-muted text-xs mt-2">
                  (Powered by Google Gemini AI)
                </p>
              </div>
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-border flex gap-2">
              <input
                type="text"
                placeholder="Ask AI..."
                disabled
                className="flex-1 px-3 py-2 bg-surface border border-border rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none text-sm disabled:opacity-50"
              />
              <button
                disabled
                className="p-2 bg-yellow-500/20 text-yellow-500 rounded-lg hover:bg-yellow-500/30 transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChatWidget;
