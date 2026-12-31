// src/components/modals/BaseModal.jsx
import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export default function BaseModal({
  open,
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = "sm:max-w-xl lg:max-w-2xl",
  hideHeader = false,
}) {
  const visible = open ?? isOpen;

  useEffect(() => {
    if (!visible) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  const modalRoot = document.getElementById("modal-root") || document.body;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-4 sm:p-6 animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidth} bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transition-all duration-200 flex flex-col max-h-[90vh]`}
      >
        {!hideHeader && (
          <div className="px-6 sm:px-7 py-5 border-b border-slate-200 bg-white flex items-start justify-between gap-4 shrink-0">
            <div className="min-w-0">
              <h2 className="text-xl font-semibold text-slate-900 tracking-tight leading-snug">
                {title || ""}
              </h2>
              {subtitle && (
                <p className="text-sm text-slate-500 mt-1 truncate">
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 -mr-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 sm:px-7 py-6">
          {children}
        </div>

        {footer && (
          <div className="px-6 sm:px-7 py-4 border-t border-slate-200 bg-slate-50 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>,
    modalRoot,
  );
}
