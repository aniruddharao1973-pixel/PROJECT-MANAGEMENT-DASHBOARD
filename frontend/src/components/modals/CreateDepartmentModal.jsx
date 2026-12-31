// frontend/src/components/modals/CreateDepartmentModal.jsx
import React, { useEffect, useState } from "react";
import BaseModal from "./BaseModal";
import { useAdminApi } from "../../api/adminApi";
import { toast } from "react-toastify";
import { Loader2, Building2, Mail, AlertCircle, Info } from "lucide-react";

export default function CreateDepartmentModal({ open, onClose, onSuccess }) {
  const { createDepartment } = useAdminApi();

  const [form, setForm] = useState({ name: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm({ name: "", email: "" });
      setErrors({});
    }
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) {
      next.name = "Department name is required";
    }
    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      next.email = "Enter a valid email address";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      await createDepartment({
        name: form.name.trim(),
        email: form.email.trim() || undefined,
      });
      toast.success("Department created successfully");
      onSuccess?.();
      onClose();
    } catch (err) {
      const data = err?.response?.data;
      if (data?.field) {
        setErrors({ [data.field]: data.message });
      } else {
        toast.error(data?.message || "Failed to create department");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Create Department"
      subtitle="Add a new internal department and register its email address."
      maxWidth="sm:max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="dept-name" className="enterprise-label">
            Department Name <span className="text-rose-600">*</span>
          </label>
          <div className="relative">
            <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-slate-400 pointer-events-none" />
            <input
              id="dept-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Engineering, QA, Operations"
              className={`enterprise-input pl-10 ${
                errors.name ? "border-rose-400 focus:border-rose-500" : ""
              }`}
            />
          </div>
          {errors.name && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-rose-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="dept-email" className="enterprise-label">
            Department Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-slate-400 pointer-events-none" />
            <input
              id="dept-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="department@company.com"
              className={`enterprise-input pl-10 ${
                errors.email ? "border-rose-400 focus:border-rose-500" : ""
              }`}
            />
          </div>
          {errors.email && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-rose-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
          <p className="text-[13.5px] text-slate-600 leading-relaxed">
            When a department email is added, the user can enter it on the Sign
            in page to set their own password directly—no email invitation is
            needed.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Creating..." : "Create Department"}
          </button>
        </div>
      </form>
    </BaseModal>
  );
}
