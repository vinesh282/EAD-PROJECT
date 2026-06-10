import { useState, useEffect, useCallback } from "react";
import { Edit2, Save, X, Lock, LogOut, User, Mail, Calendar, Shield } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/helpers";
import CurrencySelector from "../components/CurrencySelector";
import { useCurrency } from "../context/CurrencyContext";

// ── Change Password Modal ────────────────────────────────────────────────────
const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [current, setCurrent] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const reset = () => { setCurrent(""); setNewPwd(""); setConfirm(""); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!current || !newPwd || !confirm) { toast.error("All fields are required"); return; }
    if (newPwd.length < 8) { toast.error("New password must be at least 8 characters"); return; }
    if (newPwd !== confirm) { toast.error("Passwords do not match"); return; }
    setLoading(true);
    try {
      await axiosInstance.put("/api/users/password", { currentPassword: current, newPassword: newPwd });
      toast.success("Password updated successfully");
      reset();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => { reset(); onClose(); };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={handleClose} />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div className="bg-surface-card border border-border rounded-2xl shadow-2xl shadow-black/40 w-full max-w-md pointer-events-auto"
              onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <h2 className="text-lg font-semibold text-text-primary">Change Password</h2>
                <button onClick={handleClose} className="p-2 rounded-lg hover:bg-surface-hover text-text-muted hover:text-text-primary transition-colors cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                {[
                  { id: "cp-current", label: "Current Password", value: current, set: setCurrent, placeholder: "Enter current password" },
                  { id: "cp-new", label: "New Password", value: newPwd, set: setNewPwd, placeholder: "Min 8 characters" },
                  { id: "cp-confirm", label: "Confirm New Password", value: confirm, set: setConfirm, placeholder: "Repeat new password" },
                ].map(({ id, label, value, set, placeholder }) => (
                  <div key={id}>
                    <label className="block text-sm font-medium text-text-secondary mb-1.5">{label}</label>
                    <input id={id} type="password" value={value} onChange={(e) => set(e.target.value)} placeholder={placeholder}
                      className="w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-sm" />
                  </div>
                ))}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={handleClose} className="flex-1 py-2.5 bg-surface-hover text-text-secondary font-medium rounded-lg transition-colors cursor-pointer text-sm">Cancel</button>
                  <button id="cp-submit" type="submit" disabled={loading}
                    className="flex-1 py-2.5 bg-primary hover:bg-primary-light text-white font-medium rounded-lg transition-all cursor-pointer text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                    {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Lock className="w-4 h-4" />Update</>}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// ── Profile Page ─────────────────────────────────────────────────────────────
