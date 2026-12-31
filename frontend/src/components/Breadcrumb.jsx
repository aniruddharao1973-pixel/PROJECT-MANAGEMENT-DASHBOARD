// src/components/Breadcrumb.jsx
import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

export default function Breadcrumb({ items = [] }) {
  if (!items.length) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="inline-flex flex-wrap items-center gap-1 text-[13.5px]"
    >
      {items.map((item, index) => {
        const isFirst = index === 0;
        const isLast = index === items.length - 1;

        return (
          <div key={index} className="flex items-center gap-1">
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-slate-500 font-medium hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                {isFirst && (
                  <Home className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                )}
                <span>{item.label}</span>
              </Link>
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold ${
                  isLast
                    ? "bg-indigo-50/80 text-indigo-700 border border-indigo-100"
                    : "text-slate-600 font-medium"
                }`}
              >
                {isFirst && (
                  <Home
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isLast ? "text-indigo-500" : "text-slate-400"
                    }`}
                  />
                )}
                <span>{item.label}</span>
              </span>
            )}

            {!isLast && (
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            )}
          </div>
        );
      })}
    </nav>
  );
}
