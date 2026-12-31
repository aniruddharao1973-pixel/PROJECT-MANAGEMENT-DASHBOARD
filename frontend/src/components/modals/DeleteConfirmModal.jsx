// src/components/modals/DeleteConfirmModal.jsx
import React, { useState } from "react";
import BaseModal from "./BaseModal";
import { useDocumentsApi } from "../../api/documentsApi";
import { toast } from "react-toastify";
import { Trash2, Loader2 } from "lucide-react";

const DeleteConfirmModal = ({ document, onClose, onDelete }) => {
  const { deleteDocument } = useDocumentsApi();
  const [deleting, setDeleting] = useState(false);

  if (!document) return null;

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deleteDocument(document.id);
      toast.success("Document moved to Recycle Bin");
      onDelete?.();
      onClose();
    } catch (err) {
      console.error("Delete Error:", err);
      toast.error("Failed to delete document");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <BaseModal
      open={Boolean(document)}
      onClose={onClose}
      maxWidth="sm:max-w-md"
      hideHeader
    >
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <div className="h-11 w-11 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-[19px] font-semibold text-slate-900 tracking-tight">
              Delete document?
            </h3>
            <p className="text-[15px] text-slate-600 mt-1.5 leading-relaxed">
              <span className="font-medium text-slate-900">
                {document.title}
              </span>{" "}
              will be moved to the Recycle Bin and can be restored within 30
              days.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="btn-secondary h-10 px-4"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="btn-danger h-10 px-5"
          >
            {deleting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            {deleting ? "Deleting..." : "Move to Recycle Bin"}
          </button>
        </div>
      </div>
    </BaseModal>
  );
};

export default DeleteConfirmModal;
