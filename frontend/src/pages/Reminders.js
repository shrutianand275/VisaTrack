import { useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  Clock,
  AlertTriangle,
  FileText,
} from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import api from "../services/api";

import "../styles/reminders.css";

function Reminders() {
  const [collapsed, setCollapsed] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    try {
      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Notification error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (error) {
      console.error(error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      fetchNotifications();
    } catch (error) {
      console.error(error);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      fetchNotifications();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <main className={`dashboard-main ${collapsed ? "expanded" : ""}`}>
        <Topbar />

        <div className="reminders-page">

          <div className="reminders-header">
            <div>
              <span className="reminders-label">
                NOTIFICATION CENTER
              </span>

              <h1>Reminders & Notifications</h1>

              <p>
                Stay updated about your travel documents and expiry dates.
              </p>
            </div>

            <div className="reminder-bell">
              <Bell size={25} />
              <span>{unreadCount}</span>
            </div>
          </div>

          <div className="reminder-stats">

            <div className="reminder-stat-card">
              <Bell size={22} />
              <div>
                <h3>{notifications.length}</h3>
                <p>Total Notifications</p>
              </div>
            </div>

            <div className="reminder-stat-card">
              <AlertTriangle size={22} />
              <div>
                <h3>{unreadCount}</h3>
                <p>Unread Notifications</p>
              </div>
            </div>

            <div className="reminder-stat-card">
              <CheckCheck size={22} />
              <div>
                <h3>{notifications.length - unreadCount}</h3>
                <p>Read Notifications</p>
              </div>
            </div>

          </div>

          <div className="notification-section">

            <div className="notification-section-header">
              <h2>All Notifications</h2>

              {unreadCount > 0 && (
                <button onClick={markAllAsRead}>
                  <CheckCheck size={16} />
                  Mark all as read
                </button>
              )}
            </div>

            {loading ? (
              <div className="notification-empty">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="notification-empty">
                <Bell size={38} />
                <h3>No notifications yet</h3>
                <p>
                  Your document expiry reminders will appear here.
                </p>
              </div>
            ) : (
              <div className="notification-list">

                {notifications.map((notification) => (
                  <div
                    className={`notification-card ${
                      !notification.isRead ? "unread" : ""
                    }`}
                    key={notification._id}
                  >
                    <div className="notification-icon">
                      <FileText size={22} />
                    </div>

                    <div className="notification-content">
                      <h3>{notification.title}</h3>

                      <p>{notification.message}</p>

                      <span>
                        <Clock size={14} />
                        {new Date(
                          notification.createdAt
                        ).toLocaleString()}
                      </span>

                      {notification.document && (
                        <small>
                          Document: {notification.document.documentName}
                        </small>
                      )}
                    </div>

                    <div className="notification-actions">
                      {!notification.isRead && (
                        <button
                          title="Mark as read"
                          onClick={() => markAsRead(notification._id)}
                        >
                          <CheckCheck size={18} />
                        </button>
                      )}

                      <button
                        title="Delete notification"
                        onClick={() =>
                          deleteNotification(notification._id)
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