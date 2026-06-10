import { useState, useRef, useEffect } from "react";
import { ChevronDown, LogOut, User, Menu, Wallet, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import CurrencySelector from "./CurrencySelector";
import NotificationBell from "./NotificationBell";

const Navbar = ({ user, onLogout, onMenuToggle }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <nav className="h-16 bg-surface-card/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-4 lg:px-6 sticky top-0 z-40">
      {/* Left: hamburger + logo */}
      <div className="flex items-center gap-3">
        <button
          id="navbar-menu-toggle"
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-lg hover:bg-surface-hover text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link
          to="/dashboard"
          className="flex items-center gap-2 lg:hidden"
        >
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Wallet className="w-4 h-4 text-primary-light" />
          </div>
          <span className="font-bold text-text-primary">
            Expense<span className="text-primary-light">Tracker</span>
          </span>
        </Link>
      </div>

      {/* Right: currency, notifications & user dropdown */}
      <div className="relative ml-auto flex items-center gap-2 sm:gap-3" ref={dropdownRef}>
        <button
          onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', metaKey: true }))}
          className="p-2 rounded-xl text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-all flex items-center gap-2 cursor-pointer focus:outline-none"
          title="Search"
        >
          <Search className="w-5 h-5" />
          <span className="hidden lg:flex items-center gap-1 text-[10px] font-medium text-text-muted px-1.5 py-0.5 rounded border border-border bg-surface">
            ⌘K
          </span>
        </button>
        
        <div className="hidden sm:block">
          <CurrencySelector />
        </div>
        
        <NotificationBell />
        
        <button
          id="navbar-user-dropdown"
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg hover:bg-surface-hover transition-colors cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary-light text-xs font-semibold">
            {initials}
          </div>
          <span className="hidden sm:block text-sm font-medium text-text-primary max-w-[120px] truncate">
            {user?.name || "User"}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-text-muted transition-transform duration-200 ${
              dropdownOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence>
          {dropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-2 w-64 bg-surface-card border border-border rounded-xl shadow-2xl shadow-black/30 overflow-hidden z-50"
            >
              {/* User info */}
              <div className="px-4 py-3 border-b border-border">
                <p className="text-sm font-medium text-text-primary truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-text-muted truncate mt-0.5">
                  {user?.email}
                </p>
              </div>

              {/* Menu items */}
              <div className="py-1">
                <Link
                  to="/dashboard/profile"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors"
                >
                  <User className="w-4 h-4" />
                  Profile
                </Link>
                <button
                  id="navbar-logout-btn"
                  onClick={() => {
                    setDropdownOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-danger-light hover:bg-danger/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

export default Navbar;
