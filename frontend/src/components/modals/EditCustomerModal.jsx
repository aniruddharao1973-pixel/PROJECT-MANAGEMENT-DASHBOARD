// src/components/modals/EditCustomerModal.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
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
  Info,
  CheckCircle2,
  AlertCircle,
  X,
  Pencil,
  RefreshCw,
  Save,
} from "lucide-react";

const FormInput = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  icon: Icon,
  placeholder,
  disabled = false,
  required = true,
  hasChanged = false,
}) => {
  const hasError = Boolean(error);
  const isValid = Boolean(!error && value?.trim() && !disabled);

  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-rose-500">*</span>}
        {hasChanged && (
          <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">
            <Pencil className="w-3 h-3" />
            Modified
          </span>
        )}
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
          disabled={disabled}
          placeholder={placeholder}
          className={`w-full pl-14 pr-10 py-3 bg-white border rounded-xl text-sm outline-none transition-all ${
            hasError
              ? "border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-100"
              : isValid
                ? "border-emerald-300 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
                : disabled
                  ? "bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed"
                  : "border-slate-200 hover:border-slate-300 focus:border-amber-500 focus:ring-4 focus:ring-amber-100"
          }`}
        />

        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {hasError && <AlertCircle className="w-5 h-5 text-rose-500" />}
          {isValid && !disabled && (
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          )}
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
    <div className="p-2 bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg border border-amber-100">
      <Icon className="w-5 h-5 text-amber-600" />
    </div>
    <div>
      <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
      {description && (
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      )}
    </div>
  </div>
);

const LoadingSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="h-28 bg-slate-100 rounded-2xl" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="h-12 bg-slate-100 rounded-xl" />
      <div className="h-12 bg-slate-100 rounded-xl" />
      <div className="h-12 bg-slate-100 rounded-xl" />
      <div className="h-12 bg-slate-100 rounded-xl" />
    </div>
  </div>
);

