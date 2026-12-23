import { useState } from "react";
import { Bell, ChevronDown, LogOut, UserCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Topbar = () => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const fullName = user?.fullName || "Traveler";

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="dashboard-topbar">
      <div className="topbar-title">
        <span>OVERVIEW</span>
        <h2>Dashboard</h2>
      </div>

      <div className="topbar-actions">
        <button
          className="topbar-notification"
          type="button"
          title="Notifications"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent("visatrack-feature", {
                detail: "Notifications",
              })
            )
          }
        >
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="topbar-profile-wrapper">
          <button
            className="topbar-profile"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <div className="profile-avatar">{initials || "U"}</div>

            <div className="profile-details">
              <strong>{fullName}</strong>
              <span>{user?.role === "admin" ? "Administrator" : "Traveler"}</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {menuOpen && (
            <div className="profile-dropdown">
              <div className="dropdown-user">
                <UserCircle size={18} />
                <span>{user?.email || "Account"}</span>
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
};

export default Topbar;