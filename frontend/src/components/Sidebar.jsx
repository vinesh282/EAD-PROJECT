import { useLocation, Link } from "react-router-dom";
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  User,
  LogOut,
  ChevronLeft,
  Wallet,
  X,
  Target,
  RefreshCw,
  Bell,
  Lightbulb,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNotifications } from "../context/NotificationContext";

const menuItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Income",
    path: "/dashboard/income",
    icon: TrendingUp,
  },
  {
    label: "Expenses",
    path: "/dashboard/expenses",
    icon: TrendingDown,
  },
  {
    label: "Budget",
    path: "/dashboard/budget",
    icon: Target,
  },
  {
    label: "Recurring",
    path: "/dashboard/recurring",
    icon: RefreshCw,
  },
  {
    label: "Notifications",
    path: "/dashboard/notifications",
    icon: Bell,
  },
  {
    label: "AI Insights",
    path: "/dashboard/ai-insights",
    icon: Lightbulb,
  },
  {
    label: "Profile",
    path: "/dashboard/profile",
    icon: User,
  },
];

const Sidebar = ({
  collapsed,
  onToggleCollapse,
  isMobileOpen,
  onMobileClose,
  user,
  onLogout,
}) => {
  const { pathname } = useLocation();
  const { unreadCount } = useNotifications();

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  const isActive = (path) => {
    if (path === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(path);
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-border shrink-0">
        {(!collapsed || isMobile) && (
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5 text-primary-light" />
            </div>
            <span className="font-bold text-text-primary text-lg whitespace-nowrap">
              Expense<span className="text-primary-light">Tracker</span>
            </span>
          </Link>
        )}

        {collapsed && !isMobile && (
          <div className="w-full flex justify-center">
            <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-primary-light" />
            </div>
          </div>
        )}

        {isMobile ? (
          <button
            onClick={onMobileClose}
            className="p-1.5 rounded-lg hover:bg-surface-hover text-text-muted hover:text-text-primary transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            id="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1.5 rounded-lg hover:bg-surface-hover text-text-muted hover:text-text-primary transition-colors cursor-pointer"
          >
            <ChevronLeft
              className={`w-4 h-4 transition-transform duration-300 ${
                collapsed ? "rotate-180" : ""
              }`}
            />
          </button>
        )}
      </div>

      {/* Menu items */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const active = isActive(item.path);
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={isMobile ? onMobileClose : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative ${
                active
                  ? "bg-primary/15 text-primary-light"
                  : "text-text-secondary hover:text-text-primary hover:bg-surface-hover"
              }`}
              title={collapsed && !isMobile ? item.label : undefined}
            >
              {active && (
                <motion.div
                  layoutId={isMobile ? "mobile-active" : "desktop-active"}
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary-light rounded-r-full"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <Icon className="w-5 h-5 shrink-0" />
              {(!collapsed || isMobile) && (
                <>
                  <span className="whitespace-nowrap flex-1">{item.label}</span>
                  {item.label === "Notifications" && unreadCount > 0 && (
                    <span className="flex items-center justify-center min-w-[20px] h-5 px-1 bg-danger text-white text-[10px] font-bold rounded-full ml-auto">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </>
              )}
              {collapsed && !isMobile && item.label === "Notifications" && unreadCount > 0 && (
                <span className="absolute top-2 right-2 flex items-center justify-center min-w-[14px] h-[14px] px-0.5 bg-danger text-white text-[8px] font-bold rounded-full border-2 border-surface-card">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom user section */}
      <div className="border-t border-border p-3 shrink-0">
        {(!collapsed || isMobile) ? (
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary-light text-xs font-semibold shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text-primary truncate">
                {user?.name}
              </p>
              <p className="text-xs text-text-muted truncate">{user?.email}</p>
            </div>
            <button
              id="sidebar-logout-btn"
              onClick={onLogout}
              className="p-1.5 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger-light transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary-light text-xs font-semibold">
              {initials}
            </div>
            <button
              onClick={onLogout}
              className="p-1.5 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger-light transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 72 : 256 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 bg-surface-card border-r border-border z-30 overflow-hidden"
      >
        {sidebarContent(false)}
      </motion.aside>

      {/* Mobile overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={onMobileClose}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed left-0 top-0 bottom-0 w-[280px] bg-surface-card border-r border-border z-50 lg:hidden flex flex-col"
            >
              {sidebarContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