export default function EditCustomerModal({
  open,
  companyId,
  onClose,
  onSuccess,
}) {
  const { getCustomer, updateCustomer, validateDuplicate } = useAdminApi();

  const [form, setForm] = useState({
    name: "",
    externalId: "",
    location: "",
    contactPerson: "",
    registerDate: "",
  });

  const [initialForm, setInitialForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const locationDebounceRef = useRef(null);

  useEffect(() => {
    if (!open || !companyId) return;

    let mounted = true;

    setLoading(true);

    (async () => {
      try {
        const res = await getCustomer(companyId);

        if (!mounted) return;

        const c = res.data?.company || {};

        const mapped = {
          name: c.name || "",
          externalId: c.external_id || "",
          location: c.location || "",
          contactPerson: c.contact_person || "",
          registerDate: c.register_date?.slice(0, 10) || "",
        };

        setForm(mapped);
        setInitialForm(mapped);
        setErrors({});
      } catch (err) {
        if (mounted) {
          toast.error(err?.response?.data?.message || "Failed to load company");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [open, companyId]);

  useEffect(() => {
    if (!open) {
      setForm({
        name: "",
        externalId: "",
        location: "",
        contactPerson: "",
        registerDate: "",
      });
      setInitialForm(null);
      setErrors({});
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (locationDebounceRef.current)
        clearTimeout(locationDebounceRef.current);
    };
  }, []);

  const normalize = (obj) =>
    Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [
        k,
        typeof v === "string" ? v.trim() : v,
      ]),
    );

  const isDirty = useMemo(() => {
    if (!initialForm) return false;
    return (
      JSON.stringify(normalize(form)) !== JSON.stringify(normalize(initialForm))
    );
  }, [form, initialForm]);

  const isMeaningfullyChanged = (current, initial) => {
    const c = (current || "").trim();
    const i = (initial || "").trim();
    if (!c) return false;
    return c !== i;
  };

  const changedFields = useMemo(() => {
    if (!initialForm) return {};
    return {
      name: isMeaningfullyChanged(form.name, initialForm.name),
      externalId: isMeaningfullyChanged(
        form.externalId,
        initialForm.externalId,
      ),
      location: isMeaningfullyChanged(form.location, initialForm.location),
      contactPerson: isMeaningfullyChanged(
        form.contactPerson,
        initialForm.contactPerson,
      ),
      registerDate: isMeaningfullyChanged(
        form.registerDate,
        initialForm.registerDate,
      ),
    };
  }, [form, initialForm]);

  const changedCount = Object.values(changedFields).filter(Boolean).length;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: null }));

    if (!initialForm || !value.trim() || value === initialForm[name]) return;

    if (locationDebounceRef.current) clearTimeout(locationDebounceRef.current);

    locationDebounceRef.current = setTimeout(() => {
      if (name === "name") {
        validateDuplicate({
          type: "companyName",
          value,
          companyId,
        })
          .then(({ data }) => {
            if (data.exists) {
              setErrors((prev) => ({
                ...prev,
                name: "Company name already exists",
              }));
            }
          })
          .catch(() => {});
      }

      if (name === "externalId") {
        validateDuplicate({ type: "externalId", value })
          .then(({ data }) => {
            if (data.exists) {
              setErrors((prev) => ({
                ...prev,
                externalId: "Already exists",
              }));
            }
          })
          .catch(() => {});
      }
    }, 300);
  };

  const handleReset = () => {
    if (initialForm) {
      setForm(initialForm);
      setErrors({});
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Company name is required";
    if (!form.externalId.trim())
      newErrors.externalId = "Company ID is required";
    if (!form.location.trim()) newErrors.location = "Location is required";
    if (!form.contactPerson.trim())
      newErrors.contactPerson = "Contact person is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        externalId: form.externalId.trim(),
        location: form.location.trim(),
        contactPerson: form.contactPerson.trim(),
        registerDate: form.registerDate || null,
      };

      await updateCustomer(companyId, payload);

      toast.success("Company updated successfully");
      onSuccess?.();
      onClose();
    } catch (err) {
      const data = err?.response?.data;
      if (data?.field) {
        setErrors({ [data.field]: data.message });
      } else {
        toast.error(data?.message || "Failed to update company");
      }
    } finally {
      setSaving(false);
    }
  };

  const formatDisplayDate = (dateString) => {
    if (!dateString) return "Not set";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <BaseModal
      key={companyId}
      open={open}
      onClose={onClose}
      title="Edit Company"
    >
      {loading ? (
        <div className="space-y-6">
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-100 to-slate-50 rounded-2xl p-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-amber-400 rounded-full animate-ping opacity-20" />
                <div className="relative p-3 bg-white rounded-xl shadow-sm">
                  <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-5 w-48 bg-slate-200 rounded animate-pulse" />
                <div className="h-4 w-32 bg-slate-100 rounded animate-pulse" />
              </div>
            </div>
          </div>
          <LoadingSkeleton />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-blue-600 to-purple-700 rounded-2xl p-6 text-white">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/20" />
              <div className="absolute -left-5 -bottom-5 w-24 h-24 rounded-full bg-white/20" />
            </div>

            <div className="relative z-10">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl">
                    <Pencil className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">
                      Edit Company Profile
                    </h2>
                    <p className="text-sm text-blue-100">
                      {loading ? "Loading company..." : form.name}
                    </p>
                  </div>
                </div>

                {isDirty && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-white/20 backdrop-blur-sm rounded-full">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    <span className="text-sm font-medium">
                      {changedCount} change{changedCount !== 1 ? "s" : ""}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-lg">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">
                    Since {formatDisplayDate(form.registerDate)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-5">
              <SectionHeader
                icon={Building2}
                title="Company Information"
                description="Core business identification details"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormInput
                  label="Company Name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  error={errors.name}
                  icon={Building2}
                  placeholder="Enter company name"
                  hasChanged={changedFields.name}
                />

                <FormInput
                  label="Company ID"
                  name="externalId"
                  value={form.externalId}
                  onChange={handleChange}
                  error={errors.externalId}
                  icon={Hash}
                  placeholder="Enter unique company ID"
                  hasChanged={changedFields.externalId}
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
                  error={errors.contactPerson}
                  icon={User}
                  placeholder="Full name of contact person"
                  hasChanged={changedFields.contactPerson}
                />

                <FormInput
                  label="Location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  error={errors.location}
                  icon={MapPin}
                  placeholder="City, Country"
                  hasChanged={changedFields.location}
                />

                <FormInput
                  label="Registration Date"
                  name="registerDate"
                  type="date"
                  value={form.registerDate}
                  onChange={handleChange}
                  error={null}
                  icon={Calendar}
                  disabled={false}
                  required={false}
                  hasChanged={changedFields.registerDate}
                />
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <p className="text-sm font-medium text-blue-900">
                Editing Mode Active
              </p>
              <p className="text-sm text-blue-700 mt-0.5">
                Modified fields are highlighted. Only changes will be saved.
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleReset}
                disabled={!isDirty || saving}
                className={`w-full sm:w-auto px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2 ${
                  isDirty && !saving
                    ? "text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200"
                    : "text-slate-400 bg-slate-50 border border-slate-100 cursor-not-allowed"
                }`}
              >
                <RefreshCw
                  className={`w-4 h-4 ${saving ? "animate-spin" : ""}`}
                />
                Reset Changes
              </button>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  className="flex-1 sm:flex-none px-6 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 hover:border-slate-400 transition-all flex items-center justify-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    saving || !isDirty || Object.values(errors).some(Boolean)
                  }
                  className={`flex-1 sm:flex-none px-6 py-2.5 text-sm font-medium text-white rounded-xl transition-all flex items-center justify-center gap-2 ${
                    saving || !isDirty
                      ? "bg-slate-300 cursor-not-allowed"
                      : "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-lg shadow-amber-500/25"
                  }`}
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </BaseModal>
  );
}
