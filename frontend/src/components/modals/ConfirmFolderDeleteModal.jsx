// components/modals/ConfirmFolderDeleteModal.jsx
import React from "react";
import BaseModal from "./BaseModal";
import { Trash2, Loader2 } from "lucide-react";

const ConfirmDeleteModal = ({
  open,
  title = "Move to Recycle Bin",
  message,
  confirmText = "Move to Recycle Bin",
  loading = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <BaseModal open={open} onClose={onCancel} maxWidth="sm:max-w-md" hideHeader>
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <div className="h-11 w-11 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-[19px] font-semibold text-slate-900 tracking-tight">
              {title}
            </h3>
            <p className="text-[15px] text-slate-600 mt-1.5 leading-relaxed">
              {message}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="btn-secondary h-10 px-4"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="btn-danger h-10 px-5"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            {confirmText}
          </button>
        </div>
      </div>
    </BaseModal>
  );
};

export default ConfirmDeleteModal;
