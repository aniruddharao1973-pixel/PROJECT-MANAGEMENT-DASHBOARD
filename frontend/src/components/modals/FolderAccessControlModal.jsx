// modals/FolderAccessControlModal.jsx
import React, { useEffect, useMemo, useState } from "react";
import BaseModal from "./BaseModal";
import {
  Save,
  Folder,
  FolderOpen,
  AlertTriangle,
  Loader2,
  Lock,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { toast } from "react-toastify";
import { useAxios } from "../../api/axios";

const PERMISSIONS = [
  { key: "customer_can_see_folder", label: "Available" },
  { key: "customer_can_upload", label: "Upload" },
  { key: "customer_can_view", label: "View" },
  { key: "customer_can_delete", label: "Delete" },
  { key: "customer_can_download", label: "Download" },
];

const ToggleSwitch = ({ checked, disabled, onChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    disabled={disabled}
    onClick={onChange}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${
      checked ? "bg-indigo-600" : "bg-slate-200"
    } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
  >
    <span
      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-150 ${
        checked ? "translate-x-6" : "translate-x-1"
      }`}
    />
  </button>
);

const FolderAccessControlModal = ({ open, onClose, projectId }) => {
  const { isAdminLike } = useAuth();
  const axios = useAxios();

  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  const isValidProjectId =
    typeof projectId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      projectId,
    );

  const loadFolders = async () => {
    if (!isValidProjectId) return;
    try {
      setLoading(true);
      setIsHydrated(false);
      const res = await axios.get(
        `/folders/project/${projectId}/access-control`,
      );
      const normalized = (res.data || []).map((f) => ({
        ...f,
        customer_can_see_folder: Boolean(f.customer_can_see_folder),
        customer_can_upload: Boolean(f.customer_can_upload),
        customer_can_view: Boolean(f.customer_can_view),
        customer_can_delete: Boolean(f.customer_can_delete),
        customer_can_download: Boolean(f.customer_can_download),
      }));
      setFolders(normalized);
      setIsHydrated(true);
    } catch (err) {
      console.error("Failed to load folder permissions", err);
      toast.error("Failed to load folder permissions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open || !isValidProjectId || !isAdminLike) return;
    loadFolders();
    return () => {
      setFolders([]);
      setIsHydrated(false);
    };
  }, [open, isValidProjectId, isAdminLike]);

  const orderedFolders = useMemo(() => {
    if (!folders.length) return [];
    const byId = {};
    folders.forEach((f) => {
      byId[f.id] = f;
    });
    const validFolders = folders.filter(
      (f) => !f.parent_id || byId[f.parent_id],
    );
    const roots = validFolders.filter((f) => !f.parent_id);
    const childrenMap = {};
    validFolders.forEach((f) => {
      if (f.parent_id) {
        if (!childrenMap[f.parent_id]) childrenMap[f.parent_id] = [];
        childrenMap[f.parent_id].push(f);
      }
    });
    const result = [];
    roots.forEach((root) => {
      result.push(root);
      if (childrenMap[root.id]) result.push(...childrenMap[root.id]);
    });
    return result;
  }, [folders]);

  if (!isAdminLike || !open) return null;

  const togglePermission = (folderId, key) => {
    if (!isHydrated) return;

    setFolders((prev) =>
      prev.map((f) => {
        if (f.id !== folderId) return f;
        const updated = { ...f, [key]: !f[key] };

        if (
          key === "customer_can_see_folder" &&
          !updated.customer_can_see_folder
        ) {
          updated.customer_can_view = false;
          updated.customer_can_upload = false;
          updated.customer_can_download = false;
          updated.customer_can_delete = false;
        }

        if (
          key !== "customer_can_see_folder" &&
          (updated.customer_can_upload ||
            updated.customer_can_download ||
            updated.customer_can_delete)
        ) {
          updated.customer_can_view = true;
        }

        if (key === "customer_can_view" && !updated.customer_can_view) {
          updated.customer_can_upload = false;
          updated.customer_can_download = false;
          updated.customer_can_delete = false;
        }

        return updated;
      }),
    );
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const sharedFolders = folders.filter((f) => f.visibility === "shared");

      for (const f of sharedFolders) {
        await axios.put(`/folders/${f.id}/permissions`, {
          customer_can_see_folder: f.customer_can_see_folder,
          customer_can_view: f.customer_can_view,
          customer_can_download: f.customer_can_download,
          customer_can_upload: f.customer_can_upload,
          customer_can_delete: f.customer_can_delete,
        });
      }

      toast.success("Folder access updated");
      onClose();
    } catch (err) {
      console.error("Save permissions error:", err);
      toast.error("Failed to save folder permissions");
    } finally {
      setSaving(false);
    }
  };

  if (!isValidProjectId) {
    return (
      <BaseModal open={open} onClose={onClose} maxWidth="sm:max-w-md" hideHeader>
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-[19px] font-semibold text-slate-900">
                Select a project first
              </h3>
              <p className="text-[15px] text-slate-600 mt-1.5 leading-relaxed">
                Folder Access Control must be opened from inside a specific
                project. Navigate to a project and open Folder Access Control
                again.
              </p>
            </div>
          </div>
          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button type="button" onClick={onClose} className="btn-primary">
              Got it
            </button>
          </div>
        </div>
      </BaseModal>
    );
  }

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Folder Access Control"
      subtitle={`Manage customer permissions across ${orderedFolders.length} project folders.`}
      maxWidth="sm:max-w-4xl lg:max-w-5xl"
    >
      <div className="space-y-5">
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-7 h-7 text-indigo-600 animate-spin" />
            <p className="text-[15px] text-slate-600 font-medium">
              Loading folder permissions...
            </p>
          </div>
        ) : orderedFolders.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/60">
            <FolderOpen className="w-9 h-9 text-slate-300 mx-auto mb-3" />
            <p className="text-[16px] font-semibold text-slate-800">
              No folders found
            </p>
            <p className="text-[14px] text-slate-500 mt-1">
              There are no folders available for this project yet.
            </p>
          </div>
        ) : (
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="max-h-[52vh] overflow-y-auto overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider min-w-[240px]">
                      Folder Name
                    </th>
                    {PERMISSIONS.map((perm) => (
                      <th
                        key={perm.key}
                        className="px-4 py-3.5 text-center text-[12px] font-semibold text-slate-500 uppercase tracking-wider"
                      >
                        {perm.label}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 bg-white">
                  {orderedFolders.map((folder) => {
                    const isSubfolder = Boolean(folder.parent_id);
                    const isPrivate = folder.visibility !== "shared";

                    return (
                      <tr
                        key={folder.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          isSubfolder ? "bg-slate-50/40" : ""
                        }`}
                      >
                        <td className="px-5 py-3.5">
                          <div
                            className={`flex items-center gap-3 ${
                              isSubfolder ? "pl-7" : ""
                            }`}
                          >
                            <div
                              className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                                isSubfolder
                                  ? "bg-slate-100 text-slate-500"
                                  : "bg-indigo-50 text-indigo-600 border border-indigo-100"
                              }`}
                            >
                              <Folder className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[14.5px] font-medium text-slate-900 truncate">
                                  {folder.name}
                                </span>
                                {folder.is_default && !isSubfolder && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600">
                                    <Lock className="w-3 h-3" />
                                    Default
                                  </span>
                                )}
                                {isPrivate && (
                                  <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                                    Private
                                  </span>
                                )}
                              </div>
                              {isSubfolder && (
                                <p className="text-[12px] text-slate-400">
                                  Subfolder
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        {PERMISSIONS.map((perm) => {
                          const disabled =
                            isPrivate ||
                            (perm.key !== "customer_can_see_folder" &&
                              !folder.customer_can_see_folder);

                          return (
                            <td
                              key={perm.key}
                              className="px-4 py-3.5 text-center"
                            >
                              <ToggleSwitch
                                checked={Boolean(folder[perm.key])}
                                disabled={disabled}
                                onChange={() =>
                                  togglePermission(folder.id, perm.key)
                                }
                                ariaLabel={`${perm.label} permission for ${folder.name}`}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-200">
          <div className="inline-flex items-center gap-2 text-[13.5px] text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Changes apply immediately after saving</span>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || loading || orderedFolders.length === 0}
              className="btn-primary"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </BaseModal>
  );
};

export default FolderAccessControlModal;
