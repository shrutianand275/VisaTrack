import { FileText, ArrowRight } from "lucide-react";

const ExpiryTable = ({ documents = [] }) => {
  const getStatus = (expiryDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(expiryDate);
    expiry.setHours(0, 0, 0, 0);

    const days = Math.ceil(
      (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (days < 0) return { label: "Expired", className: "expired" };
    if (days <= 30) return { label: "Expiring Soon", className: "expiring" };

    return { label: "Valid", className: "valid" };
  };

  return (
    <div className="expiry-card">
      <div className="section-heading">
        <div>
          <h3>Upcoming Expirations</h3>
          <p>Keep track of your important travel documents.</p>
        </div>

        <button
          type="button"
          className="view-all-button"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent("visatrack-feature", {
                detail: "My Documents",
              })
            )
          }
        >
          View all <ArrowRight size={16} />
        </button>
      </div>

      {documents.length === 0 ? (
        <div className="empty-documents">
          <div className="empty-document-icon">
            <FileText size={27} />
          </div>

          <h4>No documents added yet</h4>

          <p>
            Your upcoming passport, visa and document expirations
            will appear here.
          </p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="expiry-table">
            <thead>
              <tr>
                <th>DOCUMENT</th>
                <th>COUNTRY</th>
                <th>EXPIRY DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {documents.map((document) => {
                const status = getStatus(document.expiryDate);

                return (
                  <tr key={document._id}>
                    <td>
                      <strong>{document.documentName}</strong>
                      <span>{document.documentType}</span>
                    </td>

                    <td>{document.country || "—"}</td>

                    <td>
                      {new Date(document.expiryDate).toLocaleDateString(
                        "en-IN"
                      )}
                    </td>

                    <td>
                      <span className={`document-status ${status.className}`}>
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ExpiryTable;