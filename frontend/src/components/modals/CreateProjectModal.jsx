// components/modals/CreateProjectModal.jsx
import React, { useState, useEffect } from "react";
import BaseModal from "./BaseModal";
import { FolderPlus, Building2, Loader2, AlertCircle, Check } from "lucide-react";
import { useAdminApi } from "../../api/adminApi";
import { useDepartmentsApi } from "../../api/departmentsApi";
import { toast } from "react-toastify";

export default function CreateProjectModal({
  open,
  onClose,
  customerId,
  onCreated,
}) {
  const { createProject } = useAdminApi();
  const { getDepartments } = useDepartmentsApi();

  const [name, setName] = useState("");
  const [departmentIds, setDepartmentIds] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [nameError, setNameError] = useState("");

  useEffect(() => {
    if (!open) {
      setName("");
      setDepartmentIds([]);
      setDepartments([]);
      setNameError("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const loadDepartments = async () => {
      setLoadingDepartments(true);
      try {
        const res = await getDepartments();
        setDepartments(res.data || []);
      } catch {
        toast.error("Failed to load departments");
      } finally {
        setLoadingDepartments(false);
      }
    };
    loadDepartments();
  }, [open]);

  const validateName = (value) => {
    if (!value.trim()) {
      setNameError("Project name is required");
      return false;
    }
    if (value.trim().length < 3) {
      setNameError("Project name must be at least 3 characters");
      return false;
    }
    setNameError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateName(name)) return;

    try {
      setLoading(true);
      const res = await createProject({
        name: name.trim(),
        customerId,
        departmentIds,
      });
      toast.success("Project created successfully");
      onCreated?.(res.data);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  const toggleDepartment = (deptId) => {
    setDepartmentIds((prev) =>
      prev.includes(deptId)
        ? prev.filter((id) => id !== deptId)
        : [...prev, deptId],
    );
  };

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="New Project"
      subtitle="Create a new project workspace and optionally assign internal departments."
      maxWidth="sm:max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Project Name */}
        <div>
          <label htmlFor="project-name" className="enterprise-label">
            Project Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="project-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (nameError) validateName(e.target.value);
            }}
            placeholder="Enter project name"
            className={`enterprise-input ${
              nameError ? "border-rose-400 focus:border-rose-500" : ""
            }`}
            autoFocus
          />
          {nameError && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-rose-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{nameError}</span>
            </p>
          )}
        </div>

        {/* Departments */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[14px] font-medium text-slate-700">
              Assign Departments{" "}
              <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            {departmentIds.length > 0 && (
              <span className="text-[13px] font-medium text-indigo-600">
                {departmentIds.length} selected
              </span>
            )}
          </div>

          <div className="border border-slate-200 rounded-xl bg-slate-50/70 p-2 max-h-[200px] overflow-y-auto">
            {loadingDepartments ? (
              <div className="flex items-center justify-center gap-2 py-6 text-[14px] text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                <span>Loading departments...</span>
              </div>
            ) : departments.length > 0 ? (
              <div className="space-y-1">
                {departments.map((dept) => {
                  const selected = departmentIds.includes(dept.id);
                  return (
                    <label
                      key={dept.id}
                      className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                        selected
                          ? "bg-indigo-50 text-indigo-900"
                          : "hover:bg-white text-slate-700"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleDepartment(dept.id)}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="text-[14.5px] font-medium truncate">
                          {dept.name}
                        </span>
                      </div>
                      {selected && (
                        <Check className="w-4 h-4 text-indigo-600 shrink-0" />
                      )}
                    </label>
                  );
                })}
              </div>
            ) : (
              <div className="py-6 text-center">
                <Building2 className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                <p className="text-[14px] text-slate-500">
                  No departments available
                </p>
              </div>
            )}
          </div>
          <p className="mt-1.5 text-[13px] text-slate-500">
            You can select multiple departments now or assign them later.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-5 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <FolderPlus className="w-4 h-4" />
                Create Project
              </>
            )}
          </button>
        </div>
      </form>
    </BaseModal>
  );
}
