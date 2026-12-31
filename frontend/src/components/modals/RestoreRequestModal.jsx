// src/components/modals/RestoreRequestModal.jsx
import React, { useState } from "react";
import BaseModal from "./BaseModal";
import { RotateCcw, FileText, Folder, Loader2 } from "lucide-react";
import { useDocumentsApi } from "../../api/documentsApi";
import { toast } from "react-toastify";

const RestoreRequestModal = ({ isOpen, onClose, item }) => {
  const { requestRestore } = useDocumentsApi();
  const [loading, setLoading] = useState(false);

  if (!isOpen || !item) return null;

  const handleConfirm = async () => {
    try {
      setLoading(true);
      await requestRestore({ id: item.id, type: item.type });
      onClose(true);
    } catch (err) {
      console.error("Restore request failed:", err);
      toast.error("Failed to send restore request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      open={isOpen}
      onClose={() => onClose(false)}
      title={`Request ${item.type === "folder" ? "Folder" : "Document"} Restore`}
      subtitle="Submit a restoration request to an administrator."
      maxWidth="sm:max-w-md"
    >
      <div className="space-y-5">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
          {item.type === "folder" ? (
            <Folder className="w-5 h-5 text-indigo-600 shrink-0" />
          ) : (
            <FileText className="w-5 h-5 text-indigo-600 shrink-0" />
          )}
          <div className="min-w-0">
            <p className="text-[15px] font-semibold text-slate-900 truncate">
              {item.type === "folder" ? item.name : item.title}
            </p>
            {item.project_name && (
              <p className="text-[13px] text-slate-500 mt-0.5">
                Project: {item.project_name}
              </p>
            )}
          </div>
        </div>

        <p className="text-[14.5px] text-slate-600 leading-relaxed">
          Your request will be reviewed by an administrator. The item will
          remain in the recycle bin until approved.
        </p>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() => onClose(false)}
            disabled={loading}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RotateCcw className="w-4 h-4" />
            )}
            {loading ? "Sending..." : "Send Restore Request"}
          </button>
        </div>
      </div>
    </BaseModal>
  );
};

export default RestoreRequestModal;
