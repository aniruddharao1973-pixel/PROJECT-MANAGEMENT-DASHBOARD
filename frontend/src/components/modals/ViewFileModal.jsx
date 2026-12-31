// src/components/modals/ViewFileModal.jsx
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import ViewFilePreview from "./viewfile/ViewFilePreview";
import ViewCommentsPanel from "./viewfile/ViewCommentsPanel";
import { useDocumentsApi } from "../../api/documentsApi";
import SignatureAccessModal from "./SignatureAccessModal";
import ReviewActionModal from "./ReviewActionModal";
import {
  ShieldCheck,
  X,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Info,
  Lock,
} from "lucide-react";

const API_BASE =
  import.meta.env.VITE_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:5000`;

const ViewFileModal = ({ file, projectId, folderId, onClose }) => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const { signDocument, getDocumentVersions, getSignatureAccess } =
    useDocumentsApi();
  const isDesktop = window.matchMedia("(min-width: 768px)").matches;

  /* ========================= STATE ========================= */
  const [toasts, setToasts] = useState([]);
  const [signing, setSigning] = useState(false);
  const [latestSignedInfo, setLatestSignedInfo] = useState(null);
  const [previewFile, setPreviewFile] = useState(file);
  const [showSignatureAccess, setShowSignatureAccess] = useState(false);
  const [signedUsers, setSignedUsers] = useState([]);
  const [reviewMode, setReviewMode] = useState(null); // "approve" | "reject"

  useEffect(() => {
    setPreviewFile(file);
  }, [file?.id]);

  /* ========================= ROLE CHECK ========================= */
  const canAttemptSign =
    user?.role === "admin" ||
    user?.role === "techsales" ||
    (user?.role === "customer" && previewFile?.allow_customer_sign === true) ||
    (user?.role === "department" &&
      previewFile?.allow_department_sign === true);

  const showSignDisabledTooltip =
    (user?.role === "customer" || user?.role === "department") &&
    !canAttemptSign;

  /* ========================= TOAST ========================= */
  const pushToast = (text, type = "info", ttl = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, type }]);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, ttl);
  };

  /* ========================= ESCAPE TO CLOSE ========================= */
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !showSignatureAccess) {
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, showSignatureAccess]);

  /* ========================= PDF SIGN HANDLER ========================= */
  const handlePdfSignRequest = async ({ signatures }) => {
    try {
      if (!Array.isArray(signatures) || signatures.length === 0) {
        pushToast("No signatures to save", "error");
        return false;
      }

      setSigning(true);

      const safePayload = signatures.map((s) => ({
        id: s.id,
        page: s.page,
        x: s.x,
        y: s.y,
        width: s.width,
        height: s.height,
        xPercent: s.xPercent,
        yPercent: s.yPercent,
        widthPercent: s.widthPercent,
        heightPercent: s.heightPercent,
        pdfRenderWidth: s.pdfRenderWidth,
        pdfRenderHeight: s.pdfRenderHeight,
        signatureData: s.signatureData,
      }));

      await signDocument(file.id, {
        signatures: safePayload,
      });

      pushToast(
        `Document signed with ${safePayload.length} signature(s). New version created.`,
        "success",
      );

      const res = await getDocumentVersions(file.id);
      const versions = res.data || [];

      const signedVersions = versions.filter((v) => v.is_signed && v.signed_by);

      if (signedVersions.length > 0) {
        const latest = signedVersions.reduce((a, b) =>
          b.version_number > a.version_number ? b : a,
        );

        setSignedUsers(
          signedVersions.map((v) => ({
            userId: v.signed_by,
            name: v.signed_by_name,
            at: v.signed_at,
            version: v.version_number,
          })),
        );

        setLatestSignedInfo({
          signedBy: latest.signed_by_name || "Unknown user",
          signedAt: latest.signed_at,
          signatureType: latest.signature_type,
        });

        setPreviewFile((prev) => ({
          ...prev,
          file_path: latest.file_path,
        }));
      }

      return true;
    } catch (err) {
      const status = err?.response?.status;
      const message = err?.response?.data?.message;

      console.error("Signing error details:", err);

      if (status === 400) {
        pushToast(message || "Invalid signature data", "error");
      } else if (status === 409) {
        pushToast("Document was modified by another user", "error");
      } else if (status === 500) {
        pushToast(
          "Server error while signing document. Please try again.",
          "error",
        );
      } else {
        pushToast(message || "Failed to sign document", "error");
      }
      return false;
    } finally {
      setSigning(false);
    }
  };

  /* ========================= LOCK BACKGROUND SCROLL ========================= */
  useEffect(() => {
    const isVideo =
      previewFile?.filename &&
      /\.(mp4|webm|ogg|mov)$/i.test(previewFile.filename);

    if (isVideo) return;

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prev;
    };
  }, [previewFile]);

  /* ========================= LOAD VERSIONS ========================= */
  useEffect(() => {
    if (!previewFile?.id) return;

    const loadVersions = async () => {
      try {
        const res = await getDocumentVersions(previewFile.id);
        const versions = res.data || [];

        const signedVersions = versions.filter(
          (v) => v.is_signed && v.signed_by,
        );

        setSignedUsers(
          signedVersions.map((v) => ({
            userId: v.signed_by,
            name: v.signed_by_name,
            at: v.signed_at,
            version: v.version_number,
          })),
        );

        if (signedVersions.length > 0) {
          const latest = signedVersions.reduce((a, b) =>
            b.version_number > a.version_number ? b : a,
          );

          setLatestSignedInfo({
            signedBy: latest.signed_by_name,
            signedAt: latest.signed_at,
            signatureType: latest.signature_type,
          });
        } else {
          setLatestSignedInfo(null);
        }
      } catch (err) {
        console.error("Failed to load document versions", err);
      }
    };

    loadVersions();
  }, [previewFile?.id]);

  /* ========================= SIGNATURE ACCESS POLLING ========================= */
  useEffect(() => {
    if (!previewFile?.id) return;
    if (user.role === "admin" || user.role === "techsales") return;

    let isActive = true;
    const pollSignatureAccess = async () => {
      try {
        const res = await getSignatureAccess(previewFile.id);
        const data = res.data;
        if (!isActive) return;

        setPreviewFile((prev) => {
          if (!prev) return prev;
          if (
            prev.allow_customer_sign === data.allowCustomerSign &&
            prev.allow_department_sign === data.allowDepartmentSign
          ) {
            return prev;
          }
          return {
            ...prev,
            allow_customer_sign: data.allowCustomerSign,
            allow_department_sign: data.allowDepartmentSign,
          };
        });
      } catch (err) {
        console.warn("Signature access polling failed", err?.message);
      }
    };

    pollSignatureAccess();
    const intervalId = setInterval(pollSignatureAccess, 2500);

    return () => {
      isActive = false;
      clearInterval(intervalId);
    };
  }, [previewFile?.id, user.role]);

  return createPortal(
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[9999]"
      onClick={onClose}
    >
      {/* ===== ENTERPRISE TOASTS ===== */}
      <div className="fixed right-4 top-4 space-y-2 z-[10100] pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border bg-white text-[13px] font-medium text-slate-800 ${
              t.type === "error"
                ? "border-rose-200"
                : t.type === "success"
                  ? "border-emerald-200"
                  : "border-slate-200"
            }`}
          >
            {t.type === "error" && (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            {t.type === "success" && (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            )}
            {t.type === "info" && (
              <Info className="w-4 h-4 text-indigo-600 shrink-0" />
            )}
            <span>{t.text}</span>
          </div>
        ))}
      </div>

      {/* ===== MAIN MODAL CONTAINER ===== */}
      <div
        className="absolute inset-0 flex items-center justify-center p-0 sm:p-4 md:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-white w-full h-full sm:w-[96vw] sm:h-[94vh] max-w-[1520px] rounded-none sm:rounded-2xl shadow-2xl border border-slate-200 flex flex-col md:flex-row overflow-hidden">
          {/* ===== LEFT PANEL - FILE PREVIEW ===== */}
          <div className="flex-1 min-h-0 min-w-0 order-2 md:order-1 h-[55vh] md:h-full">
            <ViewFilePreview
              file={previewFile}
              projectId={projectId}
              folderId={folderId}
              API_BASE={API_BASE}
              pushToast={pushToast}
              user={user}
              onSignInsidePdf={handlePdfSignRequest}
              signing={signing}
            />
          </div>

          {/* ===== RIGHT PANEL - SIDEBAR ===== */}
          <div className="w-full md:w-80 lg:w-96 shrink-0 min-w-0 bg-white border-t md:border-t-0 md:border-l border-slate-200 flex flex-col h-auto md:h-full order-1 md:order-2">
            {/* Sidebar Header */}
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0 bg-white">
              {user.role === "admin" || user.role === "techsales" ? (
                <button
                  type="button"
                  onClick={() => setShowSignatureAccess(true)}
                  className="btn-secondary flex-1 inline-flex items-center justify-center gap-2 text-[13px] py-2"
                >
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  Signature Access
                </button>
              ) : (
                <span className="text-[14px] font-semibold text-slate-900">
                  Document Activity
                </span>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Close document viewer"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* SIGNING DISABLED NOTICE */}
            {showSignDisabledTooltip && (
              <div className="mx-4 mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-[12px]">
                  <p className="font-semibold text-amber-900">
                    Signing Disabled
                  </p>
                  <p className="text-amber-700 mt-0.5 leading-relaxed">
                    This document is view-only. Contact your administrator if
                    signing is required.
                  </p>
                </div>
              </div>
            )}

            {/* PENDING REVIEW ACTIONS (ADMIN / TECHSALES) */}
            {(user?.role === "admin" || user?.role === "techsales") &&
              previewFile?.review_status === "pending" && (
                <div className="mx-4 mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div className="text-[12px]">
                      <p className="font-semibold text-amber-900">
                        Pending Review
                      </p>
                      <p className="text-amber-700 mt-0.5 leading-relaxed">
                        Uploaded by department for admin approval.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReviewMode("approve")}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[12.5px] font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewMode("reject")}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-[12.5px] font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              )}

            {/* LATEST SIGNATURE STATUS */}
            {latestSignedInfo && (
              <div className="mx-4 mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-[12px] min-w-0">
                  <p className="font-semibold text-emerald-900">
                    Signed Document
                  </p>
                  <p className="text-emerald-800 mt-0.5 truncate">
                    By <span className="font-medium">{latestSignedInfo.signedBy}</span>
                  </p>
                  <p className="text-emerald-700/80 text-[11px] mt-0.5">
                    {new Date(latestSignedInfo.signedAt).toLocaleString()}
                    {signedUsers.length > 0 && ` · ${signedUsers.length} signature(s)`}
                  </p>
                </div>
              </div>
            )}

            {/* MOBILE COMMENTS NOTICE */}
            {!isDesktop && (
              <div className="md:hidden p-3 text-[12px] font-medium text-slate-500 text-center border-b border-slate-100">
                Comments available on desktop
              </div>
            )}

            {/* COMMENTS PANEL (DESKTOP ONLY) */}
            {isDesktop && (
              <ViewCommentsPanel
                file={previewFile}
                user={user}
                pushToast={pushToast}
              />
            )}
          </div>
        </div>
      </div>

      {/* ===== SIGNATURE ACCESS MODAL ===== */}
      {showSignatureAccess && (
        <SignatureAccessModal
          key={`${previewFile.id}-${previewFile.allow_customer_sign}-${previewFile.allow_department_sign}`}
          documentData={previewFile}
          onClose={() => setShowSignatureAccess(false)}
          onUpdated={(updatedAccess) => {
            setPreviewFile((prev) => ({
              ...prev,
              ...updatedAccess,
            }));
            setShowSignatureAccess(false);
          }}
        />
      )}

      {/* ===== REVIEW ACTION MODAL (APPROVE / REJECT) ===== */}
      <ReviewActionModal
        open={!!reviewMode}
        mode={reviewMode}
        document={previewFile}
        onClose={() => setReviewMode(null)}
        onSuccess={() => {
          const nextStatus = reviewMode === "approve" ? "approved" : "rejected";
          setPreviewFile((prev) => ({
            ...prev,
            review_status: nextStatus,
          }));
          setReviewMode(null);
          pushToast(
            nextStatus === "approved"
              ? "Document approved and published"
              : "Document rejected",
            nextStatus === "approved" ? "success" : "info",
          );
        }}
      />
    </div>,
    document.getElementById("modal-root") || document.body,
  );
};

export default ViewFileModal;
