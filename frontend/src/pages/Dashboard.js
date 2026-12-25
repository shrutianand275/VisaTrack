import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

import {
  Files,
  ShieldCheck,
  Clock,
  AlertTriangle,
  Plane,
  ArrowUpRight,
  CalendarDays,
  MapPin,
  CheckCircle2,
  RefreshCw,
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
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);

  const [documents, setDocuments] = useState([]);
  const [trips, setTrips] = useState([]);

  const [documentsLoading, setDocumentsLoading] = useState(true);
  const [tripsLoading, setTripsLoading] = useState(true);

  const [documentError, setDocumentError] = useState("");
  const [tripError, setTripError] = useState("");

  // FETCH DOCUMENTS
  const fetchDocuments = useCallback(async () => {
    try {
      setDocumentsLoading(true);
      setDocumentError("");

      const response = await api.get("/documents");
      const data = response.data;

      setDocuments(
        Array.isArray(data.documents)
          ? data.documents
          : Array.isArray(data.data)
            ? data.data
            : []
      );
    } catch (err) {
      console.error("Dashboard document fetch error:", err);

      setDocumentError(
        err.response?.data?.message ||
          "Unable to load your documents."
      );
    } finally {
      setDocumentsLoading(false);
    }
  }, []);

  // FETCH TRAVEL HISTORY
  const fetchTrips = useCallback(async () => {
    try {
      setTripsLoading(true);
      setTripError("");

      const response = await api.get("/travels");
      const data = response.data;

      setTrips(
        Array.isArray(data.travels)
          ? data.travels
          : Array.isArray(data.data)
            ? data.data
            : Array.isArray(data)
              ? data
              : []
      );
    } catch (err) {
      console.error("Dashboard travel fetch error:", err);

      setTripError(
        err.response?.data?.message ||
          "Unable to load your travel history."
      );
    } finally {
      setTripsLoading(false);
    }
  }, []);

  // INITIAL FETCH + AUTOMATIC REFRESH
  useEffect(() => {
    fetchDocuments();
    fetchTrips();

    const handleDocumentsUpdated = () => fetchDocuments();
    const handleTravelsUpdated = () => fetchTrips();

    window.addEventListener(
      "visatrack-documents-updated",
      handleDocumentsUpdated
    );

    window.addEventListener(
      "visatrack-travels-updated",
      handleTravelsUpdated
    );

    return () => {
      window.removeEventListener(
        "visatrack-documents-updated",
        handleDocumentsUpdated
      );

      window.removeEventListener(
        "visatrack-travels-updated",
        handleTravelsUpdated
      );
    };
  }, [fetchDocuments, fetchTrips]);

  // DOCUMENT STATISTICS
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

  // TRAVEL STATISTICS
  const upcomingTrips = trips.filter(
    (trip) => trip.status === "Upcoming"
  );

  const ongoingTrips = trips.filter(
    (trip) => trip.status === "Ongoing"
  );

  const completedTrips = trips.filter(
    (trip) => trip.status === "Completed"
  );

  // RECENT / UPCOMING TRIPS
  const recentTrips = [...trips]
    .sort(
      (a, b) =>
        new Date(a.departureDate) - new Date(b.departureDate)
    )
    .slice(0, 4);

  // DATE FORMAT
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  // STATUS CLASS
  const getTripStatusClass = (status) => {
    if (status === "Completed") return "completed";
    if (status === "Ongoing") return "ongoing";
    return "upcoming";
  };

  // NAVIGATION
  const goToDocuments = () => navigate("/documents");
  const goToTravelHistory = () => navigate("/travel-history");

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

          {/* DOCUMENT ERROR */}
          {documentError && (
            <div className="alert alert-danger">
              {documentError}
            </div>
          )}

          {/* DOCUMENT STATISTICS */}
          <div className="dashboard-section-title">
            <h2>Document Overview</h2>

            <button
              type="button"
              onClick={goToDocuments}
              className="dashboard-text-link"
            >
              View Documents <ArrowUpRight size={15} />
            </button>
          </div>

          <section className="dashboard-stats">
            <StatCard
              title="Total Documents"
              value={documentsLoading ? "..." : documents.length}
              description="Documents in your account"
              icon={Files}
              color="blue"
            />

            <StatCard
              title="Valid Documents"
              value={documentsLoading ? "..." : validDocuments.length}
              description="Currently valid"
              icon={ShieldCheck}
              color="green"
            />

            <StatCard
              title="Expiring Soon"
              value={documentsLoading ? "..." : expiringDocuments.length}
              description="Expiring within 30 days"
              icon={Clock}
              color="orange"
            />

            <StatCard
              title="Expired Documents"
              value={documentsLoading ? "..." : expiredDocuments.length}
              description="Require your attention"
              icon={AlertTriangle}
              color="red"
            />
          </section>

          {/* TRAVEL STATISTICS */}
          <div className="dashboard-section-title travel-overview-heading">
            <h2>Travel Overview</h2>

            <button
              type="button"
              onClick={goToTravelHistory}
              className="dashboard-text-link"
            >
              View Travel History <ArrowUpRight size={15} />
            </button>
          </div>

          {tripError && (
            <div className="alert alert-danger">
              {tripError}
            </div>
          )}

          <section className="dashboard-stats">
            <StatCard
              title="Total Trips"
              value={tripsLoading ? "..." : trips.length}
              description="All your recorded trips"
              icon={Plane}
              color="blue"
            />

            <StatCard
              title="Upcoming Trips"
              value={tripsLoading ? "..." : upcomingTrips.length}
              description="Trips planned ahead"
              icon={CalendarDays}
              color="orange"
            />

            <StatCard
              title="Ongoing Trips"
              value={tripsLoading ? "..." : ongoingTrips.length}
              description="Currently travelling"
              icon={MapPin}
              color="purple"
            />

            <StatCard
              title="Completed Trips"
              value={tripsLoading ? "..." : completedTrips.length}
              description="Successfully completed"
              icon={CheckCircle2}
              color="green"
            />
          </section>

          {/* EXPIRY TABLE - FULL WIDTH */}
          <section className="dashboard-main-grid dashboard-grid-single">
            {documentsLoading ? (
              <div className="expiry-card">
                <p>Loading your documents...</p>
              </div>
            ) : (
              <ExpiryTable documents={documents} />
            )}
          </section>

          {/* RECENT TRIPS */}
          <section className="recent-trips-card">
            <div className="section-heading">
              <div>
                <h3>Recent & Upcoming Trips</h3>
                <p>Your travel plans at a glance.</p>
              </div>

              <button
                type="button"
                className="view-all-button"
                onClick={goToTravelHistory}
              >
                View All <ArrowUpRight size={15} />
              </button>
            </div>

            {tripsLoading ? (
              <div className="trips-empty-state">
                <RefreshCw size={22} className="dashboard-spin" />
                <p>Loading your trips...</p>
              </div>
            ) : recentTrips.length === 0 ? (
              <div className="trips-empty-state">
                <div className="trips-empty-icon">
                  <Plane size={25} />
                </div>

                <h4>No trips added yet</h4>

                <p>
                  Start organizing your journeys by adding your first travel plan.
                </p>

                <button
                  type="button"
                  onClick={goToTravelHistory}
                  className="dashboard-primary-button"
                >
                  Add Your First Trip
                </button>
              </div>
            ) : (
              <div className="recent-trips-list">
                {recentTrips.map((trip) => (
                  <div className="recent-trip-item" key={trip._id}>
                    <div className="recent-trip-icon">
                      <Plane size={20} />
                    </div>

                    <div className="recent-trip-details">
                      <strong>
                        {trip.destinationCity
                          ? `${trip.destinationCity}, ${trip.destinationCountry}`
                          : trip.destinationCountry}
                      </strong>

                      <span>
                        {formatDate(trip.departureDate)}
                        {" — "}
                        {formatDate(trip.returnDate)}
                      </span>

                      <small>{trip.purpose || "Travel"}</small>
                    </div>

                    <span
                      className={`trip-status-badge ${getTripStatusClass(
                        trip.status
                      )}`}
                    >
                      {trip.status || "Upcoming"}
                    </span>
                  </div>
                ))}
              </div>
            )}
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