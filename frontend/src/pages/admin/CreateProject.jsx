// src/pages/admin/CreateProject.jsx
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAdminApi } from "../../api/adminApi";
import { toast } from "react-toastify";
import { useAuth } from "../../hooks/useAuth";
import { ArrowLeft, FolderPlus } from "lucide-react";

export default function CreateProject() {
  const { customerId } = useParams();
  const navigate = useNavigate();
  const { createProject } = useAdminApi();
  const { user } = useAuth();

  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Project name is required");
      return;
    }

    try {
      setSubmitting(true);
      await createProject({ name, customerId });
      toast.success("Project created successfully!");
      if (user.role === "admin" || user.role === "techsales") {
        navigate(`/admin/customers/${customerId}`);
      } else {
        navigate("/projects");
      }
    } catch (err) {
      console.error("Create Project Error:", err);
      toast.error(err.response?.data?.message || "Failed to create project");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-[14px] font-medium text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="enterprise-card p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-11 w-11 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
            <FolderPlus className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[24px] font-semibold text-slate-900 tracking-tight">
              Create Project
            </h1>
            <p className="text-[14px] text-slate-500">
              Set up a new project workspace with default folders.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="space-y-5">
          <div>
            <label className="enterprise-label">
              Project Name <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              className="enterprise-input"
              placeholder="Enter project name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
            >
              {submitting ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
