import { useEffect, useState } from "react";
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

import "../styles/dashboard.css";

const Dashboard = () => {
  const { user } = useAuth();

  const [collapsed, setCollapsed] = useState(false);

  // Real documents will be connected to the API in the next module.
  const documents = [];

  const totalDocuments = documents.length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const validDocuments = documents.filter((doc) => {
    return new Date(doc.expiryDate) >= today;
  });

  const expiredDocuments = documents.filter((doc) => {
    return new Date(doc.expiryDate) < today;
  });

  const expiringDocuments = documents.filter((doc) => {
    const expiry = new Date(doc.expiryDate);
    const days = Math.ceil(
      (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    return days >= 0 && days <= 30;
  });

  useEffect(() => {
    const handleFeature = (event) => {
      console.log(`${event.detail} module will be implemented next.`);
    };

    window.addEventListener("visatrack-feature", handleFeature);

    return () => {
      window.removeEventListener("visatrack-feature", handleFeature);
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
          <section className="dashboard-welcome-section">
            <div>
              <span className="welcome-label">YOUR TRAVEL OVERVIEW</span>

              <h1>
                Welcome back, {user?.fullName?.split(" ")[0] || "Traveler"}!
              </h1>

              <p>
                Manage your travel documents and stay ahead of expiry dates.
              </p>
            </div>

            <div className="welcome-decoration">
              <Plane size={45} strokeWidth={1.3} />
            </div>
          </section>

          <section className="dashboard-stats">
            <StatCard
              title="Total Documents"
              value={totalDocuments}
              description="Documents in your account"
              icon={Files}
              color="blue"
            />

            <StatCard
              title="Valid Documents"
              value={validDocuments.length}
              description="Currently valid"
              icon={ShieldCheck}
              color="green"
            />

            <StatCard
              title="Expiring Soon"
              value={expiringDocuments.length}
              description="Expiring within 30 days"
              icon={Clock}
              color="orange"
            />

            <StatCard
              title="Expired Documents"
              value={expiredDocuments.length}
              description="Require your attention"
              icon={AlertTriangle}
              color="red"
            />
          </section>

          <section className="dashboard-main-grid">
            <ExpiryTable documents={documents} />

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