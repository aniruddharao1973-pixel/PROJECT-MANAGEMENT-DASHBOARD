// src/components/modals/ManageProjectDepartmentsModal.jsx
import React, { useEffect, useState } from "react";
import BaseModal from "./BaseModal";
import {
  Building2,
  Mail,
  Loader2,
  Search,
  CheckCircle2,
  Circle,
  AlertCircle,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { useDepartmentsApi } from "../../api/departmentsApi";
import { useAdminApi } from "../../api/adminApi";

export default function ManageProjectDepartmentsModal({
  open,
  project,
  projectId,
  onClose,
  onUpdated,
}) {
  const { getDepartments } = useDepartmentsApi();
  const { assignDepartmentToProject, unassignDepartmentFromProject } =
    useAdminApi();

  const [departments, setDepartments] = useState([]);
  const [toggleState, setToggleState] = useState([]);
  const [initialAssigned, setInitialAssigned] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!open || !project) return;
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const res = await getDepartments();
        if (cancelled) return;
        const all = res.data || [];
        setDepartments(all);
        const assigned = Array.isArray(project.departments)
          ? project.departments.map((d) => d.id)
          : [];
        setInitialAssigned(assigned);
        setToggleState(assigned);
      } catch {
        toast.error("Failed to load departments");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
      setDepartments([]);
      setToggleState([]);
      setInitialAssigned([]);
      setSearchQuery("");
    };
  }, [open, project]);

  if (!open || !project) return null;

  const handleToggle = (deptId) => {
    setToggleState((prev) =>
      prev.includes(deptId)
        ? prev.filter((id) => id !== deptId)
        : [...prev, deptId],
    );
  };

  const handleSave = async () => {
    try {
      setProcessing(true);
      const toAdd = toggleState.filter((id) => !initialAssigned.includes(id));
      const toRemove = initialAssigned.filter(
        (id) => !toggleState.includes(id),
      );

      for (const id of toAdd) {
        await assignDepartmentToProject(projectId, id);
      }
      for (const id of toRemove) {
        await unassignDepartmentFromProject(projectId, id);
      }

      toast.success("Project departments updated");
      onUpdated?.();
      onClose();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to update departments",
      );
    } finally {
      setProcessing(false);
    }
  };

  const filtered = departments.filter(
    (dept) =>
      (dept.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (dept.email &&
        dept.email.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  const hasChanges =
    toggleState.length !== initialAssigned.length ||
    toggleState.some((id) => !initialAssigned.includes(id)) ||
    initialAssigned.some((id) => !toggleState.includes(id));

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Manage Departments"
      subtitle={`Assign or unassign departments for ${project?.name || "this project"}.`}
      maxWidth="sm:max-w-xl"
    >
      <div className="space-y-5">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by department name or email..."
            className="enterprise-input pl-10 pr-9"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* List */}
        <div className="max-h-[340px] overflow-y-auto space-y-2 pr-1">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2.5 text-slate-500">
              <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />
              <span className="text-[14px]">Loading departments...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/60">
              <AlertCircle className="w-7 h-7 text-slate-400 mx-auto mb-2" />
              <p className="text-[15px] font-medium text-slate-700">
                {searchQuery
                  ? "No matching departments"
                  : "No departments available"}
              </p>
              <p className="text-[13.5px] text-slate-500 mt-1">
                {searchQuery
                  ? "Try adjusting your search query."
                  : "Create a department in the Teams section first."}
              </p>
            </div>
          ) : (
            filtered.map((dept) => {
              const isOn = toggleState.includes(dept.id);
              const hasChanged = initialAssigned.includes(dept.id) !== isOn;

              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => handleToggle(dept.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                    isOn
                      ? "bg-indigo-50/60 border-indigo-300"
                      : "bg-white hover:bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isOn
                          ? "bg-indigo-100 text-indigo-600"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-medium text-slate-900 truncate">
                          {dept.name}
                        </span>
                        {hasChanged && (
                          <span className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                            Modified
                          </span>
                        )}
                      </div>
                      {dept.email && (
                        <div className="flex items-center gap-1.5 text-[13px] text-slate-500 mt-0.5 truncate">
                          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{dept.email}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {isOn ? (
                    <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 pt-5 border-t border-slate-200">
          <span className="text-[13.5px] text-slate-500">
            {toggleState.length} department
            {toggleState.length !== 1 ? "s" : ""} selected
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={processing || loading || !hasChanges}
              onClick={handleSave}
              className="btn-primary"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" />}
              {processing ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>
    </BaseModal>
  );
}
