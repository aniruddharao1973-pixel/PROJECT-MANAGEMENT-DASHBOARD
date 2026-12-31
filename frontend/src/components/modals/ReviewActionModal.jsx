// src/components/modals/ReviewActionModal.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import BaseModal from "./BaseModal";
import { toast } from "react-toastify";
import { CheckCircle2, XCircle, Loader2, FileText } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ReviewActionModal({
  open,
  mode = "approve",
  document,
  version,
  onClose,
  onSuccess,
}) {
  const token = localStorage.getItem("token");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      setComment("");
      setError("");
      setLoading(false);
    }
  }, [open]);

  if (!open || !document) return null;

  const isReject = mode === "reject";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isReject && comment.trim().length < 5) {
      setError("Please enter at least 5 characters for the rejection reason.");
      return;
    }

    try {
      setLoading(true);
      const url = `${API_BASE}/api/documents/${document.id}/${
        isReject ? "reject" : "approve"
      }`;
      await axios.post(
        url,
        {
          comment: isReject
            ? comment.trim()
            : comment.trim() || "Approved from review panel",
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      toast.success(
        isReject
          ? "Document rejected successfully"
          : "Document approved successfully",
      );
      onSuccess?.();
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || "Action failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={isReject ? "Reject Document" : "Approve Document"}
      subtitle={
        isReject
          ? "Rejecting notifies the department to upload a corrected version."
          : "Approving makes this version visible to the customer."
      }
      maxWidth="sm:max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-white border border-slate-200 text-indigo-600 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[15px] font-semibold text-slate-900 truncate">
              {document.title}
            </p>
            {version && (
              <p className="text-[13px] text-slate-500">
                Version {version.version_number}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="review-comment" className="enterprise-label">
            {isReject ? "Rejection Reason" : "Approval Comment"}{" "}
            {isReject ? (
              <span className="text-rose-600">*</span>
            ) : (
              <span className="text-slate-400 font-normal">(Optional)</span>
            )}
          </label>
          <textarea
            id="review-comment"
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              isReject
                ? "Explain clearly why this document is being rejected..."
                : "Optional comment for the approval record..."
            }
            className="w-full p-3.5 rounded-lg bg-white border border-slate-300 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10"
            autoFocus
          />
          {error && (
            <p className="mt-1.5 text-[13px] font-medium text-rose-600">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={
              isReject
                ? "btn-danger"
                : "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[15px] font-medium shadow-sm transition-colors disabled:opacity-50"
            }
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isReject ? (
              <XCircle className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
            {loading
              ? "Processing..."
              : isReject
                ? "Confirm Rejection"
                : "Confirm Approval"}
          </button>
        </div>
      </form>
    </BaseModal>
  );
}
