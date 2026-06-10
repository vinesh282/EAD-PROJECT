import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import BudgetAlertBanner from "./BudgetAlertBanner";
import AIChatWidget from "./AIChatWidget";

const Layout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-surface">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        isMobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main content area */}
      <motion.div
        initial={false}
        animate={{
          marginLeft: typeof window !== "undefined" && window.innerWidth >= 1024
            ? sidebarCollapsed ? 72 : 256
            : 0,
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="flex flex-col min-h-screen"
      >
        <Navbar
          user={user}
          onLogout={handleLogout}
          onMenuToggle={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        />

        {/* Budget alert banner – shown on all pages */}
        <BudgetAlertBanner />

        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </motion.div>

      {/* AI Chat Widget */}
      <AIChatWidget />
    </div>
  );
};

export default Layout;
