// components/modals/CreateFolderModal.jsx
import React, { useEffect, useState } from "react";
import BaseModal from "./BaseModal";
import {
  Folder,
  FolderPlus,
  Shield,
  Users,
  Loader2,
  CheckCircle2,
} from "lucide-react";

const CreateFolderModal = ({
  open,
  onClose,
  onCreate,
  isSubfolder = false,
}) => {
  const [name, setName] = useState("");
  const [visibility, setVisibility] = useState("customer");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName("");
      setVisibility("customer");
    }
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    try {
      await onCreate({
        name: name.trim(),
        visibility: visibility === "customer" ? "shared" : "private",
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const options = [
    {
      key: "customer",
      title: "Shared Access",
      description: "Visible to administrators and customers",
      icon: Users,
    },
    {
      key: "internal",
      title: "Private Access",
      description: "Restricted to internal admins & tech sales",
      icon: Shield,
    },
  ];

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={isSubfolder ? "New Sub-folder" : "New Folder"}
      subtitle="Create a folder to organize documents and configure its initial visibility."
      maxWidth="sm:max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Folder Name */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="folder-name"
              className="text-[14px] font-medium text-slate-700"
            >
              Folder Name <span className="text-rose-600">*</span>
            </label>
            <span className="text-[12.5px] text-slate-400">
              {name.length}/60
            </span>
          </div>
          <div className="relative">
            <Folder className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-slate-400 pointer-events-none" />
            <input
              id="folder-name"
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Technical Drawings, Invoices"
              className="enterprise-input pl-10"
              autoFocus
              required
            />
          </div>
        </div>

        {/* Side-by-side Visibility Cards */}
        <div>
          <label className="enterprise-label">Initial Visibility</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {options.map((opt) => {
              const Icon = opt.icon;
              const selected = visibility === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setVisibility(opt.key)}
                  className={`text-left p-4 rounded-xl border transition-all duration-150 flex flex-col gap-3 ${
                    selected
                      ? "border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/15"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div
                      className={`h-9 w-9 rounded-lg flex items-center justify-center ${
                        selected
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    {selected && (
                      <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                    )}
                  </div>

                  <div>
                    <p className="text-[15px] font-semibold text-slate-900">
                      {opt.title}
                    </p>
                    <p className="text-[13px] text-slate-500 mt-0.5 leading-snug">
                      {opt.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-5 border-t border-slate-200">
          <p className="text-[13px] text-slate-500">
            Access can be updated anytime in Folder Access Control.
          </p>
          <div className="flex items-center justify-end gap-3 shrink-0">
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
              disabled={saving || !name.trim()}
              className="btn-primary"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <FolderPlus className="w-4 h-4" />
                  Create Folder
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </BaseModal>
  );
};

export default CreateFolderModal;