const ProfilePage = () => {
  const { user: ctxUser, setUser, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { userCurrency, currencies } = useCurrency();

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axiosInstance.get("/api/users/me");
      setProfile(data);
      setName(data.name || "");
      setEmail(data.email || "");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const handleSave = async () => {
    if (!name.trim()) { toast.error("Name is required"); return; }
    setSaving(true);
    try {
      const { data } = await axiosInstance.put("/api/users/profile", { name: name.trim(), email });
      setProfile(data);
      setUser({ name: data.name, email: data.email });
      setEditMode(false);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setName(profile?.name || "");
    setEmail(profile?.email || "");
    setEditMode(false);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await new Promise((r) => setTimeout(r, 400));
    logout();
  };

  const initials = getInitials(profile?.name || ctxUser?.name || "U");
  const memberSince = profile?.createdAt ? format(new Date(profile.createdAt), "MMMM dd, yyyy") : "—";
  
  const currentCurrencyObj = currencies.find(c => c.code === userCurrency) || { name: "Pakistani Rupee", symbol: "Rs." };

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(3)].map((_, i) => <div key={i} className="bg-surface-card border border-border rounded-2xl p-6 h-36 animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Profile</h1>
        <p className="text-text-muted text-sm mt-0.5">Manage your account settings</p>
      </div>

      {/* Section 1 — Profile Info */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="bg-surface-card border border-border rounded-2xl p-6">
        <div className="flex items-start justify-between mb-6">
          <h2 className="text-base font-semibold text-text-primary">Personal Information</h2>
          {!editMode ? (
            <button onClick={() => setEditMode(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-primary/10 text-primary-light hover:bg-primary/20 transition-colors cursor-pointer">
              <Edit2 className="w-3.5 h-3.5" />Edit
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={handleCancel} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-surface-hover text-text-secondary cursor-pointer hover:text-text-primary transition-colors">
                <X className="w-3.5 h-3.5" />Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-primary text-white cursor-pointer hover:bg-primary-light transition-colors disabled:opacity-50">
                {saving ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Save
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 mb-6">
          <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center text-primary-light text-2xl font-bold shrink-0">
            {initials}
          </div>
          <div>
            <p className="text-lg font-semibold text-text-primary">{profile?.name}</p>
            <p className="text-sm text-text-muted">{profile?.email}</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-text-secondary mb-1.5">
              <User className="w-3.5 h-3.5" />Full Name
            </label>
            {editMode ? (
              <input id="profile-name" type="text" value={name} onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-sm" />
            ) : (
              <p className="px-4 py-2.5 bg-surface rounded-lg text-text-primary text-sm">{profile?.name}</p>
            )}
          </div>
          {/* Email */}
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-text-secondary mb-1.5">
              <Mail className="w-3.5 h-3.5" />Email Address
            </label>
            {editMode ? (
              <input id="profile-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 bg-surface border border-border rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-sm" />
            ) : (
              <p className="px-4 py-2.5 bg-surface rounded-lg text-text-primary text-sm">{profile?.email}</p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Section 2 — Security */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}
        className="bg-surface-card border border-border rounded-2xl p-6">
        <h2 className="text-base font-semibold text-text-primary mb-5">Security</h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={() => setShowPwdModal(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl bg-surface-hover hover:bg-border text-text-primary transition-colors cursor-pointer">
            <Lock className="w-4 h-4" />Change Password
          </button>
          <button id="profile-logout-btn" onClick={handleLogout} disabled={loggingOut}
            className="flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl bg-danger/10 hover:bg-danger/20 text-danger-light transition-colors cursor-pointer disabled:opacity-50">
            {loggingOut ? <div className="w-4 h-4 border-2 border-danger-light/30 border-t-danger-light rounded-full animate-spin" /> : <LogOut className="w-4 h-4" />}
            {loggingOut ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </motion.div>

      {/* Section 2.5 — Currency */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}
        className="bg-surface-card border border-border rounded-2xl p-6">
        <h2 className="text-base font-semibold text-text-primary mb-5">Preferred Currency</h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg font-bold text-text-primary">{userCurrency}</span>
              <span className="text-sm font-medium text-text-secondary">({currentCurrencyObj.symbol})</span>
            </div>
            <p className="text-xs text-text-muted">{currentCurrencyObj.name}</p>
            <p className="text-xs text-primary-light mt-2 italic">All amounts will be displayed in your preferred currency</p>
          </div>
          <CurrencySelector />
        </div>
      </motion.div>

      {/* Section 3 — Account Stats */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}
        className="bg-surface-card border border-border rounded-2xl p-6">
        <h2 className="text-base font-semibold text-text-primary mb-5">Account Info</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { icon: Calendar, label: "Member Since", value: memberSince },
            { icon: Shield, label: "Account Status", value: "Active" },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 p-4 bg-surface rounded-xl">
              <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-primary-light" />
              </div>
              <div>
                <p className="text-xs text-text-muted">{label}</p>
                <p className="text-sm font-medium text-text-primary mt-0.5">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <ChangePasswordModal isOpen={showPwdModal} onClose={() => setShowPwdModal(false)} />
    </div>
  );
};

export default ProfilePage;
