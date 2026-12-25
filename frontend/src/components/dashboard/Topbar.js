import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  LogOut,
  UserCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(
    Number(localStorage.getItem("visatrack_unread_count")) || 0
  );

  const fullName = user?.fullName || "User";

  const initials = fullName
    .split(" ")
    .map((name) => name[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get("/notifications");

      const data = response.data?.data || response.data;

      const count = Number(data?.unreadCount) || 0;

      setUnreadCount(count);

      localStorage.setItem("visatrack_unread_count", String(count));

      window.dispatchEvent(
        new CustomEvent("visatrack-notification-count", {
          detail: { unreadCount: count },
        })
      );
    } catch (error) {
      console.error("Unable to fetch notification count:", error);
    }
  };

  useEffect(() => {
    fetchUnreadCount();

    const interval = setInterval(fetchUnreadCount, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    localStorage.removeItem("visatrack_unread_count");
    logout();
    navigate("/login");
  };

  return (
    <header className="dashboard-topbar">
      <div className="topbar-title">
        <span>OVERVIEW</span>
        <h2>Dashboard</h2>
      </div>

      <div className="topbar-actions">
        {/* Notification Bell */}
        <button
          type="button"
          className="topbar-notification"
          title={
            unreadCount > 0
              ? `${unreadCount} unread notifications`
              : "No unread notifications"
          }
          aria-label={`Notifications, ${unreadCount} unread`}
          onClick={() => navigate("/reminders")}
        >
          <Bell size={20} />

          {unreadCount > 0 && (
            <span className="notification-count">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {/* Profile Dropdown */}
        <div className="topbar-profile-wrapper">
          <button
            type="button"
            className="topbar-profile"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
          >
            <div className="profile-avatar">{initials}</div>

            <div className="profile-details">
              <strong>{fullName}</strong>
              <span>{user?.role || "User"}</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {menuOpen && (
            <div className="profile-dropdown">
              <div className="dropdown-user">
                <UserCircle size={18} />
                <span>{user?.email}</span>
              </div>

              <button type="button" onClick={handleLogout}>
                <LogOut size={17} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;