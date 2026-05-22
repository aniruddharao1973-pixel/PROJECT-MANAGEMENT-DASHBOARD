import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  Loader2,
  UserPlus,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Crown,
  Briefcase,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { useAdminApi } from "../../api/adminApi";

export default function ManageAdminAccessModal({ open, onClose }) {
  const { createAdminAccessUser } = useAdminApi();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "admin",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: null,
    }));
  };

  const validate = () => {
    const next = {};

    if (!form.name.trim()) next.name = "Name is required";
    if (!form.email.trim()) next.email = "Email is required";

    if (!form.password.trim()) {
      next.password = "Password is required";
    } else if (form.password.length < 6) {
      next.password = "Password must be at least 6 characters";
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setLoading(true);

      await createAdminAccessUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });

      toast.success(`${form.role} created successfully`);

      setForm({
        name: "",
        email: "",
        password: "",
        role: "admin",
      });

      setShowPassword(false);

      onClose();
    } catch (err) {
      console.error(err);

      if (err.response?.status === 409) {
        setErrors({
          email: err.response?.data?.message || "Email already exists",
        });
      } else {
        toast.error("Failed to create user");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <form
        autoComplete="off"
        className="relative w-full max-w-[540px] overflow-hidden rounded-[28px] border border-white/40 bg-slate-50 shadow-[0_20px_60px_rgba(15,23,42,0.28)]"
      >
        {/* CLOSE */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 z-50 flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-slate-100 hover:text-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        {/* HEADER */}
        <div className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-r from-indigo-50 via-white to-violet-50 px-6 py-6">
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-indigo-100 blur-3xl opacity-70" />

          <div className="relative flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-300">
              <ShieldCheck className="h-7 w-7" />
            </div>

            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Create Access User
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                Create Admin or TechSales access account
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-full border border-indigo-200 bg-white/80 px-3 py-1 text-xs font-semibold text-indigo-700">
                  Secure access control
                </span>

                <span className="inline-flex items-center rounded-full border border-violet-200 bg-white/80 px-3 py-1 text-xs font-semibold text-violet-700">
                  Role-based accounts
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* BODY */}
        <div className="space-y-5 p-6">
          {/* NAME */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Full Name
            </label>

            <div className="flex h-14 items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100">
              <User className="h-5 w-5 text-slate-400" />

              <input
                type="text"
                name="name"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={form.name}
                onChange={handleChange}
                placeholder="Enter full name"
                className="h-full w-full bg-transparent px-3 text-sm text-slate-800 outline-none"
              />
            </div>

            {errors.name && (
              <p className="mt-2 text-sm text-rose-500">{errors.name}</p>
            )}
          </div>

          {/* EMAIL */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email
            </label>

            <div className="flex h-14 items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100">
              <Mail className="h-5 w-5 text-slate-400" />

              <input
                type="email"
                name="email"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={form.email}
                onChange={handleChange}
                placeholder="admin@company.com"
                className="h-full w-full bg-transparent px-3 text-sm text-slate-800 outline-none"
              />
            </div>

            {errors.email && (
              <p className="mt-2 text-sm text-rose-500">{errors.email}</p>
            )}
          </div>

          {/* PASSWORD */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>

            <div className="flex h-14 items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100">
              <Lock className="h-5 w-5 text-slate-400" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter password"
                className="h-full w-full bg-transparent px-3 text-sm text-slate-800 outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>

            {errors.password && (
              <p className="mt-2 text-sm text-rose-500">{errors.password}</p>
            )}
          </div>

          {/* ROLE */}
          <div>
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Role
            </label>

            <div className="grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    role: "admin",
                  }))
                }
                className={`rounded-2xl border p-4 text-left transition-all ${
                  form.role === "admin"
                    ? "border-indigo-500 bg-indigo-50 ring-4 ring-indigo-100"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                      form.role === "admin"
                        ? "bg-indigo-100 text-indigo-600"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Crown className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900">Admin</p>

                    <p className="text-xs text-slate-500">Full access</p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    role: "techsales",
                  }))
                }
                className={`rounded-2xl border p-4 text-left transition-all ${
                  form.role === "techsales"
                    ? "border-violet-500 bg-violet-50 ring-4 ring-violet-100"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                      form.role === "techsales"
                        ? "bg-violet-100 text-violet-600"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Briefcase className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="font-semibold text-slate-900">TechSales</p>

                    <p className="text-xs text-slate-500">Sales access</p>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* BUTTON */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Creating User...
              </>
            ) : (
              <>
                <UserPlus className="h-5 w-5" />
                Create Access User
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
