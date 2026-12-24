import { useEffect, useState, useCallback } from "react";
import {
  Files,
  ShieldCheck,
  Clock,
  AlertTriangle,
  Plus,
  Plane,
  ArrowUpRight,
} from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import StatCard from "../components/dashboard/StatCard";
import ExpiryTable from "../components/dashboard/ExpiryTable";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import "../styles/dashboard.css";

const Dashboard = () => {
  const { user } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH DOCUMENTS FROM MONGODB
  const fetchDocuments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/documents");

      setDocuments(response.data.documents || []);
    } catch (err) {
      console.error("Dashboard document fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your documents."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // INITIAL FETCH + AUTOMATIC REFRESH
  useEffect(() => {
    fetchDocuments();

    const handleDocumentsUpdated = () => {
      fetchDocuments();
    };

    window.addEventListener(
      "visatrack-documents-updated",
      handleDocumentsUpdated
    );

    return () => {
      window.removeEventListener(
        "visatrack-documents-updated",
        handleDocumentsUpdated
      );
    };
  }, [fetchDocuments]);

  // CALCULATE DOCUMENT STATISTICS
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const documentsWithExpiry = documents.filter(
    (doc) => doc.expiryDate
  );

  const validDocuments = documentsWithExpiry.filter((doc) => {
    const expiry = new Date(doc.expiryDate);

    return !isNaN(expiry.getTime()) && expiry >= today;
  });

  const expiredDocuments = documentsWithExpiry.filter((doc) => {
    const expiry = new Date(doc.expiryDate);

    return !isNaN(expiry.getTime()) && expiry < today;
  });

  const expiringDocuments = documentsWithExpiry.filter((doc) => {
    const expiry = new Date(doc.expiryDate);

    if (isNaN(expiry.getTime())) return false;

    const days = Math.ceil(
      (expiry.getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24)
    );

    return days >= 0 && days <= 30;
  });

  // QUICK ACTION EVENT HANDLER
  useEffect(() => {
    const handleFeature = (event) => {
      console.log(
        `${event.detail} module will be implemented next.`
      );
    };

    window.addEventListener("visatrack-feature", handleFeature);

    return () => {
      window.removeEventListener(
        "visatrack-feature",
        handleFeature
      );
    };
  }, []);

  return (
    <div className="dashboard-layout">
      <Sidebar
        activeItem="Dashboard"
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <main className={`dashboard-main ${collapsed ? "expanded" : ""}`}>
        <Topbar />

        <div className="dashboard-content">

          {/* WELCOME SECTION */}
          <section className="dashboard-welcome-section">
            <div>
              <span className="welcome-label">
                YOUR TRAVEL OVERVIEW
              </span>

              <h1>
                Welcome back,{" "}
                {user?.fullName?.split(" ")[0] || "Traveler"}!
              </h1>

              <p>
                Manage your travel documents and stay ahead of expiry dates.
              </p>
            </div>

            <div className="welcome-decoration">
              <Plane size={45} strokeWidth={1.3} />
            </div>
          </section>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

          {/* DOCUMENT STATISTICS */}
          <section className="dashboard-stats">
            <StatCard
              title="Total Documents"
              value={loading ? "..." : documents.length}
              description="Documents in your account"
              icon={Files}
              color="blue"
            />

            <StatCard
              title="Valid Documents"
              value={loading ? "..." : validDocuments.length}
              description="Currently valid"
              icon={ShieldCheck}
              color="green"
            />

            <StatCard
              title="Expiring Soon"
              value={loading ? "..." : expiringDocuments.length}
              description="Expiring within 30 days"
              icon={Clock}
              color="orange"
            />

            <StatCard
              title="Expired Documents"
              value={loading ? "..." : expiredDocuments.length}
              description="Require your attention"
              icon={AlertTriangle}
              color="red"
            />
          </section>

          {/* MAIN DASHBOARD GRID */}
          <section className="dashboard-main-grid">

            {loading ? (
              <div className="quick-actions-card">
                <p>Loading your documents...</p>
              </div>
            ) : (
              <ExpiryTable documents={documents} />
            )}

            {/* QUICK ACTIONS */}
            <div className="quick-actions-card">
              <div className="section-heading">
                <div>
                  <h3>Quick Actions</h3>
                  <p>Manage your travel essentials.</p>
                </div>
              </div>

              <button
                className="quick-action-item"
                type="button"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent("visatrack-feature", {
                      detail: "Add Passport",
                    })
                  )
                }
              >
                <div className="quick-action-icon blue">
                  <Plus size={19} />
                </div>

                <div>
                  <strong>Add Passport</strong>
                  <span>Save passport information</span>
                </div>

                <ArrowUpRight size={17} />
              </button>

              <button
                className="quick-action-item"
                type="button"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent("visatrack-feature", {
                      detail: "Add Visa",
                    })
                  )
                }
              >
                <div className="quick-action-icon purple">
                  <Plus size={19} />
                </div>

                <div>
                  <strong>Add Visa</strong>
                  <span>Track your visa validity</span>
                </div>

                <ArrowUpRight size={17} />
              </button>

              <button
                className="quick-action-item"
                type="button"
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent("visatrack-feature", {
                      detail: "Upload Document",
                    })
                  )
                }
              >
                <div className="quick-action-icon orange">
                  <Files size={19} />
                </div>

                <div>
                  <strong>Upload Document</strong>
                  <span>Store travel documents</span>
                </div>

                <ArrowUpRight size={17} />
              </button>
            </div>
          </section>

          {/* SECURITY BANNER */}
          <section className="dashboard-security-banner">
            <div className="security-banner-icon">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h4>Your travel documents, organized.</h4>

              <p>
                Keep your important travel information accessible
                and monitor expiry dates from one place.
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

export default Dashboard;