import React, { useEffect, useMemo, useState } from "react";
import {
  Plus, Search, FileText, Pencil, Trash2, Eye,
  CalendarDays, ShieldCheck, AlertTriangle, X
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import Sidebar from "../components/dashboard/Sidebar";
import Topbar from "../components/dashboard/Topbar";
import "../styles/documents.css";

const initialForm = {
  documentName: "",
  documentType: "Passport",
  country: "",
  documentNumber: "",
  issueDate: "",
  expiryDate: "",
  issuingAuthority: "",
  notes: "",
};

const getStatus = (expiryDate) => {
  if (!expiryDate) return "No Expiry";

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);

  const days = Math.ceil((expiry - today) / 86400000);

  if (days < 0) return "Expired";
  if (days <= 90) return "Expiring Soon";
  return "Valid";
};

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewDocument, setViewDocument] = useState(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await api.get("/documents");
      setDocuments(response.data.documents || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const query = search.toLowerCase();

      const matchesSearch =
        doc.documentName?.toLowerCase().includes(query) ||
        doc.documentNumber?.toLowerCase().includes(query) ||
        doc.country?.toLowerCase().includes(query);

      const matchesType =
        typeFilter === "All" || doc.documentType === typeFilter;

      const matchesStatus =
        statusFilter === "All" ||
        getStatus(doc.expiryDate) === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [documents, search, typeFilter, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (doc) => {
    setEditingId(doc._id);

    setForm({
      documentName: doc.documentName || "",
      documentType: doc.documentType || "Passport",
      country: doc.country || "",
      documentNumber: doc.documentNumber || "",
      issueDate: doc.issueDate ? doc.issueDate.slice(0, 10) : "",
      expiryDate: doc.expiryDate ? doc.expiryDate.slice(0, 10) : "",
      issuingAuthority: doc.issuingAuthority || "",
      notes: doc.notes || "",
    });

    setModalOpen(true);
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      form.issueDate &&
      form.expiryDate &&
      new Date(form.expiryDate) < new Date(form.issueDate)
    ) {
      toast.error("Expiry date cannot be before issue date");
      return;
    }

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/documents/${editingId}`, form);
        toast.success("Document updated successfully");
      } else {
        await api.post("/documents", form);
        toast.success("Document added successfully");
      }

      setModalOpen(false);
      setForm(initialForm);
      setEditingId(null);
      await fetchDocuments();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to save document"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/documents/${id}`);
      toast.success("Document deleted successfully");
      await fetchDocuments();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete document"
      );
    }
  };

  const stats = {
    total: documents.length,
    valid: documents.filter(
      (doc) => getStatus(doc.expiryDate) === "Valid"
    ).length,
    expiring: documents.filter(
      (doc) => getStatus(doc.expiryDate) === "Expiring Soon"
    ).length,
    expired: documents.filter(
      (doc) => getStatus(doc.expiryDate) === "Expired"
    ).length,
  };

  const statusClass = (status) => {
    if (status === "Valid") return "doc-status-valid";
    if (status === "Expiring Soon") return "doc-status-warning";
    if (status === "Expired") return "doc-status-expired";
    return "doc-status-neutral";
  };

  return (
    <div className="dashboard-layout">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <main className={`dashboard-main ${collapsed ? "expanded" : ""}`}>
        <Topbar />

        <div className="documents-page">

          <div className="documents-heading">
            <div>
              <span className="documents-eyebrow">DOCUMENT MANAGEMENT</span>
              <h1>My Documents</h1>
              <p>Manage and monitor all your important travel documents.</p>
            </div>

            <button className="add-document-btn" onClick={openAddModal}>
              <Plus size={19} />
              Add Document
            </button>
          </div>

          <div className="document-stat-grid">
            <div className="document-stat-card">
              <div className="document-stat-icon blue"><FileText /></div>
              <div><span>Total Documents</span><h2>{stats.total}</h2></div>
            </div>

            <div className="document-stat-card">
              <div className="document-stat-icon green"><ShieldCheck /></div>
              <div><span>Valid Documents</span><h2>{stats.valid}</h2></div>
            </div>

            <div className="document-stat-card">
              <div className="document-stat-icon orange"><CalendarDays /></div>
              <div><span>Expiring Soon</span><h2>{stats.expiring}</h2></div>
            </div>

            <div className="document-stat-card">
              <div className="document-stat-icon red"><AlertTriangle /></div>
              <div><span>Expired</span><h2>{stats.expired}</h2></div>
            </div>
          </div>

          <div className="documents-table-card">
            <div className="documents-toolbar">
              <div>
                <h3>All Documents</h3>
                <p>Your saved travel records</p>
              </div>

              <div className="documents-filters">
                <div className="document-search">
                  <Search size={17} />
                  <input
                    type="text"
                    placeholder="Search documents..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="All">All Types</option>
                  <option value="Passport">Passport</option>
                  <option value="Visa">Visa</option>
                  <option value="Travel Insurance">Insurance</option>
                  <option value="Vaccination Certificate">Vaccination</option>
                  <option value="Flight Ticket">Flight Ticket</option>
                  <option value="Other">Other</option>
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Valid">Valid</option>
                  <option value="Expiring Soon">Expiring Soon</option>
                  <option value="Expired">Expired</option>
                  <option value="No Expiry">No Expiry</option>
                </select>
              </div>
            </div>

            <div className="documents-table-wrapper">
              <table className="documents-table">
                <thead>
                  <tr>
                    <th>DOCUMENT</th>
                    <th>TYPE</th>
                    <th>COUNTRY</th>
                    <th>EXPIRY DATE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="documents-empty">
                        Loading documents...
                      </td>
                    </tr>
                  ) : filteredDocuments.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="documents-empty">
                        <FileText size={35} />
                        <strong>No documents found</strong>
                        <span>Add a travel document to get started.</span>
                      </td>
                    </tr>
                  ) : (
                    filteredDocuments.map((doc) => {
                      const status = getStatus(doc.expiryDate);

                      return (
                        <tr key={doc._id}>
                          <td>
                            <div className="document-name-cell">
                              <div className="document-file-icon">
                                <FileText size={19} />
                              </div>
                              <div>
                                <strong>{doc.documentName}</strong>
                                <span>{doc.documentNumber || "No number added"}</span>
                              </div>
                            </div>
                          </td>

                          <td>{doc.documentType}</td>
                          <td>{doc.country || "—"}</td>
                          <td>
                            {doc.expiryDate
                              ? new Date(doc.expiryDate).toLocaleDateString("en-IN")
                              : "Not specified"}
                          </td>
                          <td>
                            <span className={`doc-status ${statusClass(status)}`}>
                              {status}
                            </span>
                          </td>

                          <td>
                            <div className="document-actions">
                              <button title="View" onClick={() => setViewDocument(doc)}>
                                <Eye size={17} />
                              </button>
                              <button title="Edit" onClick={() => openEditModal(doc)}>
                                <Pencil size={17} />
                              </button>
                              <button
                                title="Delete"
                                className="delete-action"
                                onClick={() => handleDelete(doc._id)}
                              >
                                <Trash2 size={17} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="documents-table-footer">
              Showing {filteredDocuments.length} of {documents.length} documents
            </div>
          </div>
        </div>
      </main>

      {modalOpen && (
        <div className="document-modal-overlay">
          <div className="document-modal">
            <div className="document-modal-header">
              <div>
                <h2>{editingId ? "Edit Document" : "Add New Document"}</h2>
                <p>Enter your travel document details.</p>
              </div>
              <button onClick={() => setModalOpen(false)}><X /></button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="document-form-grid">

                <label className="document-form-full">
                  Document Name *
                  <input
                    name="documentName"
                    value={form.documentName}
                    onChange={handleChange}
                    placeholder="e.g. Indian Passport"
                    maxLength="100"
                    required
                  />
                </label>

                <label>
                  Document Type *
                  <select
                    name="documentType"
                    value={form.documentType}
                    onChange={handleChange}
                    required
                  >
                    <option>Passport</option>
                    <option>Visa</option>
                    <option>Travel Insurance</option>
                    <option>Vaccination Certificate</option>
                    <option>Flight Ticket</option>
                    <option>Other</option>
                  </select>
                </label>

                <label>
                  Country
                  <input
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    placeholder="e.g. India"
                  />
                </label>

                <label>
                  Document Number
                  <input
                    name="documentNumber"
                    value={form.documentNumber}
                    onChange={handleChange}
                    placeholder="Enter document number"
                  />
                </label>

                <label>
                  Issuing Authority
                  <input
                    name="issuingAuthority"
                    value={form.issuingAuthority}
                    onChange={handleChange}
                    placeholder="Issuing authority"
                  />
                </label>

                <label>
                  Issue Date
                  <input
                    type="date"
                    name="issueDate"
                    value={form.issueDate}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Expiry Date
                  <input
                    type="date"
                    name="expiryDate"
                    value={form.expiryDate}
                    onChange={handleChange}
                  />
                </label>

                <label className="document-form-full">
                  Notes
                  <textarea
                    name="notes"
                    rows="3"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Additional information..."
                  />
                </label>

              </div>

              <div className="document-modal-actions">
                <button
                  type="button"
                  className="document-cancel-btn"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>

                <button type="submit" disabled={saving} className="add-document-btn">
                  {saving ? "Saving..." : editingId ? "Update Document" : "Save Document"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewDocument && (
        <div className="document-modal-overlay">
          <div className="document-modal document-view-modal">
            <div className="document-modal-header">
              <div>
                <h2>Document Details</h2>
                <p>Complete document information</p>
              </div>
              <button onClick={() => setViewDocument(null)}><X /></button>
            </div>

            <div className="document-details-grid">
              {Object.entries({
                "Document Name": viewDocument.documentName,
                "Document Type": viewDocument.documentType,
                Country: viewDocument.country || "—",
                "Document Number": viewDocument.documentNumber || "—",
                "Issue Date": viewDocument.issueDate
                  ? new Date(viewDocument.issueDate).toLocaleDateString("en-IN")
                  : "—",
                "Expiry Date": viewDocument.expiryDate
                  ? new Date(viewDocument.expiryDate).toLocaleDateString("en-IN")
                  : "—",
                "Issuing Authority": viewDocument.issuingAuthority || "—",
                Notes: viewDocument.notes || "—",
              }).map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>

            <button
              className="add-document-btn document-view-close"
              onClick={() => setViewDocument(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Documents;