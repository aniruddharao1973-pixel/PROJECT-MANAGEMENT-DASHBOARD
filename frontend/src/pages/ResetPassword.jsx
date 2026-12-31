// src/pages/ResetPassword.jsx
import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuthApi } from "../api/authApi";
import Swal from "sweetalert2";
import { Eye, EyeOff, Lock, ArrowLeft, Check, Loader2, KeyRound } from "lucide-react";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { validateResetToken, confirmPasswordReset } = useAuthApi();

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const validatedRef = useRef(false);

  useEffect(() => {
    if (!token || validatedRef.current) return;
    validatedRef.current = true;

    const validate = async () => {
      try {
        const res = await validateResetToken(token);
        if (!res.data.valid) throw new Error("Invalid");
      } catch {
        Swal.fire({
          icon: "error",
          title: "Invalid or Expired Link",
          text: "This password reset link is no longer valid.",
          confirmButtonColor: "#4f46e5",
        }).then(() => navigate("/login", { replace: true }));
      } finally {
        setChecking(false);
      }
    };

    validate();
  }, [token, navigate, validateResetToken]);

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await confirmPasswordReset({ token, newPassword: password });

      Swal.fire({
        icon: "success",
        title: "Password Updated",
        text: "You can now sign in with your new password.",
        confirmButtonColor: "#4f46e5",
      }).then(() => {
        navigate("/login", { replace: true });
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Reset Failed",
        text:
          err?.response?.data?.message ||
          "This reset link is invalid or already used.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <p className="text-[15px] text-slate-600 font-medium">
            Validating reset link...
          </p>
        </div>
      </div>
    );
  }

  const checks = [
    { label: "8+ characters", ok: password.length >= 8 },
    { label: "Uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "Number", ok: /[0-9]/.test(password) },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-[440px]">
        <form
          onSubmit={handleReset}
          className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-10"
        >
          <div className="h-12 w-12 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center mb-6">
            <KeyRound className="w-6 h-6" />
          </div>

          <h1 className="text-[26px] font-semibold text-slate-900 tracking-tight">
            Reset your password
          </h1>
          <p className="text-[15px] text-slate-500 mt-1 mb-7">
            Choose a strong new password for your account.
          </p>

          <div className="mb-5">
            <label className="enterprise-label">New Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Minimum 8 characters"
                className="enterprise-input pl-10 pr-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mb-7">
            {checks.map((c) => (
              <span
                key={c.label}
                className={`inline-flex items-center gap-1.5 text-[13px] font-medium ${
                  c.ok ? "text-emerald-600" : "text-slate-400"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                {c.label}
              </span>
            ))}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full h-12"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Resetting Password...
              </>
            ) : (
              "Reset Password"
            )}
          </button>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-slate-600 hover:text-indigo-600 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sign in
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
