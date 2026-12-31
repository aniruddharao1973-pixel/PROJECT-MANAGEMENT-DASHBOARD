// src/components/DocumentStatusBanner.jsx
import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";

const DocumentStatusBanner = ({ status }) => {
  if (!status) return null;
  const isApproved = status === "approved";

  return (
    <div
      className={`w-full mb-5 px-4 py-3.5 rounded-xl border flex items-center gap-3 text-[14.5px] font-medium animate-slideDown ${
        isApproved
          ? "bg-emerald-50 border-emerald-200 text-emerald-900"
          : "bg-rose-50 border-rose-200 text-rose-900"
      }`}
    >
      {isApproved ? (
        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
      ) : (
        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
      )}
      <span>
        {isApproved ? "Document approved successfully" : "Document rejected"}
      </span>
    </div>
  );
};

export default DocumentStatusBanner;
