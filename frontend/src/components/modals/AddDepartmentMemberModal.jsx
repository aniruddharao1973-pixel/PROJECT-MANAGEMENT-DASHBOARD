// src/components/modals/AddDepartmentMemberModal.jsx
import React, { useEffect, useRef, useState } from "react";
import BaseModal from "./BaseModal";
import { useAdminApi } from "../../api/adminApi";
import { toast } from "react-toastify";
import {
  Mail,
  Building2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  UserPlus,
  Info,
} from "lucide-react";

export default function AddDepartmentMemberModal({
  open,
  onClose,
  department = null,
  departments = [],
  defaultDepartmentId = "",
  onSuccess,
}) {
  const { addDepartmentMember, validateDuplicate } = useAdminApi();

  const resolvedDefaultId = department?.id || defaultDepartmentId || "";

  const [email, setEmail] = useState("");
  const [departmentId, setDepartmentId] = useState(resolvedDefaultId);
  const [loading, setLoading] = useState(false);
  const [emailStatus, setEmailStatus] = useState("idle"); // idle | checking | exists | valid
  const debounceRef = useRef(null);

  useEffect(() => {
    if (open) {
      setEmail("");
      setDepartmentId(department?.id || defaultDepartmentId || "");
      setEmailStatus("idle");
      clearTimeout(debounceRef.current);
    }
  }, [open, department?.id, defaultDepartmentId]);

  const handleEmailChange = (value) => {
    setEmail(value);
    if (!value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
      setEmailStatus("idle");
      clearTimeout(debounceRef.current);
      return;
    }

    setEmailStatus("checking");
    clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      try {
        const res = await validateDuplicate({
          type: "email",
          value: value.trim(),
        });
        setEmailStatus(res.data?.exists ? "exists" : "valid");
      } catch {
        setEmailStatus("idle");
      }
    }, 350);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !departmentId || emailStatus === "exists") return;

    try {
      setLoading(true);
      await addDepartmentMember({
        email: email.trim(),
        departmentId,
      });
      toast.success("Department member added successfully");
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add member");
    } finally {
      setLoading(false);
    }
  };

  const isDisabled =
    loading ||
    !email.trim() ||
    !departmentId ||
    emailStatus === "checking" ||
    emailStatus === "exists";

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Add Department Member"
      subtitle={
        department?.name
          ? `Add a new team member to ${department.name}.`
          : "Add a new team member to a department."
      }
      maxWidth="sm:max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email */}
        <div>
          <label htmlFor="member-email" className="enterprise-label">
            Email Address <span className="text-rose-600">*</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-slate-400 pointer-events-none" />
            <input
              id="member-email"
              type="email"
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              placeholder="member@company.com"
              className={`enterprise-input pl-10 pr-10 ${
                emailStatus === "exists"
                  ? "border-rose-400 focus:border-rose-500"
                  : ""
              }`}
              autoFocus
              required
            />
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
              {emailStatus === "checking" && (
                <Loader2 className="w-4 h-4 text-slate-400 animate-spin" />
              )}
              {emailStatus === "valid" && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              )}
              {emailStatus === "exists" && (
                <AlertCircle className="w-4 h-4 text-rose-600" />
              )}
            </div>
          </div>
          {emailStatus === "exists" && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-rose-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>This email is already registered in the system.</span>
            </p>
          )}
        </div>

        {/* Department */}
        {department ? (
          <div>
            <label className="enterprise-label">Department</label>
            <div className="h-11 px-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center gap-2.5 text-[15px] font-medium text-slate-800">
              <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="truncate">{department.name}</span>
            </div>
          </div>
        ) : (
          <div>
            <label htmlFor="member-dept" className="enterprise-label">
              Department <span className="text-rose-600">*</span>
            </label>
            <div className="relative">
              <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-slate-400 pointer-events-none" />
              <select
                id="member-dept"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="enterprise-input pl-10 cursor-pointer"
                required
              >
                <option value="">Choose a department...</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Info note */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
          <p className="text-[13.5px] text-slate-600 leading-relaxed">
            No email will be sent. The new member can enter this email on the
            Sign in page to set their own password directly.
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button type="submit" disabled={isDisabled} className="btn-primary">
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            {loading ? "Adding..." : "Add Member"}
          </button>
        </div>
      </form>
    </BaseModal>
  );
}
