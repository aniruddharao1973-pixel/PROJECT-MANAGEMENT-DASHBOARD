// src/components/modals/CreateCustomerModal.jsx
import React, { useEffect, useState } from "react";
import BaseModal from "./BaseModal";
import { useAdminApi } from "../../api/adminApi";
import { toast } from "react-toastify";
import {
  Loader2,
  Building2,
  Mail,
  Hash,
  MapPin,
  User,
  Calendar,
  AlertCircle,
  Info,
} from "lucide-react";

const getTodayDate = () => new Date().toISOString().split("T")[0];

const generateCustomerId = (companyName, suffix) => {
  const letters = (companyName || "")
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, 4);
  if (!letters) return "";
  return `${letters}-${suffix}`;
};

const Field = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  icon: Icon,
  placeholder,
  required = false,
}) => (
  <div>
    <label htmlFor={`cust-${name}`} className="enterprise-label">
      {label} {required && <span className="text-rose-600">*</span>}
    </label>
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-slate-400 pointer-events-none" />
      )}
      <input
        id={`cust-${name}`}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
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

export default function CreateCustomerModal({ open, onClose, onSuccess }) {
  const { createCustomer } = useAdminApi();

  const initialForm = {
    name: "",
    email: "",
    externalId: "",
    location: "",
    contactPerson: "",
    registerDate: getTodayDate(),
  };

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [idSuffix, setIdSuffix] = useState(() =>
    String(Math.floor(1000 + Math.random() * 9000)),
  );
  const [manualIdEdited, setManualIdEdited] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ ...initialForm, registerDate: getTodayDate() });
      setErrors({});
      setIdSuffix(String(Math.floor(1000 + Math.random() * 9000)));
      setManualIdEdited(false);
    }
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "externalId") {
      setManualIdEdited(value.trim().length > 0);
      setForm((prev) => ({ ...prev, externalId: value }));
    } else if (name === "name") {
      setForm((prev) => ({
        ...prev,
        name: value,
        externalId: manualIdEdited
          ? prev.externalId
          : generateCustomerId(value, idSuffix),
      }));
      if (errors.externalId) {
        setErrors((prev) => ({ ...prev, externalId: "" }));
      }
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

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
    if (!form.location.trim()) {
      next.location = "Location is required";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      const res = await createCustomer({
        name: form.name.trim(),
        email: form.email.trim(),
        externalId: form.externalId.trim(),
        location: form.location.trim(),
        contactPerson: form.contactPerson.trim(),
        registerDate: form.registerDate,
      });

      if (res.data?.status === "exists") {
        setErrors({
          email: res.data.message || "Customer Admin Email already in use",
        });
        return;
      }

      toast.success(
        "Customer created. The user can now set their password on the Sign in page.",
      );
      onSuccess?.();
      onClose();
    } catch (err) {
      const data = err?.response?.data;
      if (data?.field) {
        setErrors({ [data.field]: data.message });
      } else {
        toast.error(data?.message || "Failed to create customer");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title="Create Customer"
      subtitle="Add a new customer organization and register their admin email."
      maxWidth="sm:max-w-3xl lg:max-w-5xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* LEFT COLUMN: Company & Contact Information */}
          <div className="lg:col-span-7 space-y-5">
            <div className="pb-2 border-b border-slate-100">
              <h3 className="text-[15px] font-semibold text-slate-900">
                Company &amp; Contact Information
              </h3>
              <p className="text-[13px] text-slate-500">
                Organization profile and primary contact details.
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
                Register the customer administrator's email address.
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
            />

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
              <Info className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div className="text-[13.5px] text-slate-600 leading-relaxed">
                <p className="font-medium text-slate-800 mb-0.5">
                  First-time password setup
                </p>
                No email will be sent. When this user enters their email on the
                Sign in page, they will be prompted to create their own password
                immediately.
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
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
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Creating..." : "Create Customer"}
          </button>
        </div>
      </form>
    </BaseModal>
  );
}
