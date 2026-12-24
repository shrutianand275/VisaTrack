import { useState } from "react";
import { Upload, FileText, Download, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import api from "../services/api";
import "../styles/document-upload.css";

function DocumentUpload({ documentId, document }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // NOTIFY OTHER COMPONENTS
  const notifyDocumentsUpdated = () => {
    window.dispatchEvent(
      new Event("visatrack-documents-updated")
    );
  };

  // UPLOAD DOCUMENT
  const handleUpload = async (event) => {
    event.preventDefault();

    if (!file) {
      toast.error("Please select a document.");
      return;
    }

    const formData = new FormData();
    formData.append("document", file);

    try {
      setLoading(true);

      await api.post(
        `/documents/${documentId}/upload`,
        formData
      );

      toast.success("Document uploaded successfully.");

      setFile(null);

      notifyDocumentsUpdated();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Upload failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // DOWNLOAD DOCUMENT
  const handleDownload = async () => {
    try {
      const response = await api.get(
        `/documents/${documentId}/file`
      );

      const downloadUrl =
        response.data.downloadUrl ||
        response.data.fileUrl;

      if (!downloadUrl) {
        toast.error("Download link is unavailable.");
        return;
      }

      window.open(
        downloadUrl,
        "_blank",
        "noopener,noreferrer"
      );
    } catch (error) {
      toast.error("Unable to access document.");
    }
  };

  // DELETE UPLOADED FILE
  const handleDelete = async () => {
    if (!window.confirm("Remove this uploaded file?")) return;

    try {
      setLoading(true);

      await api.delete(
        `/documents/${documentId}/file`
      );

      toast.success("File removed successfully.");

      setFile(null);

      notifyDocumentsUpdated();
    } catch (error) {
      toast.error("Unable to remove file.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="document-upload-card">
      <div className="document-upload-heading">
        <FileText size={20} />

        <div>
          <h3>Document Attachment</h3>
          <p>Securely store your travel document.</p>
        </div>
      </div>

      {document?.cloudinaryPublicId ? (
        <div className="uploaded-document">
          <FileText size={22} />

          <div className="uploaded-document-info">
            <strong>
              {document.originalFilename || "Uploaded document"}
            </strong>

            <span>
              {document.fileSize
                ? `${(document.fileSize / 1024).toFixed(1)} KB`
                : "File uploaded"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            title="Download"
            disabled={loading}
          >
            <Download size={18} />
          </button>

          <button
            type="button"
            onClick={handleDelete}
            title="Remove"
            disabled={loading}
          >
            <Trash2 size={18} />
          </button>
        </div>
      ) : (
        <form onSubmit={handleUpload}>
          <label className="document-file-input">
            <Upload size={25} />

            <strong>Select document</strong>

            <span>PDF, JPG or PNG · Maximum 5 MB</span>

            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              onChange={(event) =>
                setFile(event.target.files[0] || null)
              }
            />
          </label>

          {file && (
            <p className="selected-file">
              {file.name}
            </p>
          )}

          <button
            type="submit"
            className="document-upload-button"
            disabled={loading || !file}
          >
            {loading ? "Uploading..." : "Upload Document"}
          </button>
        </form>
      )}
    </div>
  );
}

export default DocumentUpload;