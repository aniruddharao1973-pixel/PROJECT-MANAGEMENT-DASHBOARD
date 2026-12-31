// src/pages/ForbiddenPage.jsx
import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-10 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 mb-5">
          <ShieldAlert className="w-7 h-7" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 mb-2">
          Error 403 · Forbidden
        </p>

        <h1 className="text-[26px] font-semibold text-slate-900 tracking-tight mb-2">
          Access Denied
        </h1>

        <p className="text-[15px] text-slate-600 mb-8 leading-relaxed">
          You do not have permission to view this resource. Contact your
          administrator if you believe this is a mistake.
        </p>

        <Link to="/" className="btn-primary w-full">
          <ArrowLeft className="w-4 h-4" />
          Return to Workspace
        </Link>
      </div>
    </div>
  );
}
