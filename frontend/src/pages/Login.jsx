// src/pages/Login.jsx
import React, { useState } from "react";
import { useAuthApi } from "../api/authApi";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import ChangePasswordModal from "../components/modals/ChangePasswordModal";
import loginImage from "../assets/pm_login.png";

import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  LayoutDashboard,
  Loader2,
  AlertCircle,
  X,
} from "lucide-react";
import Swal from "sweetalert2";

const Login = () => {
  const navigate = useNavigate();
  const { login: saveLogin } = useAuth();
  const { login: loginApi, requestPasswordReset } = useAuthApi();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const [showChangePassword, setShowChangePassword] = useState(false);
  const [tempUserId, setTempUserId] = useState(null);

  const handleForgotPassword = async () => {
    if (!email) {
      Swal.fire({
        icon: "warning",
        title: "Email Required",
        text: "Please enter your registered email address first.",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    try {
      setForgotLoading(true);
      const res = await requestPasswordReset(email);

      Swal.fire({
        icon: "success",
        title: "Check your email 📧",
        text:
          res?.data?.message ||
          "A password reset link has been sent to your email.",
        confirmButtonColor: "#6366f1",
      });
    } catch {
      Swal.fire({
        icon: "error",
        title: "Request Failed",
        text: "Something went wrong. Please try again.",
        confirmButtonColor: "#6366f1",
      });
    } finally {
      setForgotLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await loginApi({ email, password });

      if (res.data.mustChangePassword) {
        setTempUserId(res.data.userId);
        setShowChangePassword(true);
        return;
      }

      saveLogin(res.data.user, res.data.token);

      // Swal.fire({
      //   icon: "success",
      //   title: "Welcome Back! ✨",
      //   toast: true,
      //   position: "top-end",
      //   timer: 2500,
      //   showConfirmButton: false,
      // });

      // Your Swal.fire() — unchanged
      Swal.fire({
        icon: "success",
        title: "Welcome ✨",
        html: '<p class="text-blue-600 font-semibold">Logged in successfully</p>',
        toast: true,
        position: "top-end",
        timer: 2500,
        timerProgressBar: true,
        showConfirmButton: false,
        background: "linear-gradient(135deg, #eff6ff 0%, #f3e8ff 100%)",
        customClass: {
          popup: "rounded-2xl shadow-2xl border-2 border-blue-200",
          timerProgressBar: "swal-progress-gradient",
        },
      });

      if (
        res.data.user.role === "admin" ||
        res.data.user.role === "techsales"
      ) {
        navigate("/dashboard");
      } else if (res.data.user.role === "department") {
        navigate("/department/dashboard");
      } else {
        navigate("/login");
      }
    } catch (err) {
      const data = err?.response?.data;

      if (data?.resetSuggested) {
        Swal.fire({
          icon: "warning",
          title: "Reset Password?",
          showCancelButton: true,
          confirmButtonText: "Send Reset Link",
        }).then(async (result) => {
          if (result.isConfirmed) {
            await requestPasswordReset(email);
          }
        });
        return;
      }

      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: data?.message || "Invalid email or password",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* LEFT SIDE */}
      <div className="hidden lg:block w-[65%] h-screen relative overflow-hidden">
        <img
          src={loginImage}
          alt="Login Visual"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>

      {/* RIGHT SIDE */}
      <div className="relative flex w-full lg:w-[35%] items-center justify-center px-4 py-8 bg-gradient-to-br from-white via-slate-50 to-indigo-50 border-l border-slate-100">
        {/* SOFT GLOW */}
        <div className="absolute top-20 right-10 w-[200px] h-[200px] bg-indigo-200/30 blur-3xl rounded-full"></div>
        <div className="absolute bottom-10 left-10 w-[150px] h-[150px] bg-blue-200/30 blur-2xl rounded-full"></div>

        {/* MOBILE BG */}
        <div
          className="absolute inset-0 lg:hidden bg-cover bg-center"
          style={{ backgroundImage: `url(${loginImage})` }}
        />
        <div className="absolute inset-0 bg-white/85 backdrop-blur-sm lg:hidden" />

        {/* CONTENT */}
        <div className="relative w-full max-w-md animate-[fadeIn_0.6s_ease]">
          {/* LOGO */}
          <div className="flex flex-col items-center mb-8">
            <div className="flex items-center gap-2.5 mb-1 transition hover:scale-105">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/30">
                <LayoutDashboard className="w-4.5 h-4.5 text-white" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Micro<span className="text-blue-600">Sync</span>
              </h1>
            </div>
            <p className="text-xs text-slate-400 tracking-widest uppercase">
              Project Management
            </p>
          </div>

          {/* CARD */}
          <div
            className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 
    shadow-[0_10px_40px_rgba(0,0,0,0.08)] 
    hover:shadow-[0_20px_60px_rgba(0,0,0,0.12)] 
    transition-all duration-300"
          >
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-slate-900">
                Welcome 👋
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Sign in to continue to MicroSync
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 rounded-lg flex gap-2">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-sm text-red-700">{error}</span>
                <X className="w-4 h-4 ml-auto" />
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* EMAIL */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    placeholder="you@company.com"
                    className="w-full pl-10 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-300 
              shadow-sm focus:shadow-md focus:ring-2 focus:ring-blue-500/20 
              focus:border-blue-400 transition-all duration-200"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={forgotLoading}
                    className="text-xs text-blue-500 hover:text-blue-700 font-medium transition-colors"
                  >
                    {forgotLoading ? "Sending..." : "Forgot password?"}
                  </button>
                </div>

                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-11 py-3 bg-white border border-slate-200 rounded-xl text-sm text-slate-800 placeholder:text-slate-300 
              shadow-sm focus:shadow-md focus:ring-2 focus:ring-blue-500/20 
              focus:border-blue-400 transition-all duration-200"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="group w-full flex items-center justify-center gap-2 
          bg-gradient-to-r from-blue-600 to-indigo-600 
          hover:from-blue-700 hover:to-indigo-700 
          text-white py-3 rounded-xl font-medium text-sm 
          shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 
          transition-all duration-300 active:scale-[0.97] 
          hover:scale-[1.01] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to your account
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                  clipRule="evenodd"
                />
              </svg>
              Secure login
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            © {new Date().getFullYear()} MicroSync
          </p>
        </div>
      </div>

      {showChangePassword && (
        <ChangePasswordModal
          open={showChangePassword}
          userId={tempUserId}
          onChanged={() => setShowChangePassword(false)}
        />
      )}
    </div>
  );
};

export default Login;
