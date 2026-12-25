import { useEffect, useMemo, useState } from "react";

import {
  Bell,
  CheckCheck,
  Trash2,
  Clock,
  AlertTriangle,
  FileText,
  Plane,
  Search,
  RefreshCw,
  Check,
  Filter,
  X,
} from "lucide-react";

import { toast } from "react-toastify";

import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import api from "../services/api";

import "../styles/reminders.css";

function Reminders() {
  const [collapsed, setCollapsed] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [unreadCount, setUnreadCount] = useState(0);

  const [activeFilter, setActiveFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [search, setSearch] = useState("");

  const [actionLoading, setActionLoading] = useState(null);

  // FETCH NOTIFICATIONS
  const fetchNotifications = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);

      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // FILTER NOTIFICATIONS
  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const matchesStatus =
        activeFilter === "All" ||
        (activeFilter === "Unread" && !notification.isRead) ||
        (activeFilter === "Read" && notification.isRead);

      const matchesType =
        typeFilter === "All" ||
        notification.type === typeFilter.toLowerCase();

      const query = search.toLowerCase();

      const matchesSearch =
        notification.title?.toLowerCase().includes(query) ||
        notification.message?.toLowerCase().includes(query) ||
        notification.document?.documentName
          ?.toLowerCase()
          .includes(query);

      return matchesStatus && matchesType && matchesSearch;
    });
  }, [notifications, activeFilter, typeFilter, search]);

  // MARK SINGLE AS READ
  const markAsRead = async (id) => {
    try {
      setActionLoading(id);

      const response = await api.patch(
        `/notifications/${id}/read`
      );

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );

      setUnreadCount(response.data.unreadCount ?? 0);

      toast.success("Notification marked as read.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to update notification."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // MARK ALL AS READ
  const markAllAsRead = async () => {
    try {
      setActionLoading("all");

      await api.patch("/notifications/read-all");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );

      setUnreadCount(0);

      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to update notifications."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // DELETE NOTIFICATION
  const deleteNotification = async (id) => {
    try {
      setActionLoading(id);

      const response = await api.delete(
        `/notifications/${id}`
      );

      setNotifications((previous) =>
        previous.filter(
          (notification) => notification._id !== id
        )
      );

      setUnreadCount(response.data.unreadCount ?? 0);

      toast.success("Notification deleted.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to delete notification."
      );
    } finally {
      setActionLoading(null);
    }
  };

  // NOTIFICATION ICON
  const getNotificationIcon = (type) => {
    switch (type) {
      case "expiry":
        return <AlertTriangle size={22} />;

      case "travel":
        return <Plane size={22} />;

      case "system":
        return <Bell size={22} />;

      default:
        return <FileText size={22} />;
    }
  };

  // NOTIFICATION STYLE
  const getNotificationClass = (type) => {
    switch (type) {
      case "expiry":
        return "expiry";

      case "travel":
        return "travel";

      case "system":
        return "system";

      default:
        return "default";
    }
  };

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const readCount = notifications.length - unreadCount;

  return (
    <div className="dashboard-layout">

      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <main
        className={`dashboard-main ${
          collapsed ? "expanded" : ""
        }`}
      >

        <Topbar />

        <div className="reminders-page">

          {/* HEADER */}
          <div className="reminders-header">

            <div>
              <span className="reminders-label">
                NOTIFICATION CENTER
              </span>

              <h1>Reminders & Notifications</h1>

              <p>
                Stay updated about your travel documents
                and important expiry dates.
              </p>
            </div>

            <div className="reminders-header-actions">

              <button
                className="reminder-refresh-btn"
                onClick={() => fetchNotifications(false)}
                disabled={refreshing}
                title="Refresh notifications"
              >
                <RefreshCw
                  size={17}
                  className={refreshing ? "refresh-spinning" : ""}
                />
              </button>

              <div className="reminder-bell">
                <Bell size={25} />

                <span>{unreadCount}</span>
              </div>

            </div>

          </div>

          {/* STATISTICS */}
          <div className="reminder-stats">

            <div className="reminder-stat-card">
              <div className="reminder-stat-icon blue">
                <Bell size={22} />
              </div>

              <div>
                <h3>{notifications.length}</h3>
                <p>Total Notifications</p>
              </div>
            </div>

            <div className="reminder-stat-card">
              <div className="reminder-stat-icon orange">
                <AlertTriangle size={22} />
              </div>

              <div>
                <h3>{unreadCount}</h3>
                <p>Unread Notifications</p>
              </div>
            </div>

            <div className="reminder-stat-card">
              <div className="reminder-stat-icon green">
                <CheckCheck size={22} />
              </div>

              <div>
                <h3>{readCount}</h3>
                <p>Read Notifications</p>
              </div>
            </div>

          </div>

          {/* NOTIFICATION SECTION */}
          <div className="notification-section">

            <div className="notification-section-header">

              <div>
                <h2>All Notifications</h2>

                <p>
                  {filteredNotifications.length} notifications found
                </p>
              </div>

              <div className="notification-header-actions">

                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    disabled={actionLoading === "all"}
                  >
                    <CheckCheck size={16} />

                    {actionLoading === "all"
                      ? "Please wait..."
                      : "Mark all as read"}
                  </button>
                )}

              </div>

            </div>

            {/* SEARCH AND FILTERS */}
            <div className="notification-toolbar">

              <div className="notification-search">
                <Search size={17} />

                <input
                  type="text"
                  placeholder="Search notifications..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {search && (
                  <button
                    onClick={() => setSearch("")}
                    title="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="notification-filter">
                <Filter size={16} />

                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="All">All Types</option>
                  <option value="Expiry">Expiry</option>
                  <option value="Travel">Travel</option>
                  <option value="System">System</option>
                </select>
              </div>

            </div>

            {/* STATUS FILTER TABS */}
            <div className="notification-tabs">

              {["All", "Unread", "Read"].map((filter) => (
                <button
                  key={filter}
                  className={
                    activeFilter === filter ? "active" : ""
                  }
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}

                  {filter === "Unread" && unreadCount > 0 && (
                    <span>{unreadCount}</span>
                  )}
                </button>
              ))}

            </div>

            {/* NOTIFICATION LIST */}
            {loading ? (
              <div className="notification-empty">
                <RefreshCw className="refresh-spinning" size={25} />

                <p>Loading notifications...</p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="notification-empty">

                <div className="notification-empty-icon">
                  <Bell size={36} />
                </div>

                <h3>No notifications found</h3>

                <p>
                  {notifications.length === 0
                    ? "Your document expiry reminders will appear here."
                    : "Try changing your search or filter."}
                </p>

              </div>
            ) : (
              <div className="notification-list">

                {filteredNotifications.map((notification) => (

                  <div
                    className={`notification-card ${
                      !notification.isRead ? "unread" : ""
                    }`}
                    key={notification._id}
                  >

                    {/* ICON */}
                    <div
                      className={`notification-icon ${getNotificationClass(
                        notification.type
                      )}`}
                    >
                      {getNotificationIcon(notification.type)}
                    </div>

                    {/* CONTENT */}
                    <div className="notification-content">

                      <div className="notification-title-row">

                        <h3>{notification.title}</h3>

                        {!notification.isRead && (
                          <span className="notification-unread-badge">
                            New
                          </span>
                        )}

                      </div>

                      <p>{notification.message}</p>

                      <div className="notification-meta">

                        <span>
                          <Clock size={14} />
                          {formatDate(notification.createdAt)}
                        </span>

                        {notification.type && (
                          <span className="notification-type">
                            {notification.type}
                          </span>
                        )}

                      </div>

                      {notification.document && (
                        <small className="notification-document">
                          <FileText size={14} />

                          Document:{" "}
                          {notification.document.documentName}
                        </small>
                      )}

                    </div>

                    {/* ACTIONS */}
                    <div className="notification-actions">

                      {!notification.isRead && (
                        <button
                          title="Mark as read"
                          onClick={() =>
                            markAsRead(notification._id)
                          }
                          disabled={
                            actionLoading === notification._id
                          }
                        >
                          <Check size={18} />
                        </button>
                      )}

                      <button
                        title="Delete notification"
                        className="notification-delete"
                        onClick={() =>
                          deleteNotification(notification._id)
                        }
                        disabled={
                          actionLoading === notification._id
                        }
                      >
                        <Trash2 size={18} />
                      </button>

                    </div>

                  </div>

                ))}

              </div>
            )}

          </div>

        </div>

      </main>

    </div>
  );
}

export default Reminders;