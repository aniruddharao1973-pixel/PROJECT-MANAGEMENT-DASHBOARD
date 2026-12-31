// src/pages/Login.jsx
import React, { useState } from "react";
import BrandLogo from "../components/BrandLogo";
import { useAuthApi } from "../api/authApi";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ChangePasswordModal from "../components/modals/ChangePasswordModal";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
  X,
  ShieldCheck,
  FolderKanban,
  FileCheck2,
  Users,
} from "lucide-react";

const Login = () => {
  const navigate = useNavigate();
  const { login: saveLogin } = useAuth();
  const { checkEmail, setupPassword, login: loginApi } = useAuthApi();

  // "email" | "password" | "setup"
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [tempUserId, setTempUserId] = useState(null);

  const redirectAfterAuth = (user) => {
    navigate(
      user.role === "admin" || user.role === "techsales"
        ? "/dashboard"
        : user.role === "department"
          ? "/department/dashboard"
          : "/customer/dashboard",
    );
  };

  /* Step 1: Check Email */
  const handleEmailContinue = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);
      const res = await checkEmail(email.trim());

      if (!res.data?.exists) {
        setError("No account found with this email address.");
        return;
      }

      setPassword("");
      setConfirmPassword("");
      setShowPass(false);
      setShowConfirmPass(false);

      if (res.data.needsPasswordSetup) {
        setStep("setup");
      } else {
        setStep("password");
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        "Unable to verify email. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  /* Step 2A: Existing User Sign In */
  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await loginApi({ email: email.trim(), password });

      if (res.data.mustChangePassword) {
        setTempUserId(res.data.userId);
        setShowChangePassword(true);
        return;
      }

      saveLogin(res.data.user, res.data.token);
      toast.success(`Welcome back, ${res.data.user.name || "User"}!`);
      redirectAfterAuth(res.data.user);
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  /* Step 2B: New User Direct Password Setup */
  const handleSetupPassword = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const res = await setupPassword({ email: email.trim(), password });
      saveLogin(res.data.user, res.data.token);
      toast.success("Password set successfully. Welcome to KestrelHub!");
      redirectAfterAuth(res.data.user);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        "Failed to set password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const resetToEmailStep = () => {
    setStep("email");
    setPassword("");
    setConfirmPassword("");
    setError("");
  };

  const highlights = [
    {
      icon: FolderKanban,
      title: "Structured Project Workspaces",
      desc: "Organize customer deliverables, department folders, and versioned files in one place.",
    },
    {
      icon: FileCheck2,
      title: "Approvals & E-Signatures",
      desc: "Streamlined review workflows, digital PDF signing, and complete version tracking.",
    },
    {
      icon: Users,
      title: "Granular Access Control",
      desc: "Role-based folder permissions and real-time activity visibility across every team.",
    },
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col lg:flex-row">
      {/* Left Brand & Showcase Panel */}
      <div
        className="hidden lg:flex lg:w-[52%] bg-[#F8FAFC] border-r border-slate-200 p-12 xl:p-16 flex-col justify-between relative overflow-hidden"
        style={{
          backgroundImage:
            "radial-gradient(#CBD5E1 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        {/* Top Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <BrandLogo size={40} className="shadow-sm" />
          <div>
            <span className="text-[19px] font-semibold text-slate-900 tracking-tight block leading-tight">
              KestrelHub
            </span>
            <span className="text-[12px] text-slate-500 font-medium">
              Project Hub
            </span>
          </div>
        </div>

        {/* Center Value Proposition */}
        <div className="relative z-10 max-w-xl space-y-8 my-auto py-8">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[12px] font-semibold bg-white text-indigo-700 border border-indigo-200/80 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
              Enterprise Project Management
            </span>

            <h1 className="text-[36px] xl:text-[40px] font-semibold text-slate-900 tracking-tight leading-[1.14]">
              Deliver projects faster with total document clarity.
            </h1>
            <p className="text-[16px] text-slate-600 leading-relaxed">
              One unified workspace for client organizations, internal
              departments, approvals, and real-time document control.
            </p>
          </div>

          <div className="space-y-3">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 p-4 rounded-xl bg-white border border-slate-200/90 shadow-xs"
                >
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-[14.5px] font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-[13px] text-slate-500 mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-[13px] text-slate-500">
          <span>© {new Date().getFullYear()} KestrelHub Project Hub</span>
          <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            SOC-ready access controls
          </span>
        </div>
      </div>

      {/* Right Sign-In Panel */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-10 bg-white">
        <div className="w-full max-w-[430px]">
          {/* Mobile Brand */}
          <div className="flex lg:hidden items-center justify-center gap-3 mb-8">
            <BrandLogo size={40} className="shadow-sm" />
            <div>
              <span className="text-[20px] font-semibold text-slate-900 block leading-tight">
                KestrelHub
              </span>
              <span className="text-[12px] text-slate-500 font-medium">
                Project Hub
              </span>
            </div>
          </div>

          {/* Sign-In Card */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-lg shadow-slate-900/[0.04] overflow-hidden">
            {/* Subtle Top Accent Bar */}
            <div className="h-1 w-full bg-indigo-600" />

            <div className="p-8 sm:p-9">
              {/* Step Pill & Heading */}
              <div className="mb-7">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-[11.5px] font-semibold mb-3">
                  {step === "email"
                    ? "Step 1 of 2 · Identify Account"
                    : step === "setup"
                      ? "Step 2 of 2 · Account Activation"
                      : "Step 2 of 2 · Verify Password"}
                </div>

                <h2 className="text-[26px] font-semibold text-slate-900 tracking-tight">
                  {step === "email"
                    ? "Welcome to KestrelHub"
                    : step === "setup"
                      ? "Set your password"
                      : "Enter your password"}
                </h2>
                <p className="text-[14.5px] text-slate-500 mt-1.5 leading-relaxed">
                  {step === "email"
                    ? "Sign in with your work email to access your workspace."
                    : step === "setup"
                      ? "Create a secure password to activate your new account."
                      : "Enter your password to continue to your workspace."}
                </p>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <p className="text-[13.5px] text-rose-700 flex-1 leading-snug">
                    {error}
                  </p>
                  <button
                    type="button"
                    onClick={() => setError("")}
                    className="text-rose-400 hover:text-rose-600 transition-colors"
                    aria-label="Dismiss error"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* STEP 1: EMAIL */}
              {step === "email" && (
                <form onSubmit={handleEmailContinue} className="space-y-5">
                  <div>
                    <label htmlFor="email" className="enterprise-label">
                      Work Email
                    </label>
                    <div className="relative mt-1.5">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="email"
                        type="email"
                        required
                        autoFocus
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError("");
                        }}
                        placeholder="name@company.com"
                        className="enterprise-input pl-10 h-11"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full h-11 text-[15px] font-semibold inline-flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Checking account...
                      </>
                    ) : (
                      <>
                        Continue
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* STEP 2A: EXISTING USER PASSWORD */}
              {step === "password" && (
                <form onSubmit={handlePasswordLogin} className="space-y-5">
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-[14px] font-medium text-slate-700 truncate">
                        {email}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={resetToEmailStep}
                      className="text-[13px] font-semibold text-indigo-600 hover:text-indigo-700 shrink-0 ml-2"
                    >
                      Change
                    </button>
                  </div>

                  <div>
                    <label htmlFor="password" className="enterprise-label">
                      Password
                    </label>
                    <div className="relative mt-1.5">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="password"
                        type={showPass ? "text" : "password"}
                        required
                        autoFocus
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError("");
                        }}
                        placeholder="Enter your password"
                        className="enterprise-input pl-10 pr-11 h-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                        aria-label={showPass ? "Hide password" : "Show password"}
                      >
                        {showPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full h-11 text-[15px] font-semibold inline-flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign in
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={resetToEmailStep}
                    className="w-full inline-flex items-center justify-center gap-1.5 text-[13.5px] font-medium text-slate-500 hover:text-slate-800 transition-colors pt-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to email
                  </button>
                </form>
              )}

              {/* STEP 2B: NEW USER PASSWORD SETUP */}
              {step === "setup" && (
                <form onSubmit={handleSetupPassword} className="space-y-5">
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-indigo-50/70 border border-indigo-200/80">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                      <span className="text-[14px] font-medium text-indigo-900 truncate">
                        {email}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={resetToEmailStep}
                      className="text-[13px] font-semibold text-indigo-600 hover:text-indigo-700 shrink-0 ml-2"
                    >
                      Change
                    </button>
                  </div>

                  <div>
                    <label htmlFor="new-password" className="enterprise-label">
                      Create Password
                    </label>
                    <div className="relative mt-1.5">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="new-password"
                        type={showPass ? "text" : "password"}
                        required
                        autoFocus
                        minLength={8}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError("");
                        }}
                        placeholder="Minimum 8 characters"
                        className="enterprise-input pl-10 pr-11 h-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        {showPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-password"
                      className="enterprise-label"
                    >
                      Confirm Password
                    </label>
                    <div className="relative mt-1.5">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="confirm-password"
                        type={showConfirmPass ? "text" : "password"}
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          setError("");
                        }}
                        placeholder="Re-enter your password"
                        className="enterprise-input pl-10 pr-11 h-11"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPass(!showConfirmPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        {showConfirmPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full h-11 text-[15px] font-semibold inline-flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Activating account...
                      </>
                    ) : (
                      <>
                        Set Password & Sign In
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={resetToEmailStep}
                    className="w-full inline-flex items-center justify-center gap-1.5 text-[13.5px] font-medium text-slate-500 hover:text-slate-800 transition-colors pt-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to email
                  </button>
                </form>
              )}

              {/* Footer Security Note */}
              <div className="mt-7 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-[12.5px] text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Protected with encrypted session security</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legacy Change Password Modal */}
      {showChangePassword && (
        <ChangePasswordModal
          userId={tempUserId}
          onSuccess={() => {
            setShowChangePassword(false);
            toast.success("Password updated. Please sign in.");
            resetToEmailStep();
          }}
        />
      )}
    </div>
  );
};

export default Login;
