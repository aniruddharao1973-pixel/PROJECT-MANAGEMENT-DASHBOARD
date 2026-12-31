// src/components/modals/RenameModal.jsx
import React, { useState, useEffect } from "react";
import BaseModal from "./BaseModal";
import { useDocumentsApi } from "../../api/documentsApi";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";

const RenameModal = ({ document, onClose, onRename }) => {
  const [newTitle, setNewTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const { renameDocument } = useDocumentsApi();

  useEffect(() => {
    if (document) setNewTitle(document.title || "");
  }, [document]);

  if (!document) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    try {
      setSaving(true);
      await renameDocument(document.id, trimmed);
      toast.success("Document renamed successfully");
      if (typeof onRename === "function") await onRename();
      if (typeof onClose === "function") onClose();
    } catch (err) {
      console.error("Rename Error:", err);
      toast.error("Failed to rename document");
    } finally {
      setSaving(false);
    }
  };

  return (
    <BaseModal
      open={Boolean(document)}
      onClose={onClose}
      title="Rename Document"
      subtitle="Update the display title for this document."
      maxWidth="sm:max-w-md"
    >
      <form onSubmit={handleSave} className="space-y-6">
        <div>
          <label htmlFor="rename-doc-title" className="enterprise-label">
            New Title <span className="text-rose-600">*</span>
          </label>
          <input
            id="rename-doc-title"
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="enterprise-input"
            placeholder="Enter new document title"
            autoFocus
            required
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !newTitle.trim()}
            className="btn-primary"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};

export default RenameModal;
