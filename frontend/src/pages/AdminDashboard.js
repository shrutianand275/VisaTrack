import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Files,
  ChartNoAxesCombined,
  LogOut,
  Search,
  Menu,
  X,
  ShieldCheck,
  UserCheck,
  UserX,
  FileWarning,
  Plane,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Ban,
  CheckCircle,
  Clock,
  History,
} from "lucide-react";

import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "./admin-dashboard.css";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

import { Line, Doughnut, Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [report, setReport] = useState({});

  const [userSearch, setUserSearch] = useState("");
  const [userStatus, setUserStatus] = useState("");
  const [documentStatus, setDocumentStatus] = useState("");
  const [documentType, setDocumentType] = useState("");

  const [userPage, setUserPage] = useState(1);
  const [documentPage, setDocumentPage] = useState(1);

  const [userPagination, setUserPagination] = useState({});
  const [documentPagination, setDocumentPagination] = useState({});

  const [analytics, setAnalytics] = useState({
    userGrowth: [],
    documentTypes: [],
    documentExpiry: [],
  });

  const [activities, setActivities] = useState([]);
  const [activityPagination, setActivityPagination] = useState({});
  const [activityPage, setActivityPage] = useState(1);
  const [activityLoading, setActivityLoading] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  // Dashboard data
  const fetchDashboard = useCallback(async () => {
    try {
      const [statsRes, reportRes] = await Promise.all([
        api.get("/admin/dashboard"),
        api.get("/admin/compliance-report"),
      ]);

      setStats(statsRes.data.stats || {});
      setReport(reportRes.data.report || {});
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load dashboard"
      );
    }
  }, []);

  // Fetch real analytics from MongoDB
  const fetchAnalytics = useCallback(async () => {
    try {
      const response = await api.get("/admin/analytics");

      setAnalytics(
        response.data.analytics || {
          userGrowth: [],
          documentTypes: [],
          documentExpiry: [],
        }
      );
    } catch (error) {
      console.error("Analytics loading error:", error);
      toast.error("Unable to load analytics");
    }
  }, []);

  // Fetch users
  const fetchUsers = useCallback(async () => {
    try {
      const response = await api.get("/admin/users", {
        params: {
          page: userPage,
          limit: 10,
          search: userSearch,
          status: userStatus,
        },
      });

      setUsers(response.data.users || []);
      setUserPagination(response.data.pagination || {});
    } catch (error) {
      toast.error("Unable to load users");
    }
  }, [userPage, userSearch, userStatus]);

  // Fetch documents
  const fetchDocuments = useCallback(async () => {
    try {
      const response = await api.get("/admin/documents", {
        params: {
          page: documentPage,
          limit: 10,
          status: documentStatus,
          type: documentType,
        },
      });

      setDocuments(response.data.documents || []);
      setDocumentPagination(response.data.pagination || {});
    } catch (error) {
      toast.error("Unable to load documents");
    }
  }, [documentPage, documentStatus, documentType]);

  // Fetch admin activity logs
  const fetchActivities = useCallback(async () => {
    try {
      setActivityLoading(true);

      const response = await api.get("/admin/activities", {
        params: {
          page: activityPage,
          limit: 10,
        },
      });

      setActivities(response.data.activities || []);
      setActivityPagination(response.data.pagination || {});
    } catch (error) {
      toast.error("Unable to load activity logs");
    } finally {
      setActivityLoading(false);
    }
  }, [activityPage]);

  // Initial load
  const loadDashboard = useCallback(async () => {
    setLoading(true);

    await Promise.all([
      fetchDashboard(),
      fetchUsers(),
      fetchDocuments(),
      fetchAnalytics(),
      fetchActivities(),
    ]);

    setLoading(false);
  }, [fetchDashboard, fetchUsers, fetchDocuments, fetchAnalytics, fetchActivities]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
    toast.success("Dashboard refreshed");
  };

  // Activate / Deactivate user
  const handleUserStatus = async (userId, currentStatus) => {
    const action = currentStatus ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this user?`
    );

    if (!confirmed) return;

    try {
      await api.patch(`/admin/users/${userId}/status`, {
        isActive: !currentStatus,
      });

      toast.success(
        `User ${action}d successfully`
      );

      await Promise.all([
        fetchUsers(),
        fetchDashboard(),
        fetchActivities(),
      ]);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update user"
      );
    }
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
    toast.success("Logged out successfully");
  };

  // Sidebar navigation
  const navigation = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "users",
      label: "User Management",
      icon: Users,
    },
    {
      id: "documents",
      label: "Documents",
      icon: Files,
    },
    {
      id: "activities",
      label: "Activity Logs",
      icon: History,
    },
    {
      id: "reports",
      label: "Compliance Reports",
      icon: ChartNoAxesCombined,
    },
  ];

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getDocumentStatus = (expiryDate) => {
    if (!expiryDate) return "valid";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);

    const difference = Math.ceil(
      (expiry - today) / (1000 * 60 * 60 * 24)
    );

    if (difference < 0) return "expired";
    if (difference <= 30) return "expiring";

    return "valid";
  };

  const getStatusLabel = (status) => {
    if (status === "expired") return "Expired";
    if (status === "expiring") return "Expiring Soon";
    return "Valid";
  };

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="admin-stat-card">
      <div className={`admin-stat-icon ${color}`}>
        <Icon size={23} />
      </div>

      <div className="admin-stat-info">
        <p>{title}</p>
        <h2>{value ?? 0}</h2>
        <span>{subtitle}</span>
      </div>
    </div>
  );

  const Pagination = ({ pagination, page, setPage }) => {
    const totalPages = pagination.totalPages || 1;

    return (
      <div className="admin-pagination">
        <span>
          Showing page {page} of {totalPages}
          {" "}({pagination.total || 0} records)
        </span>

        <div>
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            <ChevronLeft size={17} />
          </button>

          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    );
  };

  const renderDashboard = () => (
    <>
      <div className="admin-welcome">
        <div>
          <span>ADMIN OVERVIEW</span>
          <h2>Welcome, {user?.fullName || "Administrator"}!</h2>
          <p>
            Monitor users, travel documents and platform compliance.
          </p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "admin-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="admin-stats-grid">
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={Users}
          color="blue"
          subtitle="Registered accounts"
        />

        <StatCard
          title="Active Users"
          value={stats.activeUsers}
          icon={UserCheck}
          color="green"
          subtitle="Currently active"
        />

        <StatCard
          title="Inactive Users"
          value={stats.inactiveUsers}
          icon={UserX}
          color="orange"
          subtitle="Deactivated accounts"
        />

        <StatCard
          title="Total Documents"
          value={stats.totalDocuments}
          icon={Files}
          color="purple"
          subtitle="Uploaded documents"
        />

        <StatCard
          title="Expired Documents"
          value={stats.expiredDocuments}
          icon={FileWarning}
          color="red"
          subtitle="Require renewal"
        />

        <StatCard
          title="Expiring Soon"
          value={stats.expiringDocuments}
          icon={Clock}
          color="orange"
          subtitle="Expiring within 30 days"
        />

        <StatCard
          title="Total Trips"
          value={stats.totalTrips}
          icon={Plane}
          color="teal"
          subtitle="Recorded trips"
        />
      </div>

      <div className="admin-overview-grid">
        <div className="admin-panel-card">
          <div className="admin-panel-heading">
            <div>
              <h3>Document Compliance</h3>
              <p>Overall document expiry overview</p>
            </div>
            <ShieldCheck size={22} />
          </div>

          <div className="compliance-item">
            <div>
              <span>Valid Documents</span>
              <strong>{report.valid || 0}</strong>
            </div>
            <div className="compliance-track">
              <div
                className="compliance-fill valid-fill"
                style={{
                  width: `${
                    (report.valid /
                      Math.max(stats.totalDocuments || 0, 1)) *
                    100
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="compliance-item">
            <div>
              <span>Expiring Documents</span>
              <strong>{report.expiring || 0}</strong>
            </div>
            <div className="compliance-track">
              <div
                className="compliance-fill expiring-fill"
                style={{
                  width: `${
                    (report.expiring /
                      Math.max(stats.totalDocuments || 0, 1)) *
                    100
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="compliance-item">
            <div>
              <span>Expired Documents</span>
              <strong>{report.expired || 0}</strong>
            </div>
            <div className="compliance-track">
              <div
                className="compliance-fill expired-fill"
                style={{
                  width: `${
                    (report.expired /
                      Math.max(stats.totalDocuments || 0, 1)) *
                    100
                  }%`,
                }}
              />
            </div>
          </div>
        </div>

        <div className="admin-panel-card admin-security-card">
          <div className="admin-security-icon">
            <ShieldCheck size={30} />
          </div>

          <h3>Platform Security</h3>
          <p>
            VisaTrack administrator access is protected through
            role-based authentication.
          </p>

          <div className="security-status">
            <CheckCircle size={17} />
            Administrator authenticated
          </div>

          <div className="security-status">
            <CheckCircle size={17} />
            Protected API access
          </div>
        </div>
      </div>

      <div className="admin-panel-card">
        <div className="admin-panel-heading">
          <div>
            <h3>Recent Registered Users</h3>
            <p>Latest user accounts on VisaTrack</p>
          </div>

          <button
            className="admin-text-btn"
            onClick={() => setActiveTab("users")}
          >
            View All
          </button>
        </div>

        {users.length === 0 ? (
          <div className="admin-empty">No users registered yet.</div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Joined</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {users.slice(0, 5).map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.fullName}</strong>
                    </td>
                    <td>{item.email}</td>
                    <td>{formatDate(item.createdAt)}</td>
                    <td>
                      <span
                        className={`admin-badge ${
                          item.isActive ? "badge-active" : "badge-inactive"
                        }`}
                      >
                        {item.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );

  const renderUsers = () => (
    <div className="admin-panel-card">
      <div className="admin-panel-heading">
        <div>
          <h3>User Management</h3>
          <p>Manage all registered VisaTrack users</p>
        </div>
      </div>

      <div className="admin-filter-row">
        <div className="admin-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={userSearch}
            onChange={(e) => {
              setUserSearch(e.target.value);
              setUserPage(1);
            }}
          />
        </div>

        <select
          value={userStatus}
          onChange={(e) => {
            setUserStatus(e.target.value);
            setUserPage(1);
          }}
        >
          <option value="">All Users</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Joined</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {users.map((item) => (
              <tr key={item._id}>
                <td>
                  <strong>{item.fullName}</strong>
                </td>
                <td>{item.email}</td>
                <td>{item.phone || "—"}</td>
                <td>{formatDate(item.createdAt)}</td>
                <td>
                  <span
                    className={`admin-badge ${
                      item.isActive ? "badge-active" : "badge-inactive"
                    }`}
                  >
                    {item.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <button
                    className={`admin-action-btn ${
                      item.isActive ? "deactivate-btn" : "activate-btn"
                    }`}
                    onClick={() =>
                      handleUserStatus(item._id, item.isActive)
                    }
                  >
                    {item.isActive ? (
                      <>
                        <Ban size={14} /> Deactivate
                      </>
                    ) : (
                      <>
                        <CheckCircle size={14} /> Activate
                      </>
                    )}
                  </button>
                </td>
              </tr>
            ))}

            {users.length === 0 && (
              <tr>
                <td colSpan="6" className="admin-empty">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        pagination={userPagination}
        page={userPage}
        setPage={setUserPage}
      />
    </div>
  );

  const renderDocuments = () => (
    <div className="admin-panel-card">
      <div className="admin-panel-heading">
        <div>
          <h3>Document Monitoring</h3>
          <p>Monitor documents uploaded by all users</p>
        </div>
      </div>

      <div className="admin-filter-row">
        <select
          value={documentStatus}
          onChange={(e) => {
            setDocumentStatus(e.target.value);
            setDocumentPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="valid">Valid</option>
          <option value="expiring">Expiring Soon</option>
          <option value="expired">Expired</option>
        </select>

        <select
          value={documentType}
          onChange={(e) => {
            setDocumentType(e.target.value);
            setDocumentPage(1);
          }}
        >
          <option value="">All Document Types</option>
          <option value="Passport">Passport</option>
          <option value="Visa">Visa</option>
          <option value="Travel Insurance">Travel Insurance</option>
          <option value="Vaccination Certificate">
            Vaccination Certificate
          </option>
          <option value="Flight Ticket">Flight Ticket</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Document</th>
              <th>Type</th>
              <th>Country</th>
              <th>Owner</th>
              <th>Expiry Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {documents.map((doc) => {
              const status = getDocumentStatus(doc.expiryDate);

              return (
                <tr key={doc._id}>
                  <td>
                    <strong>{doc.documentName}</strong>
                  </td>
                  <td>{doc.documentType}</td>
                  <td>{doc.country || "—"}</td>
                  <td>
                    {doc.user?.fullName || "Unknown"}
                    <small className="admin-owner-email">
                      {doc.user?.email || ""}
                    </small>
                  </td>
                  <td>{formatDate(doc.expiryDate)}</td>
                  <td>
                    <span className={`admin-badge badge-${status}`}>
                      {getStatusLabel(status)}
                    </span>
                  </td>
                </tr>
              );
            })}

            {documents.length === 0 && (
              <tr>
                <td colSpan="6" className="admin-empty">
                  No documents found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        pagination={documentPagination}
        page={documentPage}
        setPage={setDocumentPage}
      />
    </div>
  );

  const renderReports = () => {
    const total = stats.totalDocuments || 0;

    return (
      <>
        <div className="admin-welcome">
          <div>
            <span>ANALYTICS</span>
            <h2>Compliance Reports</h2>
            <p>Travel document validity and expiry analysis.</p>
          </div>
        </div>

        <div className="admin-stats-grid">
          <StatCard
            title="Valid Documents"
            value={report.valid}
            icon={CheckCircle}
            color="green"
            subtitle="Valid beyond next 30 days"
          />

          <StatCard
            title="Expiring Soon"
            value={report.expiring}
            icon={Clock}
            color="orange"
            subtitle="Within next 30 days"
          />

          <StatCard
            title="Expired Documents"
            value={report.expired}
            icon={FileWarning}
            color="red"
            subtitle="Past expiry date"
          />

          <StatCard
            title="Total Documents"
            value={total}
            icon={Files}
            color="purple"
            subtitle="Across all users"
          />
        </div>

        <div className="admin-panel-card">
          <div className="admin-panel-heading">
            <div>
              <h3>Document Type Analysis</h3>
              <p>Distribution of uploaded documents</p>
            </div>
          </div>

          {(report.byType || []).length === 0 ? (
            <div className="admin-empty">
              No compliance data available yet.
            </div>
          ) : (
            <div className="report-type-list">
              {report.byType.map((item) => (
                <div className="report-type-item" key={item._id}>
                  <div>
                    <strong>{item._id || "Other"}</strong>
                    <span>{item.count} documents</span>
                  </div>

                  <div className="report-type-track">
                    <div
                      className="report-type-fill"
                      style={{
                        width: `${
                          (item.count / Math.max(total, 1)) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Monthly User Growth */}
        <div className="admin-panel-card analytics-card">
          <div className="admin-panel-heading">
            <div>
              <h3>Monthly User Growth</h3>
              <p>New user registrations from MongoDB</p>
            </div>
            <Users size={22} />
          </div>

          {analytics.userGrowth.length === 0 ? (
            <div className="admin-empty">No user growth data available.</div>
          ) : (
            <div className="admin-chart-container">
              <Line
                data={{
                  labels: analytics.userGrowth.map(
                    (item) => `${item._id.month}/${item._id.year}`
                  ),
                  datasets: [
                    {
                      label: "New Users",
                      data: analytics.userGrowth.map((item) => item.count),
                      borderColor: "#4f46e5",
                      backgroundColor: "rgba(79,70,229,0.12)",
                      fill: true,
                      tension: 0.35,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: true },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: { precision: 0 },
                    },
                  },
                }}
              />
            </div>
          )}
        </div>

        {/* Document Type Distribution */}
        <div className="admin-panel-card analytics-card">
          <div className="admin-panel-heading">
            <div>
              <h3>Document Type Distribution</h3>
              <p>Document categories across all users</p>
            </div>
            <Files size={22} />
          </div>

          {analytics.documentTypes.length === 0 ? (
            <div className="admin-empty">No document data available.</div>
          ) : (
            <div className="admin-doughnut-container">
              <Doughnut
                data={{
                  labels: analytics.documentTypes.map((item) => item._id || "Other"),
                  datasets: [
                    {
                      data: analytics.documentTypes.map((item) => item.count),
                      backgroundColor: [
                        "#4f46e5",
                        "#0d9488",
                        "#f59e0b",
                        "#e11d48",
                        "#8b5cf6",
                        "#64748b",
                      ],
                      borderWidth: 2,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: "bottom",
                    },
                  },
                }}
              />
            </div>
          )}
        </div>

        {/* Monthly Document Expiry */}
          <div className="admin-panel-card analytics-card">
            <div className="admin-panel-heading">
              <div>
                <h3>Document Expiry Trends</h3>
                <p>Monthly document expiry distribution</p>
              </div>
              <Clock size={22} />
            </div>

            {analytics.documentExpiry.length === 0 ? (
              <div className="admin-empty">No expiry trend data available.</div>
            ) : (
              <div className="admin-chart-container">
                <Bar
                  data={{
                    labels: analytics.documentExpiry.map(
                      (item) => `${item._id.month}/${item._id.year}`
                    ),
                    datasets: [
                      {
                        label: "Documents Expiring",
                        data: analytics.documentExpiry.map((item) => item.count),
                        backgroundColor: "#0d9488",
                        borderRadius: 6,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: true },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: { precision: 0 },
                      },
                    },
                  }}
                />
              </div>
            )}
          </div>
      </>
    );
  };

  const renderActivities = () => (
    <div className="admin-panel-card">
      <div className="admin-panel-heading">
        <div>
          <h3>Admin Activity Logs</h3>
          <p>Track administrator actions and account status changes.</p>
        </div>

        <button
          className="admin-refresh-btn"
          onClick={fetchActivities}
          disabled={activityLoading}
        >
          <RefreshCw
            size={16}
            className={activityLoading ? "admin-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {activityLoading ? (
        <div className="admin-empty">
          Loading activity records...
        </div>
      ) : activities.length === 0 ? (
        <div className="admin-empty">
          <History size={35} />
          <p>No admin activities recorded yet.</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Administrator</th>
                <th>Target User</th>
                <th>Description</th>
                <th>Date & Time</th>
              </tr>
            </thead>

            <tbody>
              {activities.map((activity) => {
                const activated =
                  activity.action === "USER_ACTIVATED";

                return (
                  <tr key={activity._id}>
                    <td>
                      <span
                        className={`admin-badge ${
                          activated
                            ? "badge-active"
                            : "badge-inactive"
                        }`}
                      >
                        {activated ? "Activated" : "Deactivated"}
                      </span>
                    </td>

                    <td>
                      <strong>
                        {activity.admin?.fullName || "Unknown"}
                      </strong>
                      <small className="admin-owner-email">
                        {activity.admin?.email || ""}
                      </small>
                    </td>

                    <td>
                      <strong>
                        {activity.targetUser?.fullName || "Unknown"}
                      </strong>
                      <small className="admin-owner-email">
                        {activity.targetUser?.email || ""}
                      </small>
                    </td>

                    <td>{activity.description}</td>

                    <td>
                      {new Date(activity.createdAt).toLocaleString(
                        "en-IN",
                        {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        pagination={activityPagination}
        page={activityPage}
        setPage={setActivityPage}
      />
    </div>
  );


  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner-border text-primary" />
        <p>Loading Admin Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      {sidebarOpen && (
        <div
          className="admin-mobile-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <Plane size={23} />
          </div>

          <div>
            <h2>VisaTrack</h2>
            <span>ADMIN PANEL</span>
          </div>

          <button
            className="admin-close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-nav-label">MAIN MENU</div>

        <nav className="admin-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`admin-nav-item ${
                  activeTab === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-profile-mini">
            <div className="admin-avatar">
              {(user?.fullName || "A").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user?.fullName || "Administrator"}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            className="admin-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-menu-btn"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={23} />
          </button>

          <div>
            <h3>
              {navigation.find((item) => item.id === activeTab)?.label}
            </h3>
            <span>VisaTrack / Admin</span>
          </div>

          <div className="admin-topbar-right">
            <div className="admin-topbar-avatar">
              {(user?.fullName || "A").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user?.fullName || "Admin"}</strong>
              <span>Administrator</span>
            </div>
          </div>
        </header>

        <div className="admin-content">
          {activeTab === "dashboard" && renderDashboard()}
          {activeTab === "users" && renderUsers()}
          {activeTab === "documents" && renderDocuments()}
          {activeTab === "reports" && renderReports()}
          {activeTab === "activities" && renderActivities()}
        </div>

        <footer className="admin-footer">
          © {new Date().getFullYear()} VisaTrack. All rights reserved.
        </footer>
      </main>
    </div>
  );
};

export default AdminDashboard;