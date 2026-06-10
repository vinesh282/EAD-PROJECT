import { useState } from "react";
import { formatDistanceToNow, format, isToday, isYesterday, isThisWeek } from "date-fns";
import { Bell, CheckCircle2, Trash2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../context/NotificationContext";

const TABS = [
  { id: "all", label: "All Notifications" },
  { id: "unread", label: "Unread" },
  { id: "budget", label: "Budget Alerts" },
  { id: "recurring", label: "Recurring" },
];

const NotificationsPage = () => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
  } = useNotifications();
  
  const [activeTab, setActiveTab] = useState("all");
  const navigate = useNavigate();

  // Filter notifications
  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === "unread") return !n.isRead;
    if (activeTab === "budget") return n.type.includes("budget");
    if (activeTab === "recurring") return n.type.includes("recurring");
    return true; // "all"
  });

  // Group notifications by date
  const groupNotifications = (notifs) => {
    const groups = {
      Today: [],
      Yesterday: [],
      "This Week": [],
      Older: [],
    };

    notifs.forEach((n) => {
      const date = new Date(n.createdAt);
      if (isToday(date)) groups.Today.push(n);
      else if (isYesterday(date)) groups.Yesterday.push(n);
      else if (isThisWeek(date)) groups["This Week"].push(n);
      else groups.Older.push(n);
    });

    return Object.entries(groups).filter(([_, items]) => items.length > 0);
  };

  const groupedData = groupNotifications(filteredNotifications);

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) {
      markAsRead(notification._id);
    }
    if (notification.link) {
      navigate(notification.link);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary mb-1">Notifications</h1>
          <p className="text-sm text-text-muted">Manage your alerts and updates.</p>
        </div>
        
        <div className="flex items-center gap-3">
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary-light hover:bg-primary hover:text-white rounded-xl text-sm font-medium transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button
              onClick={clearAll}
              className="flex items-center gap-2 px-4 py-2 bg-surface hover:bg-danger hover:text-white border border-border hover:border-danger text-text-secondary rounded-xl text-sm font-medium transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto custom-scrollbar pb-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
              activeTab === tab.id
                ? "bg-primary text-white shadow-lg shadow-primary/25"
                : "bg-surface-card border border-border text-text-secondary hover:text-text-primary hover:bg-surface-hover"
            }`}
          >
            {tab.label}
            {tab.id === "unread" && unreadCount > 0 && (
              <span className={`ml-2 px-1.5 py-0.5 rounded-md text-[10px] ${
                activeTab === tab.id ? "bg-white/20 text-white" : "bg-danger/10 text-danger-light"
              }`}>
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="space-y-6">
        {groupedData.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 px-4 text-center bg-surface-card border border-border rounded-2xl"
          >
            <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mb-4">
              <Bell className="w-8 h-8 text-text-muted opacity-50" />
            </div>
            <h3 className="text-lg font-semibold text-text-primary mb-1">
              No notifications found
            </h3>
            <p className="text-sm text-text-muted max-w-sm">
              {activeTab === "all"
                ? "You're all caught up! We'll let you know when there's something new."
                : `You don't have any ${activeTab} notifications right now.`}
            </p>
          </motion.div>
        ) : (
          groupedData.map(([groupName, items]) => (
            <motion.div
              key={groupName}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              <h2 className="text-xs font-bold tracking-wider text-text-muted uppercase ml-2">
                {groupName}
              </h2>
              <div className="bg-surface-card border border-border rounded-2xl overflow-hidden divide-y divide-border/50 shadow-sm">
                <AnimatePresence initial={false}>
                  {items.map((notification) => (
                    <motion.div
                      key={notification._id}
                      layout
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className={`group relative flex gap-4 p-5 transition-colors ${
                        notification.link ? "cursor-pointer hover:bg-surface-hover" : ""
                      } ${!notification.isRead ? "bg-primary/5" : ""}`}
                      onClick={() => notification.link && handleNotificationClick(notification)}
                    >
                      {!notification.isRead && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />
                      )}
                      
                      <div className="text-3xl leading-none shrink-0 select-none flex items-start mt-1">
                        {notification.icon}
                      </div>
                      
                      <div className="flex-1 min-w-0 pr-10">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 mb-1">
                          <h4 className={`text-base font-semibold truncate ${notification.isRead ? "text-text-secondary" : "text-text-primary"}`}>
                            {notification.title}
                          </h4>
                          <span className="text-xs font-medium text-text-muted shrink-0 flex items-center gap-1.5">
                            {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                            <span className="hidden sm:inline">•</span>
                            <span className="hidden sm:inline text-[10px]">
                              {format(new Date(notification.createdAt), "h:mm a")}
                            </span>
                          </span>
                        </div>
                        <p className={`text-sm ${notification.isRead ? "text-text-muted" : "text-text-secondary"}`}>
                          {notification.message}
                        </p>
                      </div>

                      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!notification.isRead && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              markAsRead(notification._id);
                            }}
                            className="p-2 text-primary-light hover:text-primary hover:bg-primary/10 rounded-xl transition-colors cursor-pointer"
                            title="Mark as read"
                          >
                            <CheckCircle2 className="w-4.5 h-4.5" />
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(notification._id);
                          }}
                          className="p-2 text-text-muted hover:text-danger hover:bg-danger/10 rounded-xl transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <X className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
