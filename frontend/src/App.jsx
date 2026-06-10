import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import { CurrencyProvider } from "./context/CurrencyContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import IncomePage from "./pages/IncomePage";
import ExpensePage from "./pages/ExpensePage";
import ProfilePage from "./pages/ProfilePage";
import BudgetPage from "./pages/BudgetPage";
import RecurringPage from "./pages/RecurringPage";
import NotificationsPage from "./pages/NotificationsPage";
import AIInsightsPage from "./pages/AIInsightsPage";
import GlobalSearchModal from "./components/GlobalSearchModal";

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

const App = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <CurrencyProvider>
          <NotificationProvider>
            <Toaster
              position="bottom-right"
              toastOptions={{
                duration: 3500,
                style: {
                  background: "#1E293B",
                  color: "#F1F5F9",
                  border: "1px solid #334155",
                  borderRadius: "12px",
                  fontSize: "14px",
                },
                success: { iconTheme: { primary: "#10B981", secondary: "#1E293B" } },
                error:   { iconTheme: { primary: "#EF4444", secondary: "#1E293B" } },
              }}
            />
            <ScrollToTop />
            <Routes>
              {/* Public */}
              <Route path="/login"  element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Protected */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index            element={<Dashboard />} />
                <Route path="income"   element={<IncomePage />} />
                <Route path="expenses" element={<ExpensePage />} />
                <Route path="profile"  element={<ProfilePage />} />
                <Route path="budget"    element={<BudgetPage />} />
                <Route path="recurring" element={<RecurringPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="ai-insights" element={<AIInsightsPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
            <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
          </NotificationProvider>
        </CurrencyProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
