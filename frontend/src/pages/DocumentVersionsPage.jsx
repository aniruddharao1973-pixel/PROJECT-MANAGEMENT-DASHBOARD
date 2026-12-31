// src/pages/DocumentVersionsPage.jsx
import React, { useEffect, useState } from "react";
import PageLoader from "../components/PageLoader";
import { useParams } from "react-router-dom";
import { useDocumentsApi } from "../api/documentsApi";
import { formatDate } from "../utils/formatDate";
import { Download, History, Loader2 } from "lucide-react";

const DocumentVersionsPage = () => {
  const { documentId } = useParams();
  const { getDocumentVersions } = useDocumentsApi();

  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadVersions = async () => {
      try {
        const res = await getDocumentVersions(documentId);
        setVersions(res.data || []);
      } catch (err) {
        console.error("Failed to load document versions:", err);
      } finally {
        setLoading(false);
      }
    };
    loadVersions();
  }, [documentId]);

  if (loading) {
    return <PageLoader variant="table" label="Loading document versions..." />;
  }

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-slate-200">
        <h1 className="page-heading">Document Versions</h1>
        <p className="text-[15px] text-slate-600 mt-1">
          Complete version history for this document.
        </p>
      </div>

      {versions.length === 0 ? (
        <div className="enterprise-card p-14 text-center">
          <History className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-[16px] font-medium text-slate-700">
            No versions found
          </p>
        </div>
      ) : (
        <div className="enterprise-card divide-y divide-slate-200 overflow-hidden">
          {versions.map((v) => (
            <div
              key={v.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center font-semibold text-[15px] shrink-0">
                  v{v.version_number}
                </div>
                <div>
                  <h3 className="text-[16px] font-semibold text-slate-900">
                    Version {v.version_number}
                  </h3>
                  <p className="text-[14px] text-slate-500 mt-0.5">
                    Uploaded {formatDate(v.created_at)}
                  </p>
                </div>
              </div>

              <a
                href={`http://localhost:5000${v.file_path}`}
                download={v.filename}
                className="btn-secondary h-10 px-4"
              >
                <Download className="w-4 h-4" />
                Download
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DocumentVersionsPage;
