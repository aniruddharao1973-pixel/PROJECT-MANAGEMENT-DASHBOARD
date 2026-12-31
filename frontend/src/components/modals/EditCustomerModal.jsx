// src/components/modals/EditCustomerModal.jsx
import React, { useEffect, useState } from "react";
import BaseModal from "./BaseModal";
import { useAdminApi } from "../../api/adminApi";
import { toast } from "react-toastify";
import { useAuth } from "../../hooks/useAuth";
import {
  Loader2,
  Building2,
  Hash,
  MapPin,
  User,
  Calendar,
  Mail,
  Save,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

const Field = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  icon: Icon,
  placeholder,
  disabled = false,
  required = false,
  modified = false,
}) => (
  <div>
    <div className="flex items-center justify-between mb-1.5">
      <label
        htmlFor={`edit-cust-${name}`}
        className="text-[14px] font-medium text-slate-700"
      >
        {label} {required && <span className="text-rose-600">*</span>}
      </label>
      {modified && (
        <span className="text-[11.5px] font-medium px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
          Modified
        </span>
      )}
    </div>
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-slate-400 pointer-events-none" />
      )}
      <input
        id={`edit-cust-${name}`}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder}
        className={`enterprise-input ${Icon ? "pl-10" : ""} ${
          error
            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
            : ""
        }`}
      />
    </div>
    {error && (
      <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-rose-600">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{error}</span>
      </p>
    )}
  </div>
);

export default function EditCustomerModal({
  open,
  companyId,
  onClose,
  onSuccess,
}) {
  const { getCustomer, updateCustomer } = useAdminApi();
  const { user, setUser } = useAuth();

  const [form, setForm] = useState({
    name: "",
    externalId: "",
    email: "",
    location: "",
    contactPerson: "",
    registerDate: "",
  });
  const [initialForm, setInitialForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !companyId) return;
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        const res = await getCustomer(companyId);
        if (cancelled) return;

        const c = res.data?.company || res.data || {};
        const admin = res.data?.admin || {};
        const formattedDate = c.register_date
          ? new Date(c.register_date).toISOString().split("T")[0]
          : "";

        const populated = {
          name: c.name || "",
          externalId: c.external_id || "",
          email: admin.email || c.email || "",
          location: c.location || "",
          contactPerson: c.contact_person || "",
          registerDate: formattedDate,
        };

        setForm(populated);
        setInitialForm(populated);
        setErrors({});
      } catch (err) {
        console.error("Failed to load customer:", err);
        toast.error("Failed to load customer details");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [open, companyId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const hasChanges =
    initialForm &&
    Object.keys(form).some((k) => (form[k] || "") !== (initialForm[k] || ""));

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Company name is required";
    if (!form.externalId.trim()) next.externalId = "Customer ID is required";
    if (!form.email.trim()) {
      next.email = "Admin email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Enter a valid email address";
    }
    if (!form.contactPerson.trim()) {
      next.contactPerson = "Contact person is required";
    }
    if (!form.location.trim()) next.location = "Location is required";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    if (!hasChanges) {
      toast.info("No changes to save");
      return;
    }

    try {
      setSaving(true);
      await updateCustomer(companyId, {
        name: form.name.trim(),
        externalId: form.externalId.trim(),
        email: form.email.trim(),
        location: form.location.trim(),
        contactPerson: form.contactPerson.trim(),
        registerDate: form.registerDate || null,
      });

      if (user?.company_id === companyId && form.email.trim() !== user.email) {
        const updatedUser = { ...user, email: form.email.trim() };
        setUser?.(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }

      toast.success("Customer updated successfully");
      onSuccess?.();
      onClose();
    } catch (err) {
      const data = err?.response?.data;
      if (data?.field) {
        setErrors({ [data.field]: data.message });
      } else {
        toast.error(data?.message || "Failed to update customer");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (initialForm) {
      setForm(initialForm);
      setErrors({});
    }
  };

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Edit Customer"
      subtitle={
        initialForm?.name
          ? `Update organization profile and admin contact for ${initialForm.name}.`
          : "Update customer organization details."
      }
      maxWidth="sm:max-w-3xl lg:max-w-5xl"
    >
      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-7 h-7 text-indigo-600 animate-spin" />
          <p className="text-[15px] text-slate-600 font-medium">
            Loading customer details...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* LEFT COLUMN: Company & Contact Information */}
            <div className="lg:col-span-7 space-y-5">
              <div className="pb-2 border-b border-slate-100">
                <h3 className="text-[15px] font-semibold text-slate-900">
                  Company &amp; Contact Information
                </h3>
                <p className="text-[13px] text-slate-500">
                  Core business details and primary contact information.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Company Name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  error={errors.name}
                  icon={Building2}
                  placeholder="Enter company name"
                  required
                  modified={initialForm && form.name !== initialForm.name}
                />
                <Field
                  label="Customer ID"
                  name="externalId"
                  value={form.externalId}
                  onChange={handleChange}
                  error={errors.externalId}
                  icon={Hash}
                  placeholder="Enter unique customer ID"
                  required
                  modified={
                    initialForm && form.externalId !== initialForm.externalId
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Contact Person"
                  name="contactPerson"
                  value={form.contactPerson}
                  onChange={handleChange}
                  error={errors.contactPerson}
                  icon={User}
                  placeholder="Full name"
                  required
                  modified={
                    initialForm &&
                    form.contactPerson !== initialForm.contactPerson
                  }
                />
                <Field
                  label="Location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  error={errors.location}
                  icon={MapPin}
                  placeholder="City, Country"
                  required
                  modified={
                    initialForm && form.location !== initialForm.location
                  }
                />
              </div>

              <div className="sm:w-1/2 sm:pr-2">
                <Field
                  label="Registration Date"
                  name="registerDate"
                  type="date"
                  value={form.registerDate}
                  onChange={handleChange}
                  error={errors.registerDate}
                  icon={Calendar}
                  disabled
                />
              </div>
            </div>

            {/* RIGHT COLUMN: Admin Account */}
            <div className="lg:col-span-5 lg:border-l lg:border-slate-200 lg:pl-8 space-y-5">
              <div className="pb-2 border-b border-slate-100">
                <h3 className="text-[15px] font-semibold text-slate-900">
                  Admin Account
                </h3>
                <p className="text-[13px] text-slate-500">
                  Manage the primary customer administrator's email.
                </p>
              </div>

              <Field
                label="Admin Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                error={errors.email}
                icon={Mail}
                placeholder="admin@company.com"
                required
                modified={initialForm && form.email !== initialForm.email}
              />

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-[13.5px] text-slate-600 leading-relaxed">
                Changes take effect immediately across the customer workspace
                and associated projects.
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between gap-3 pt-5 border-t border-slate-200">
            <div>
              {hasChanges && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 text-[14px] font-medium text-slate-500 hover:text-slate-800 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset changes
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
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
                disabled={saving || !hasChanges}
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
        </form>
      )}
    </BaseModal>
  );
}
