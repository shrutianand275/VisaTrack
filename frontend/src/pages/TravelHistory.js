import { useEffect, useState } from "react";
import {
  Plane,
  Plus,
  Search,
  MapPin,
  CalendarDays,
  Clock,
  Pencil,
  Trash2,
  X,
  Briefcase,
  GraduationCap,
  Heart,
  Palmtree,
  Filter,
} from "lucide-react";

import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import api from "../services/api";
import "../styles/travel-history.css";

const initialForm = {
  destinationCountry: "",
  destinationCity: "",
  departureDate: "",
  returnDate: "",
  purpose: "Tourism",
  notes: "",
};

const purposes = [
  "Tourism",
  "Business",
  "Education",
  "Family Visit",
  "Medical",
  "Work",
  "Other",
];

const getDateValue = (date) => {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const getPurposeIcon = (purpose) => {
  switch (purpose) {
    case "Business":
    case "Work":
      return <Briefcase size={18} />;

    case "Education":
      return <GraduationCap size={18} />;

    case "Medical":
    case "Family Visit":
      return <Heart size={18} />;

    default:
      return <Palmtree size={18} />;
  }
};

function TravelHistory() {
  const [collapsed, setCollapsed] = useState(false);
  const [travels, setTravels] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  // Fetch travel records
  const fetchTravels = async () => {
    try {
      setLoading(true);

      const response = await api.get("/travels");

      setTravels(response.data.travels || []);
    } catch (error) {
      console.error("Travel fetch error:", error);

      alert(
        error.response?.data?.message ||
          "Unable to load travel history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTravels();
  }, []);

  // Open add trip modal
  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...initialForm });
    setModalOpen(true);
  };

  // Open edit trip modal
  const openEditModal = (travel) => {
    setEditingId(travel._id);

    setForm({
      destinationCountry: travel.destinationCountry || "",
      destinationCity: travel.destinationCity || "",
      departureDate: getDateValue(travel.departureDate),
      returnDate: getDateValue(travel.returnDate),
      purpose: travel.purpose || "Tourism",
      notes: travel.notes || "",
    });

    setModalOpen(true);
  };

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save or update trip
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.destinationCountry.trim()) {
      alert("Please enter destination country.");
      return;
    }

    if (!form.departureDate || !form.returnDate) {
      alert("Please select departure and return dates.");
      return;
    }

    if (form.returnDate < form.departureDate) {
      alert("Return date cannot be before departure date.");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/travels/${editingId}`, form);
        alert("Travel record updated successfully.");
      } else {
        await api.post("/travels", form);
        alert("Travel record added successfully.");
      }

      setModalOpen(false);
      setForm({ ...initialForm });
      setEditingId(null);

      await fetchTravels();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to save travel record."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete trip
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this trip?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/travels/${id}`);

      setTravels((previous) =>
        previous.filter((travel) => travel._id !== id)
      );

      alert("Travel record deleted successfully.");
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Unable to delete travel record."
      );
    }
  };

  // Search and status filtering
  const filteredTravels = travels.filter((travel) => {
    const searchMatch = [
      travel.destinationCountry,
      travel.destinationCity,
      travel.purpose,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const statusMatch =
      filter === "All" || travel.status === filter;

    return searchMatch && statusMatch;
  });

  // Statistics
  const upcomingCount = travels.filter(
    (travel) => travel.status === "Upcoming"
  ).length;

  const ongoingCount = travels.filter(
    (travel) => travel.status === "Ongoing"
  ).length;

  const completedCount = travels.filter(
    (travel) => travel.status === "Completed"
  ).length;

  // Status CSS class
  const getStatusClass = (status) => {
    switch (status) {
      case "Completed":
        return "completed";

      case "Ongoing":
        return "ongoing";

      default:
        return "upcoming";
    }
  };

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

        <div className="travel-page">

          {/* Header */}
          <div className="travel-header">
            <div>
              <span className="travel-eyebrow">
                YOUR JOURNEY
              </span>

              <h1>Travel History</h1>

              <p>
                Manage your previous and upcoming international trips.
              </p>
            </div>

            <button
              type="button"
              className="add-travel-btn"
              onClick={openAddModal}
            >
              <Plus size={19} />
              Add New Trip
            </button>
          </div>

          {/* Statistics */}
          <div className="travel-stats">

            <div className="travel-stat-card">
              <div className="travel-stat-icon blue">
                <Plane size={22} />
              </div>

              <div>
                <span>Total Trips</span>
                <h2>{travels.length}</h2>
              </div>
            </div>

            <div className="travel-stat-card">
              <div className="travel-stat-icon orange">
                <Clock size={22} />
              </div>

              <div>
                <span>Upcoming Trips</span>
                <h2>{upcomingCount}</h2>
              </div>
            </div>

            <div className="travel-stat-card">
              <div className="travel-stat-icon green">
                <Plane size={22} />
              </div>

              <div>
                <span>Ongoing Trips</span>
                <h2>{ongoingCount}</h2>
              </div>
            </div>

            <div className="travel-stat-card">
              <div className="travel-stat-icon green">
                <MapPin size={22} />
              </div>

              <div>
                <span>Completed Trips</span>
                <h2>{completedCount}</h2>
              </div>
            </div>

          </div>

          {/* Search and Filter */}
          <div className="travel-toolbar">

            <div className="travel-search">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search country, city or purpose..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="travel-filter">
              <Filter size={18} />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All Trips</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

          </div>

          {/* Trip Cards Heading */}
          <div className="travel-section-heading">
            <div>
              <h2>My Journeys</h2>
              <p>{filteredTravels.length} trips found</p>
            </div>
          </div>

          {/* Loading */}
          {loading ? (
            <div className="travel-empty">
              Loading travel history...
            </div>
          ) : filteredTravels.length === 0 ? (
            <div className="travel-empty">
              <Plane size={42} />

              <h3>No trips found</h3>

              <p>
                Add your first trip to start building your travel history.
              </p>

              <button
                type="button"
                className="add-travel-btn"
                onClick={openAddModal}
              >
                <Plus size={18} />
                Add Your First Trip
              </button>
            </div>
          ) : (
            <div className="travel-grid">

              {filteredTravels.map((travel) => (
                <div
                  className="travel-card"
                  key={travel._id}
                >

                  {/* Card Header */}
                  <div className="travel-card-top">
                    <div className="travel-country-icon">
                      <Plane size={22} />
                    </div>

                    <span
                      className={`travel-status ${getStatusClass(
                        travel.status
                      )}`}
                    >
                      {travel.status}
                    </span>
                  </div>

                  {/* Destination */}
                  <div className="travel-destination">
                    <h3>{travel.destinationCountry}</h3>

                    {travel.destinationCity && (
                      <p>
                        <MapPin size={15} />
                        {travel.destinationCity}
                      </p>
                    )}
                  </div>

                  {/* Trip Details */}
                  <div className="travel-card-details">

                    <div>
                      <CalendarDays size={17} />

                      <span>
                        <small>Departure</small>

                        <strong>
                          {formatDate(travel.departureDate)}
                        </strong>
                      </span>
                    </div>

                    <div>
                      <CalendarDays size={17} />

                      <span>
                        <small>Return</small>

                        <strong>
                          {formatDate(travel.returnDate)}
                        </strong>
                      </span>
                    </div>

                    <div>
                      {getPurposeIcon(travel.purpose)}

                      <span>
                        <small>Travel Purpose</small>
                        <strong>{travel.purpose}</strong>
                      </span>
                    </div>

                  </div>

                  {/* Notes */}
                  {travel.notes && (
                    <p className="travel-notes">
                      {travel.notes}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="travel-card-actions">

                    <button
                      type="button"
                      onClick={() => openEditModal(travel)}
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-trip-btn"
                      onClick={() => handleDelete(travel._id)}
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>

                  </div>

                </div>
              ))}

            </div>
          )}

        </div>
      </main>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="travel-modal-overlay"
          onClick={() => {
            if (!saving) setModalOpen(false);
          }}
        >
          <div
            className="travel-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="travel-modal-header">
              <div>
                <span>TRAVEL MANAGEMENT</span>

                <h2>
                  {editingId ? "Edit Trip" : "Add New Trip"}
                </h2>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
              >
                <X size={21} />
              </button>
            </div>

            {/* Travel Form */}
            <form onSubmit={handleSubmit}>

              <div className="travel-form-grid">

                <div className="travel-form-group">
                  <label>Destination Country *</label>

                  <input
                    type="text"
                    name="destinationCountry"
                    value={form.destinationCountry}
                    onChange={handleChange}
                    placeholder="e.g. United States"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="travel-form-group">
                  <label>Destination City</label>

                  <input
                    type="text"
                    name="destinationCity"
                    value={form.destinationCity}
                    onChange={handleChange}
                    placeholder="e.g. New York"
                    maxLength={100}
                  />
                </div>

                <div className="travel-form-group">
                  <label>Departure Date *</label>

                  <input
                    type="date"
                    name="departureDate"
                    value={form.departureDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="travel-form-group">
                  <label>Return Date *</label>

                  <input
                    type="date"
                    name="returnDate"
                    value={form.returnDate}
                    onChange={handleChange}
                    min={form.departureDate || undefined}
                    required
                  />
                </div>

                <div className="travel-form-group">
                  <label>Travel Purpose</label>

                  <select
                    name="purpose"
                    value={form.purpose}
                    onChange={handleChange}
                  >
                    {purposes.map((purpose) => (
                      <option key={purpose} value={purpose}>
                        {purpose}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="travel-form-group full-width">
                  <label>Additional Notes</label>

                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Add any additional travel details..."
                    rows="3"
                    maxLength={1000}
                  />
                </div>

              </div>

              <div className="travel-modal-actions">

                <button
                  type="button"
                  className="cancel-travel-btn"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-travel-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Trip"
                    : "Save Trip"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default TravelHistory;