// src/components/modals/DocumentTrackingModal.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useDocumentsApi } from "../../api/documentsApi";
import TrackingTimeline from "./TrackingTimeline";
import BaseModal from "./BaseModal";
import { RefreshCw, AlertCircle } from "lucide-react";

const DocumentTrackingModal = ({ document, version = null, open, onClose }) => {
  const { getDocumentVersions } = useDocumentsApi();

  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isCustomer = ["customer", "collaborator"].includes(user?.role);

  const loadTimeline = useCallback(async () => {
    if (!document?.id) return;

    setLoading(true);
    setError(null);

    try {
      const res = await getDocumentVersions(document.id);
      let rows = Array.isArray(res?.data) ? res.data.slice() : [];

      if (version && (version.version_number || version.version_number === 0)) {
        rows = rows.filter(
          (r) => Number(r.version_number) === Number(version.version_number),
        );
      }

      if (isCustomer) {
        rows = rows.filter((r) => r.item_type === "version");
      }

      rows.sort(
        (a, b) =>
          new Date(a.event_time).getTime() - new Date(b.event_time).getTime(),
      );

      setTimeline(rows);
    } catch (err) {
      console.error("Timeline load failed", err);
      setError("Failed to load tracking history.");
      setTimeline([]);
    } finally {
      setLoading(false);
    }
  }, [document?.id, getDocumentVersions, isCustomer, version?.version_number]);

  useEffect(() => {
    if (!open) return;
    loadTimeline();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, document?.id, version?.version_number]);

  if (!open) return null;

  return (
    <BaseModal
      isOpen={open}
      onClose={onClose}
      title={`Document Tracking${version ? ` · Version ${version.version_number}` : ""}`}
      subtitle={document?.title}
      maxWidth="sm:max-w-3xl lg:max-w-4xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <button
            type="button"
            onClick={loadTimeline}
            disabled={loading}
            className="btn-secondary inline-flex items-center gap-2"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
            />
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <button type="button" onClick={onClose} className="btn-primary">
            Done
          </button>
        </div>
      }
    >
      {loading ? (
        <div className="space-y-4 animate-pulse py-2">
          <div className="h-24 bg-slate-100 rounded-xl" />
          <div className="h-32 bg-slate-100 rounded-xl" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center mb-3">
            <AlertCircle className="w-6 h-6 text-rose-600" />
          </div>
          <p className="text-[15px] font-semibold text-slate-900">{error}</p>
          <p className="text-[13px] text-slate-500 mt-1 mb-4">
            Please try refreshing the tracking timeline.
          </p>
          <button
            type="button"
            onClick={loadTimeline}
            className="btn-primary inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      ) : (
        <TrackingTimeline
          key={`${document?.id}-${version ? version.version_number : "all"}`}
          document={document}
          timeline={timeline}
          version={version}
        />
      )}
    </BaseModal>
  );
};

export default DocumentTrackingModal;
