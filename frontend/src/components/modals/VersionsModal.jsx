// src/components/modals/VersionsModal.jsx
import React, { useState, useEffect } from "react";
import { formatDate } from "../../utils/formatDate";
import ReviewActionModal from "./ReviewActionModal";
import DocumentTrackingModal from "./DocumentTrackingModal";
import BaseModal from "./BaseModal";
import {
  ChevronDown,
  ChevronUp,
  History,
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  FileSignature,
  FileText,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const VersionsModal = ({
  document: doc,
  versions = [],
  onClose,
  onRefresh,
  onOpenTracking,
}) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isCustomer = ["customer", "collaborator"].includes(user?.role);

  const [localVersions, setLocalVersions] = useState(versions);
  const [expandedRow, setExpandedRow] = useState(null);
  const [reviewMode, setReviewMode] = useState(null); // "approve" | "reject"
  const [trackingVersion, setTrackingVersion] = useState(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;
  const totalPages = Math.ceil(localVersions.length / rowsPerPage);

  const paginatedVersions = localVersions.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  // Show only actual version rows in Version History (approval events live in Tracking)
  useEffect(() => {
    const versionRows = (Array.isArray(versions) ? versions : [])
      .filter((v) => v.item_type === "version")
      .sort((a, b) => Number(b.version_number) - Number(a.version_number));
    setLocalVersions(versionRows);
  }, [versions]);

  if (!doc) return null;

  const toggleRow = (id) => {
    setExpandedRow(expandedRow === id ? null : id);
  };

  const getVersionSummary = (v) => {
    if (v.is_signed) {
      const role =
        v.signed_by_role ||
        (v.actor_name?.toLowerCase().includes("admin") ? "Admin" : "Customer");

      return (
        <div className="flex items-center gap-2">
          <FileSignature className="w-4 h-4 text-indigo-600 shrink-0" />
          <div>
            <div className="text-indigo-700 font-medium text-[14px]">
              Signature added
            </div>
            <div className="text-[12px] text-slate-500">{role}</div>
          </div>
        </div>
      );
    }

    if (v.version_number === 1) {
      return (
        <span className="text-slate-700 font-medium">
          Initial document upload
        </span>
      );
    }

    if (v.change_log?.changes?.length > 0) {
      return (
        <span className="text-indigo-700 font-medium">Content updated</span>
      );
    }

    return (
      <span className="text-indigo-700 font-medium">New version uploaded</span>
    );
  };

  return (
    <>
      <BaseModal
        isOpen={!!doc}
        onClose={onClose}
        title="Version History"
        subtitle={doc.title}
        maxWidth="sm:max-w-4xl lg:max-w-5xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <span className="text-[13px] text-slate-500">
              {localVersions.length}{" "}
              {localVersions.length === 1 ? "version" : "versions"} recorded
            </span>

            <div className="flex items-center gap-3">
              {totalPages > 1 && (
                <div className="flex items-center gap-1.5 mr-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[13px] font-medium text-slate-700 px-2">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    aria-label="Next page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        }
      >
        {localVersions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mb-3">
              <History className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-[15px] font-semibold text-slate-900">
              No versions found
            </p>
            <p className="text-[13px] text-slate-500 mt-1">
              Uploaded versions and review events will appear here.
            </p>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[12px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4 w-12">#</th>
                    <th className="py-3 px-4">Version</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Uploaded By</th>
                    <th className="py-3 px-4">Summary</th>
                    {!isCustomer && (
                      <th className="py-3 px-4 text-right">Actions</th>
                    )}
                    <th className="py-3 px-4 w-10"></th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 text-[14px]">
                  {paginatedVersions.map((v, index) => {
                    // APPROVAL / REVIEW EVENT ROW
                    if (v.item_type === "approval") {
                      if (isCustomer) return null;

                      return (
                        <tr
                          key={v.id}
                          className="bg-amber-50/40 hover:bg-amber-50/70 transition-colors"
                        >
                          <td className="py-3.5 px-4 text-slate-400">—</td>

                          <td className="py-3.5 px-4">
                            {v.approval_action === "approved" && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Reviewed & Approved
                              </span>
                            )}

                            {v.approval_action === "rejected" && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                                <XCircle className="w-3.5 h-3.5" />
                                Rejected
                              </span>
                            )}

                            {v.approval_action === "submitted" && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                <Clock className="w-3.5 h-3.5" />
                                Sent for Review
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                            {formatDate(v.event_time)}
                          </td>

                          <td className="py-3.5 px-4 text-slate-700 font-medium">
                            {v.actor_name || "—"}
                          </td>

                          <td className="py-3.5 px-4 text-slate-600">
                            {v.approval_comment || "No comments"}
                          </td>

                          {!isCustomer && <td className="py-3.5 px-4"></td>}
                          <td className="py-3.5 px-4"></td>
                        </tr>
                      );
                    }

                    const isVersionRow = v.item_type === "version";
                    const isLatest =
                      isVersionRow && v.version_number === doc.current_version;
                    const isExpanded = expandedRow === v.id;

                    return (
                      <React.Fragment
                        key={`row-${v.version_number}-${v.item_type}-${v.event_time}`}
                      >
                        <tr
                          onClick={() => toggleRow(v.id)}
                          className={`cursor-pointer transition-colors ${
                            isExpanded
                              ? "bg-indigo-50/40"
                              : "hover:bg-slate-50/80"
                          }`}
                        >
                          <td className="py-3.5 px-4 text-slate-500 font-medium">
                            {(currentPage - 1) * rowsPerPage + index + 1}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-900">
                                Version {v.version_number}
                              </span>
                              {isLatest && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  Latest
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                            {formatDate(v.event_time)}
                          </td>

                          <td className="py-3.5 px-4 text-slate-800 font-medium whitespace-nowrap">
                            {v.actor_name || "System"}
                          </td>

                          <td className="py-3.5 px-4">
                            <div>
                              {getVersionSummary(v)}
                              {isLatest && (
                                <div className="text-[12px] text-emerald-600 font-medium mt-0.5">
                                  Current active version
                                </div>
                              )}
                            </div>
                          </td>

                          {!isCustomer && (
                            <td
                              className="py-3.5 px-4 text-right whitespace-nowrap"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {isVersionRow && (
                                <button
                                  type="button"
                                  onClick={() => setTrackingVersion(v)}
                                  title={`View tracking for version ${v.version_number}`}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors"
                                >
                                  <Activity className="w-3.5 h-3.5 text-indigo-600" />
                                  Tracking
                                </button>
                              )}
                            </td>
                          )}

                          <td className="py-3.5 px-4 text-right text-slate-400">
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-slate-600 inline" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-slate-400 inline" />
                            )}
                          </td>
                        </tr>

                        {/* EXPANDED DETAILS */}
                        {isExpanded && (
                          <tr className="bg-slate-50/70">
                            <td
                              colSpan={isCustomer ? 6 : 7}
                              className="px-6 py-5 space-y-4 border-t border-slate-100"
                            >
                              {/* CURRENT REVIEW STATUS */}
                              <div>
                                {["customer", "collaborator"].includes(
                                  user?.role,
                                ) && (
                                  <>
                                    {doc.review_status === "approved" ? (
                                      <div className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-[13px] font-medium">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                        Document Available
                                      </div>
                                    ) : (
                                      <div className="inline-flex items-center gap-2 px-3 py-2 bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-[13px] font-medium">
                                        <Clock className="w-4 h-4 text-slate-500" />
                                        Document under processing
                                      </div>
                                    )}
                                  </>
                                )}

                                {["admin", "techsales", "department"].includes(
                                  user?.role,
                                ) && (
                                  <>
                                    {doc.review_status === "pending" && (
                                      <div className="inline-flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg text-[13px] font-medium">
                                        <Clock className="w-4 h-4 text-amber-600" />
                                        Waiting for Admin Review
                                      </div>
                                    )}

                                    {doc.review_status === "approved" && (
                                      <div className="inline-flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-[13px] font-medium">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                        Document Approved — Visible to Customer
                                      </div>
                                    )}

                                    {doc.review_status === "rejected" && (
                                      <div className="inline-flex items-center gap-2 px-3 py-2 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-[13px] font-medium">
                                        <XCircle className="w-4 h-4 text-rose-600" />
                                        Document Rejected — Department must
                                        re-upload
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>

                              {/* ADMIN / TECHSALES ACTIONS */}
                              {user &&
                                (user.role === "admin" ||
                                  user.role === "techsales") &&
                                isVersionRow &&
                                isLatest &&
                                doc.review_status === "pending" &&
                                doc.current_version === v.version_number && (
                                  <div className="p-4 bg-white border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                      <button
                                        type="button"
                                        onClick={() => setReviewMode("approve")}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-[13px] font-medium rounded-lg hover:bg-emerald-700 transition-colors"
                                      >
                                        <CheckCircle2 className="w-4 h-4" />
                                        Approve Document
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => setReviewMode("reject")}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 text-white text-[13px] font-medium rounded-lg hover:bg-rose-700 transition-colors"
                                      >
                                        <XCircle className="w-4 h-4" />
                                        Reject Document
                                      </button>
                                    </div>

                                    <span className="text-[12px] text-slate-500">
                                      Review actions visible only to Admin /
                                      Techsales
                                    </span>
                                  </div>
                                )}

                              {/* CHANGE LOG SECTION */}
                              {v.change_log &&
                                v.change_log.changes?.length > 0 && (
                                  <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-2 text-slate-900 font-semibold text-[14px]">
                                        <FileText className="w-4 h-4 text-indigo-600" />
                                        Detected Changes
                                      </div>
                                      {v.change_log.changed_by && (
                                        <span className="text-[12px] text-slate-500">
                                          Changed by{" "}
                                          <strong className="text-slate-700">
                                            {v.change_log.changed_by.name}
                                          </strong>{" "}
                                          ({v.change_log.changed_by.role})
                                        </span>
                                      )}
                                    </div>

                                    <div className="divide-y divide-slate-100">
                                      {v.change_log.changes.map((c, idx) => (
                                        <div
                                          key={idx}
                                          className="py-2.5 text-[13px] space-y-1"
                                        >
                                          <span
                                            className={`inline-block text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded ${
                                              c.type === "word"
                                                ? "bg-emerald-50 text-emerald-700"
                                                : c.type === "sentence"
                                                  ? "bg-indigo-50 text-indigo-700"
                                                  : "bg-rose-50 text-rose-700"
                                            }`}
                                          >
                                            {c.type} change
                                          </span>

                                          <p className="text-slate-600 whitespace-pre-line">
                                            <span className="font-medium text-slate-700">
                                              From:{" "}
                                            </span>
                                            <span className="text-rose-600 bg-rose-50/70 px-1 rounded">
                                              {c.type === "paragraph"
                                                ? c.old
                                                : `"${c.old}"`}
                                            </span>
                                          </p>

                                          <p className="text-slate-600 whitespace-pre-line">
                                            <span className="font-medium text-slate-700">
                                              To:{" "}
                                            </span>
                                            <span className="text-emerald-700 bg-emerald-50/70 px-1 rounded">
                                              {c.type === "paragraph"
                                                ? c.new
                                                : `"${c.new}"`}
                                            </span>
                                          </p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </BaseModal>

      {/* TRACKING MODAL — INTERNAL ONLY SAFETY GATE */}
      {trackingVersion && !isCustomer && (
        <DocumentTrackingModal
          key={`track-${trackingVersion.version_number}`}
          open={!!trackingVersion}
          document={doc}
          version={{
            version_number: Number(trackingVersion.version_number),
            event_time: trackingVersion.event_time,
          }}
          onClose={() => setTrackingVersion(null)}
        />
      )}

      <ReviewActionModal
        open={!!reviewMode}
        mode={reviewMode}
        document={doc}
        version={localVersions.find(
          (v) => Number(v.version_number) === Number(doc.current_version),
        )}
        onClose={() => setReviewMode(null)}
        onSuccess={() => {
          setReviewMode(null);
          onRefresh?.();
        }}
      />
    </>
  );
};

export default VersionsModal;
