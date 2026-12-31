// src/components/modals/ConfirmRestoreModal.jsx
import React from "react";
import BaseModal from "./BaseModal";
import { RotateCcw, FileText, Folder } from "lucide-react";

const ConfirmRestoreModal = ({
  isOpen,
  document,
  folder,
  message,
  onConfirm,
  onCancel,
}) => {
  const item = document || folder;
  if (!isOpen || !item) return null;

  return (
    <BaseModal
      open={isOpen}
      onClose={onCancel}
      maxWidth="sm:max-w-md"
      hideHeader
    >
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <div className="h-11 w-11 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-[19px] font-semibold text-slate-900 tracking-tight">
              Restore {folder ? "Folder" : "Document"}?
            </h3>
            <p className="text-[15px] text-slate-600 mt-1.5 leading-relaxed whitespace-pre-line">
              {message ||
                `Are you sure you want to restore "${item.title || item.name}" to its original location?`}
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
          {folder ? (
            <Folder className="w-5 h-5 text-indigo-600 shrink-0" />
          ) : (
            <FileText className="w-5 h-5 text-indigo-600 shrink-0" />
          )}
          <span className="text-[15px] font-medium text-slate-900 truncate">
            {item.title || item.name}
          </span>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary h-10 px-4"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[15px] font-medium shadow-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Restore
          </button>
        </div>
      </div>
    </BaseModal>
  );
};

export default ConfirmRestoreModal;
