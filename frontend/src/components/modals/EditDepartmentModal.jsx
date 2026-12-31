// src/components/modals/EditDepartmentModal.jsx
import React, { useEffect, useState, useRef } from "react";
import BaseModal from "./BaseModal";
import { useAdminApi } from "../../api/adminApi";
import { toast } from "react-toastify";
import {
  Loader2,
  Building2,
  Mail,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

export default function EditDepartmentModal({
  open,
  onClose,
  onSuccess,
  department,
}) {
  const { updateDepartment, validateDuplicate } = useAdminApi();

  const [form, setForm] = useState({ name: "", email: "" });
  const [initialForm, setInitialForm] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isUnique, setIsUnique] = useState({ name: false, email: false });
  const debounceRef = useRef(null);

  const emailWasPresentInitially = Boolean(initialForm?.email?.trim());

  const checkDuplicate = (type, value) => {
    const field = type === "department" ? "name" : "email";
    if (!value?.trim()) {
      setIsUnique((p) => ({ ...p, [field]: false }));
      setErrors((p) => ({ ...p, [field]: null }));
      return;
    }

    if (
      initialForm &&
      value.trim().toLowerCase() ===
        (initialForm[field] || "").trim().toLowerCase()
    ) {
      setErrors((p) => ({ ...p, [field]: null }));
      setIsUnique((p) => ({ ...p, [field]: true }));
      return;
    }

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await validateDuplicate({
          type,
          value,
          excludeId: department.id,
        });
        const exists = res.data.exists;
        setErrors((p) => ({
          ...p,
          [field]: exists
            ? field === "name"
              ? "Department already exists"
              : "Email already exists"
            : null,
        }));
        setIsUnique((p) => ({ ...p, [field]: !exists }));
      } catch (err) {
        console.error("Duplicate check failed", err);
      }
    }, 400);
  };

  useEffect(() => {
    if (!open || !department) return;
    const initial = {
      name: department.name || "",
      email: department.email || "",
    };
    setForm(initial);
    setInitialForm(initial);
    setErrors({});
  }, [open, department]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: null }));
  };

  const hasChanges =
    initialForm &&
    (form.name !== initialForm.name || form.email !== initialForm.email);

  const isEmailClearedInvalid = emailWasPresentInitially && !form.email.trim();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setErrors({ name: "Department name is required" });
      return;
    }
    if (!hasChanges) {
      toast.info("No changes to update");
      return;
    }

    try {
      setLoading(true);
      await updateDepartment(department.id, {
        name: form.name.trim(),
        email: form.email?.trim() || null,
      });
      toast.success("Department updated successfully");
      onSuccess?.();
      onClose();
    } catch (err) {
      const data = err?.response?.data;
      if (data?.field) {
        setErrors({ [data.field]: data.message });
      } else {
        toast.error(data?.message || "Failed to update department");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!open || !department) return null;

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Edit Department"
      subtitle="Update department details and contact email."
      maxWidth="sm:max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="edit-dept-name" className="enterprise-label">
            Department Name <span className="text-rose-600">*</span>
          </label>
          <div className="relative">
            <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-slate-400" />
            <input
              id="edit-dept-name"
              name="name"
              value={form.name}
              onChange={(e) => {
                handleChange(e);
                checkDuplicate("department", e.target.value);
              }}
              placeholder="Department name"
              className={`enterprise-input pl-10 pr-10 ${
                errors.name ? "border-rose-400 focus:border-rose-500" : ""
              }`}
            />
            {isUnique.name && form.name && (
              <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
            )}
          </div>
          {errors.name && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-rose-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="edit-dept-email" className="enterprise-label">
            Department Email{" "}
            <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-slate-400" />
            <input
              id="edit-dept-email"
              name="email"
              type="email"
              value={form.email}
              onChange={(e) => {
                handleChange(e);
                checkDuplicate("email", e.target.value);
              }}
              placeholder="department@company.com"
              className={`enterprise-input pl-10 pr-10 ${
                errors.email || isEmailClearedInvalid
                  ? "border-rose-400 focus:border-rose-500"
                  : ""
              }`}
            />
            {isUnique.email && form.email && (
              <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600" />
            )}
          </div>
          {isEmailClearedInvalid && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-rose-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Department email cannot be empty once set</span>
            </p>
          )}
          {errors.email && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-rose-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-5 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={
              loading ||
              !hasChanges ||
              Boolean(errors.name) ||
              Boolean(errors.email) ||
              isEmailClearedInvalid ||
              (form.email !== initialForm?.email &&
                Boolean(form.email) &&
                !isUnique.email) ||
              !form.name.trim()
            }
            className="btn-primary"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </BaseModal>
  );
}
