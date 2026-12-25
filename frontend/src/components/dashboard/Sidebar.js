import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Files,
  Globe,
  Bell,
  Plane,
  Settings,
  ShieldCheck,
  ChevronLeft,
} from "lucide-react";

import { useNavigate, useLocation } from "react-router-dom";

const Sidebar = ({ collapsed, setCollapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [unreadCount, setUnreadCount] = useState(
    Number(localStorage.getItem("visatrack_unread_count")) || 0
  );

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "My Documents", icon: Files, path: "/documents" },
    { name: "Visa Tracker", icon: Globe, path: "/visa-tracker" },
    { name: "Reminders", icon: Bell, path: "/reminders" },
    { name: "Travel History", icon: Plane, path: "/travel-history" },
  ];

  useEffect(() => {
    const handleNotificationUpdate = (event) => {
      setUnreadCount(event.detail?.unreadCount || 0);
    };

    window.addEventListener(
      "visatrack-notification-count",
      handleNotificationUpdate
    );

    return () => {
      window.removeEventListener(
        "visatrack-notification-count",
        handleNotificationUpdate
      );
    };
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <aside className={`dashboard-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <Plane size={23} />
        </div>

        {!collapsed && (
          <div>
            <h2>VisaTrack</h2>
            <span>SMART TRAVEL MANAGER</span>
          </div>
        )}
      </div>

      <div className="sidebar-section-label">
        {!collapsed && "WORKSPACE"}
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              type="button"
              title={collapsed ? item.name : ""}
              className={`sidebar-menu-item ${
                isActive(item.path) ? "active" : ""
              }`}
              onClick={() => navigate(item.path)}
            >
              <Icon size={19} />

              {!collapsed && <span>{item.name}</span>}

              {item.name === "Reminders" && unreadCount > 0 && (
                <span className="sidebar-badge">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-section-label">
          {!collapsed && "PREFERENCES"}
        </div>

        <button
          type="button"
          className={`sidebar-menu-item ${
            location.pathname === "/settings" ? "active" : ""
          }`}
          onClick={() => navigate("/settings")}
        >
          <Settings size={19} />
          {!collapsed && <span>Settings</span>}
        </button>

        <div className="sidebar-security">
          <ShieldCheck size={20} />

          {!collapsed && (
            <div>
              <strong>Your documents</strong>
              <span>Privacy matters</span>
            </div>
          )}
        </div>

        <button
          className="sidebar-collapse"
          type="button"
          onClick={() => setCollapsed(!collapsed)}
        >
          <ChevronLeft
            size={18}
            className={collapsed ? "rotate-icon" : ""}
          />

          {!collapsed && <span>Collapse sidebar</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;