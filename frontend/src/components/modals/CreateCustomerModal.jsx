// src/components/modals/CreateCustomerModal.jsx
import React, { useEffect, useRef, useState } from "react";
import BaseModal from "./BaseModal";
import { useAdminApi } from "../../api/adminApi";
import { toast } from "react-toastify";
import {
  Loader2,
  Building2,
  Hash,
  MapPin,
  User,
  Calendar,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";

const getTodayDate = () => new Date().toISOString().split("T")[0];

const FormInput = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  onBlur,
  error,
  touched,
  icon: Icon,
  placeholder,
  disabled = false,
  required = true,
}) => {
  const hasError = Boolean(touched && error);
  const isValid = Boolean(touched && !error && value?.trim() && !disabled);

  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-rose-500">*</span>}
      </label>

      <div className="relative">
        <div
          className={`absolute left-0 top-0 h-full w-11 flex items-center justify-center rounded-l-xl border-r transition-colors ${
            hasError
              ? "bg-rose-50 border-rose-200 text-rose-500"
              : isValid
                ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                : disabled
                  ? "bg-slate-100 border-slate-200 text-slate-400"
                  : "bg-slate-50 border-slate-200 text-slate-400"
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>

        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          placeholder={placeholder}
          className={`w-full pl-14 pr-10 py-3 bg-white border rounded-xl text-sm outline-none transition-all ${
            hasError
              ? "border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
              : isValid
                ? "border-emerald-300 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
                : disabled
                  ? "bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed"
                  : "border-slate-200 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          }`}
        />

        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {hasError && <AlertCircle className="w-5 h-5 text-rose-500" />}
          {isValid && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
        </div>
      </div>

      <div
        className={`overflow-hidden transition-all duration-200 ${
          hasError ? "max-h-10 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <p className="flex items-center gap-1.5 text-xs font-medium text-rose-600 mt-1">
          <AlertCircle className="w-3.5 h-3.5" />
          {error}
        </p>
      </div>
    </div>
  );
};

const SectionHeader = ({ icon: Icon, title, description }) => (
  <div className="flex items-start gap-3 pb-4 border-b border-slate-100">
    <div className="p-2 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
      <Icon className="w-5 h-5 text-blue-600" />
    </div>
    <div>
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      {description && (
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      )}
    </div>
  </div>
);

export default function CreateCustomerModal({ open, onClose, onSuccess }) {
  const { createCustomer, validateDuplicate } = useAdminApi();

  const [form, setForm] = useState({
    name: "",
    externalId: "",
    location: "",
    contactPerson: "",
    registerDate: getTodayDate(),
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const debounceRef = useRef(null);

  const resetForm = () => {
    setForm({
      name: "",
      externalId: "",
      location: "",
      contactPerson: "",
      registerDate: getTodayDate(),
    });
    setErrors({});
    setTouched({});
  };

  useEffect(() => {
    if (!open) resetForm();
  }, [open]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const validateField = (name, value) => {
    switch (name) {
      case "name":
        return value.trim() ? null : "Company name is required";
      case "externalId":
        return value.trim() ? null : "Company ID is required";
      case "contactPerson":
        return value.trim() ? null : "Contact person is required";
      case "location":
        return value.trim() ? null : "Location is required";
      default:
        return null;
    }
  };

  const checkDuplicateLive = async (type, value) => {
    if (!value?.trim()) return;

    try {
      const { data } = await validateDuplicate({ type, value });
      const fieldMap = {
        companyName: "name",
        externalId: "externalId",
      };

      const field = fieldMap[type];
      if (!field) return;

      setErrors((prev) => ({
        ...prev,
        [field]: data.exists ? "Already exists" : null,
      }));
    } catch {
      // silent
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));
    setTouched((prev) => ({ ...prev, [name]: true }));

    setErrors((prev) => {
      if (prev[name] === "Already exists") return prev;
      return {
        ...prev,
        [name]: validateField(name, value),
      };
    });

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      if (name === "name") checkDuplicateLive("companyName", value);
      if (name === "externalId") checkDuplicateLive("externalId", value);
    }, 300);
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;

    setTouched((prev) => ({
      ...prev,
      [name]: true,
    }));

    if (!value?.trim()) return;

    if (name === "name") checkDuplicateLive("companyName", value);
    if (name === "externalId") checkDuplicateLive("externalId", value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Company name is required";
    if (!form.externalId.trim()) newErrors.externalId = "Company ID is required";
    if (!form.location.trim()) newErrors.location = "Location is required";
    if (!form.contactPerson.trim())
      newErrors.contactPerson = "Contact person is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setTouched({
        name: true,
        externalId: true,
        location: true,
        contactPerson: true,
      });
      return;
    }

    try {
      setLoading(true);

      await createCustomer({
        name: form.name.trim(),
        externalId: form.externalId.trim(),
        location: form.location.trim(),
        contactPerson: form.contactPerson.trim(),
        registerDate: form.registerDate || null,
      });

      toast.success("Company created successfully");
      onSuccess?.();
      resetForm();
      onClose();
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to create company";

      if (msg.toLowerCase().includes("company")) {
        setErrors({ name: msg });
      } else if (msg.toLowerCase().includes("id")) {
        setErrors({ externalId: msg });
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const isFormValid =
    form.name.trim() &&
    form.externalId.trim() &&
    form.location.trim() &&
    form.contactPerson.trim() &&
    Object.values(errors).every((err) => !err);

  return (
    <BaseModal open={open} onClose={onClose} title="Create Company">
      <div className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-5">
            <SectionHeader
              icon={Building2}
              title="Company Information"
              description="Basic details about the organization"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormInput
                label="Company Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.name}
                touched={touched.name}
                icon={Building2}
                placeholder="Enter company name"
              />

              <FormInput
                label="Company ID"
                name="externalId"
                value={form.externalId}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.externalId}
                touched={touched.externalId}
                icon={Hash}
                placeholder="Enter unique company ID"
              />
            </div>
          </div>

          <div className="space-y-5">
            <SectionHeader
              icon={User}
              title="Contact Information"
              description="Primary contact details for the company"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormInput
                label="Contact Person"
                name="contactPerson"
                value={form.contactPerson}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.contactPerson}
                touched={touched.contactPerson}
                icon={User}
                placeholder="Full name of contact person"
              />

              <FormInput
                label="Location"
                name="location"
                value={form.location}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errors.location}
                touched={touched.location}
                icon={MapPin}
                placeholder="City, Country"
              />

              <FormInput
                label="Registration Date"
                name="registerDate"
                type="date"
                value={form.registerDate}
                onChange={() => {}}
                onBlur={() => {}}
                error={null}
                touched={false}
                icon={Calendar}
                disabled={true}
                required={false}
              />
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm font-medium text-blue-900">Note</p>
            <p className="text-sm text-blue-700 mt-0.5">
              Department login credentials are handled separately.
            </p>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || !isFormValid}
              className={`w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-white rounded-xl transition-all flex items-center justify-center gap-2 ${
                loading || !isFormValid
                  ? "bg-slate-300 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/20"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Create Company
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </BaseModal>
  );
}