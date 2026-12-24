import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  Lock,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import { toast } from "react-toastify";

import "../styles/dashboard.css";
import "../styles/settings.css";

const Settings = () => {
  const { user, updateUser } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get("/auth/profile");
        const currentUser = response.data.user;

        setProfile({
          fullName: currentUser.fullName || "",
          email: currentUser.email || "",
          phone: currentUser.phone || "",
        });

        updateUser(currentUser);
      } catch (error) {
        toast.error("Unable to load profile information");
      }
    };

    loadProfile();
  }, []);

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    if (!profile.fullName.trim()) {
      toast.error("Full name is required");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put("/auth/profile", {
        fullName: profile.fullName,
        phone: profile.phone,
      });

      updateUser(response.data.user);

      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPassword((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    if (
      !password.currentPassword ||
      !password.newPassword ||
      !password.confirmPassword
    ) {
      toast.error("Please complete all password fields");
      return;
    }

    if (password.newPassword.length < 8) {
      toast.error("New password must contain at least 8 characters");
      return;
    }

    if (password.newPassword !== password.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await api.put("/auth/change-password", {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword,
      });

      toast.success(response.data.message);

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to change password"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const initials = profile.fullName
    ? profile.fullName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("")
    : "U";

  return (
    <div className="dashboard-layout">
      <Sidebar
        activeItem="Settings"
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <main className={`dashboard-main ${collapsed ? "expanded" : ""}`}>
        <Topbar />

        <div className="dashboard-content settings-content">
          <section className="settings-heading">
            <div>
              <span>ACCOUNT PREFERENCES</span>
              <h1>Account Settings</h1>
              <p>
                Manage your personal information and account security.
              </p>
            </div>

            <div className="settings-heading-icon">
              <ShieldCheck size={32} />
            </div>
          </section>

          {/* Profile Summary */}
          <section className="settings-profile-card">
            <div className="settings-avatar">
              {initials}
            </div>

            <div className="settings-profile-info">
              <h3>{profile.fullName || "Your Name"}</h3>
              <p>{profile.email || user?.email}</p>
              <span>
                <ShieldCheck size={14} />
                Registered VisaTrack User
              </span>
            </div>
          </section>

          {/* Personal Information */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-card-icon blue">
                <UserRound size={20} />
              </div>

              <div>
                <h3>Personal Information</h3>
                <p>Update your account details.</p>
              </div>
            </div>

            <form onSubmit={handleProfileSubmit}>
              <div className="settings-form-grid">
                <div className="settings-field">
                  <label>Full Name</label>

                  <div className="settings-input-wrapper">
                    <User size={18} />

                    <input
                      type="text"
                      name="fullName"
                      value={profile.fullName}
                      onChange={handleProfileChange}
                      placeholder="Enter your full name"
                      maxLength={100}
                      required
                    />
                  </div>
                </div>

                <div className="settings-field">
                  <label>Email Address</label>

                  <div className="settings-input-wrapper disabled">
                    <Mail size={18} />

                    <input
                      type="email"
                      value={profile.email}
                      disabled
                    />
                  </div>

                  <small>Email address cannot be changed here.</small>
                </div>

                <div className="settings-field">
                  <label>Phone Number</label>

                  <div className="settings-input-wrapper">
                    <Phone size={18} />

                    <input
                      type="tel"
                      name="phone"
                      value={profile.phone}
                      onChange={handleProfileChange}
                      placeholder="Enter phone number"
                      maxLength={20}
                    />
                  </div>
                </div>
              </div>

              <div className="settings-form-actions">
                <button type="submit" disabled={saving}>
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>

          {/* Password Security */}
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-card-icon purple">
                <Lock size={20} />
              </div>

              <div>
                <h3>Password & Security</h3>
                <p>Change your password to protect your account.</p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit}>
              <div className="settings-form-grid password-grid">
                <div className="settings-field">
                  <label>Current Password</label>

                  <input
                    type="password"
                    name="currentPassword"
                    value={password.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                  />
                </div>

                <div className="settings-field">
                  <label>New Password</label>

                  <input
                    type="password"
                    name="newPassword"
                    value={password.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                  />
                </div>

                <div className="settings-field">
                  <label>Confirm New Password</label>

                  <input
                    type="password"
                    name="confirmPassword"
                    value={password.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Confirm new password"
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <div className="settings-form-actions">
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="password-save-button"
                >
                  <Lock size={17} />
                  {changingPassword
                    ? "Updating..."
                    : "Update Password"}
                </button>
              </div>
            </form>
          </section>

          {/* Security Information */}
          <section className="settings-security-note">
            <ShieldCheck size={22} />

            <div>
              <h4>Your account security matters</h4>
              <p>
                Your password is securely hashed before being stored.
                Never share your login credentials with anyone.
              </p>
            </div>
          </section>

          <footer className="dashboard-footer">
            © {new Date().getFullYear()} VisaTrack. All rights reserved.
          </footer>
        </div>
      </main>
    </div>
  );
};

export default Settings;