import { useEffect, useMemo, useState } from "react";
import {
  Plus, Search, Edit, Trash2, Eye, X, Globe,
  FileText, CheckCircle, AlertTriangle, XCircle,
  RefreshCw
} from "lucide-react";
import { toast } from "react-toastify";
import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import api from "../services/api";
import "../styles/visa-management.css";

const initialForm = {
  documentName: "",
  documentType: "Visa",
  country: "",
  documentNumber: "",
  issueDate: "",
  expiryDate: "",
  issuingAuthority: "",
  notes: ""
};

function getVisaStatus(expiryDate) {
  if (!expiryDate) return "No Expiry";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);

  const days = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

  if (days < 0) return "Expired";
  if (days <= 90) return "Expiring Soon";
  return "Valid";
}

function VisaManagement() {
  const [visas, setVisas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modal, setModal] = useState("");
  const [selectedVisa, setSelectedVisa] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const fetchVisas = async () => {
    try {
      setLoading(true);
      const response = await api.get("/documents");

      const records = response.data.documents || response.data.data || [];
      setVisas(records.filter(item => item.documentType === "Visa"));
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load visas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisas();
  }, []);

  const stats = useMemo(() => {
    return {
      total: visas.length,
      valid: visas.filter(v => getVisaStatus(v.expiryDate) === "Valid").length,
      expiring: visas.filter(v => getVisaStatus(v.expiryDate) === "Expiring Soon").length,
      expired: visas.filter(v => getVisaStatus(v.expiryDate) === "Expired").length
    };
  }, [visas]);

  const filteredVisas = useMemo(() => {
    return visas.filter(visa => {
      const term = search.toLowerCase();

      const matchesSearch =
        visa.country?.toLowerCase().includes(term) ||
        visa.documentName?.toLowerCase().includes(term) ||
        visa.documentNumber?.toLowerCase().includes(term);

      const status = getVisaStatus(visa.expiryDate);
      const matchesStatus = statusFilter === "All" || status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [visas, search, statusFilter]);

  const openAdd = () => {
    setForm(initialForm);
    setSelectedVisa(null);
    setModal("form");
  };

  const openEdit = visa => {
    setSelectedVisa(visa);
    setForm({
      documentName: visa.documentName || "",
      documentType: "Visa",
      country: visa.country || "",
      documentNumber: visa.documentNumber || "",
      issueDate: visa.issueDate ? visa.issueDate.substring(0, 10) : "",
      expiryDate: visa.expiryDate ? visa.expiryDate.substring(0, 10) : "",
      issuingAuthority: visa.issuingAuthority || "",
      notes: visa.notes || ""
    });
    setModal("form");
  };

  const handleChange = event => {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async event => {
    event.preventDefault();

    if (form.issueDate && form.expiryDate &&
        new Date(form.expiryDate) < new Date(form.issueDate)) {
      toast.error("Expiry date cannot be earlier than issue date.");
      return;
    }

    try {
      setSaving(true);

      if (selectedVisa) {
        await api.put(`/documents/${selectedVisa._id}`, form);
        toast.success("Visa updated successfully.");
      } else {
        await api.post("/documents", form);
        toast.success("Visa added successfully.");
      }

      setModal("");
      fetchVisas();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save visa.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async visa => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the visa for ${visa.country || visa.documentName}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/documents/${visa._id}`);
      toast.success("Visa deleted successfully.");
      fetchVisas();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete visa.");
    }
  };

  const formatDate = date => {
    if (!date) return "Not provided";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const statusIcon = status => {
    if (status === "Valid") return <CheckCircle size={15} />;
    if (status === "Expiring Soon") return <AlertTriangle size={15} />;
    if (status === "Expired") return <XCircle size={15} />;
    return <FileText size={15} />;
  };

  return (
    <div className="visa-layout">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <main className={`visa-main ${collapsed ? "sidebar-collapsed" : ""}`}>
        <Topbar />

        <div className="visa-content">
          <div className="visa-heading">
            <div>
              <span className="visa-eyebrow">TRAVEL DOCUMENTS</span>
              <h1>Visa Management</h1>
              <p>Manage your visas and monitor their validity across countries.</p>
            </div>

            <button className="visa-primary-btn" onClick={openAdd}>
              <Plus size={18} /> Add New Visa
            </button>
          </div>

          <section className="visa-stats">
            <div className="visa-stat-card">
              <div className="visa-stat-icon blue"><Globe /></div>
              <div><span>Total Visas</span><strong>{stats.total}</strong></div>
            </div>

            <div className="visa-stat-card">
              <div className="visa-stat-icon green"><CheckCircle /></div>
              <div><span>Valid</span><strong>{stats.valid}</strong></div>
            </div>

            <div className="visa-stat-card">
              <div className="visa-stat-icon orange"><AlertTriangle /></div>
              <div><span>Expiring Soon</span><strong>{stats.expiring}</strong></div>
            </div>

            <div className="visa-stat-card">
              <div className="visa-stat-icon red"><XCircle /></div>
              <div><span>Expired</span><strong>{stats.expired}</strong></div>
            </div>
          </section>

          <section className="visa-panel">
            <div className="visa-toolbar">
              <div>
                <h2>Your Visas</h2>
                <p>All your registered visa records</p>
              </div>

              <div className="visa-filters">
                <div className="visa-search">
                  <Search size={17} />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search country, visa number..."
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Valid">Valid</option>
                  <option value="Expiring Soon">Expiring Soon</option>
                  <option value="Expired">Expired</option>
                  <option value="No Expiry">No Expiry</option>
                </select>

                <button className="visa-refresh" onClick={fetchVisas} title="Refresh">
                  <RefreshCw size={17} />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="visa-empty">Loading visa records...</div>
            ) : filteredVisas.length === 0 ? (
              <div className="visa-empty">
                <Globe size={38} />
                <h3>No visas found</h3>
                <p>Add your first visa or change your search filters.</p>
                <button className="visa-primary-btn" onClick={openAdd}>
                  <Plus size={17} /> Add Visa
                </button>
              </div>
            ) : (
              <div className="visa-table-wrap">
                <table className="visa-table">
                  <thead>
                    <tr>
                      <th>Visa Details</th>
                      <th>Country</th>
                      <th>Visa Number</th>
                      <th>Issue Date</th>
                      <th>Expiry Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredVisas.map(visa => {
                      const status = getVisaStatus(visa.expiryDate);

                      return (
                        <tr key={visa._id}>
                          <td>
                            <strong>{visa.documentName}</strong>
                            <small>{visa.issuingAuthority || "Visa document"}</small>
                          </td>
                          <td>{visa.country || "—"}</td>
                          <td>{visa.documentNumber || "—"}</td>
                          <td>{formatDate(visa.issueDate)}</td>
                          <td>{formatDate(visa.expiryDate)}</td>
                          <td>
                            <span className={`visa-status ${status.toLowerCase().replaceAll(" ", "-")}`}>
                              {statusIcon(status)} {status}
                            </span>
                          </td>
                          <td>
                            <div className="visa-actions">
                              <button title="View" onClick={() => {
                                setSelectedVisa(visa);
                                setModal("view");
                              }}><Eye size={17} /></button>

                              <button title="Edit" onClick={() => openEdit(visa)}>
                                <Edit size={17} />
                              </button>

                              <button title="Delete" onClick={() => handleDelete(visa)}>
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      {modal === "form" && (
        <div className="visa-modal-overlay">
          <div className="visa-modal">
            <div className="visa-modal-header">
              <div>
                <h2>{selectedVisa ? "Edit Visa" : "Add New Visa"}</h2>
                <p>Enter your visa information below.</p>
              </div>
              <button onClick={() => setModal("")}><X /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="visa-form-grid">
                <label>
                  Visa Name *
                  <input name="documentName" required value={form.documentName}
                    onChange={handleChange} placeholder="e.g. Tourist Visa" />
                </label>

                <label>
                  Country *
                  <input name="country" required value={form.country}
                    onChange={handleChange} placeholder="e.g. United States" />
                </label>

                <label>
                  Visa Number
                  <input name="documentNumber" value={form.documentNumber}
                    onChange={handleChange} placeholder="Enter visa number" />
                </label>

                <label>
                  Issuing Authority
                  <input name="issuingAuthority" value={form.issuingAuthority}
                    onChange={handleChange} placeholder="Embassy / Authority" />
                </label>

                <label>
                  Issue Date
                  <input type="date" name="issueDate" value={form.issueDate}
                    onChange={handleChange} />
                </label>

                <label>
                  Expiry Date *
                  <input type="date" name="expiryDate" required value={form.expiryDate}
                    onChange={handleChange} />
                </label>

                <label className="visa-full-field">
                  Notes
                  <textarea name="notes" rows="3" value={form.notes}
                    onChange={handleChange} placeholder="Additional information..." />
                </label>
              </div>

              <div className="visa-modal-actions">
                <button type="button" className="visa-cancel-btn"
                  onClick={() => setModal("")}>Cancel</button>
                <button type="submit" className="visa-primary-btn" disabled={saving}>
                  {saving ? "Saving..." : selectedVisa ? "Update Visa" : "Save Visa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modal === "view" && selectedVisa && (
        <div className="visa-modal-overlay">
          <div className="visa-modal visa-detail-modal">
            <div className="visa-modal-header">
              <div>
                <h2>Visa Details</h2>
                <p>Complete visa information</p>
              </div>
              <button onClick={() => setModal("")}><X /></button>
            </div>

            <div className="visa-detail-grid">
              <div><span>Visa Name</span><strong>{selectedVisa.documentName}</strong></div>
              <div><span>Country</span><strong>{selectedVisa.country || "—"}</strong></div>
              <div><span>Visa Number</span><strong>{selectedVisa.documentNumber || "—"}</strong></div>
              <div><span>Issuing Authority</span><strong>{selectedVisa.issuingAuthority || "—"}</strong></div>
              <div><span>Issue Date</span><strong>{formatDate(selectedVisa.issueDate)}</strong></div>
              <div><span>Expiry Date</span><strong>{formatDate(selectedVisa.expiryDate)}</strong></div>
              <div><span>Status</span><strong>{getVisaStatus(selectedVisa.expiryDate)}</strong></div>
              <div className="visa-detail-notes"><span>Notes</span><strong>{selectedVisa.notes || "No notes"}</strong></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default VisaManagement;