// src/components/PageLoader.jsx
import React from "react";

const ShimmerBlock = ({ className = "" }) => (
  <div
    className={`relative overflow-hidden bg-slate-200/70 rounded-lg ${className}`}
  >
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.6s_infinite] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
  </div>
);

/**
 * Enterprise PageLoader
 * Variants: "grid" | "table" | "profile"
 */
const PageLoader = ({
  variant = "grid",
  label = "Loading workspace...",
  cards = 6,
  rows = 6,
}) => {
  return (
    <div className="w-full space-y-6 animate-fadeIn">
      {/* Top subtle loading indicator bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2.5">
          <ShimmerBlock className="h-8 w-56 rounded-lg" />
          <ShimmerBlock className="h-4 w-80 max-w-full rounded-md" />
        </div>

        <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
          <span className="text-[13px] font-medium text-slate-600">
            {label}
          </span>
        </div>
      </div>

      {/* Toolbar skeleton */}
      {variant !== "profile" && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200/80">
          <ShimmerBlock className="h-10 w-full sm:w-80 rounded-lg" />
          <div className="flex items-center gap-2.5">
            <ShimmerBlock className="h-10 w-24 rounded-lg" />
            <ShimmerBlock className="h-10 w-32 rounded-lg" />
          </div>
        </div>
      )}

      {/* GRID VARIANT */}
      {variant === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: cards }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 flex-1">
                  <ShimmerBlock className="w-11 h-11 rounded-xl shrink-0" />
                  <div className="space-y-2 flex-1">
                    <ShimmerBlock className="h-4 w-3/4 rounded" />
                    <ShimmerBlock className="h-3 w-1/2 rounded" />
                  </div>
                </div>
                <ShimmerBlock className="w-8 h-8 rounded-lg shrink-0" />
              </div>

              <div className="space-y-2 pt-1">
                <ShimmerBlock className="h-3 w-full rounded" />
                <ShimmerBlock className="h-3 w-5/6 rounded" />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <ShimmerBlock className="h-6 w-20 rounded-full" />
                <ShimmerBlock className="h-8 w-24 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TABLE VARIANT */}
      {variant === "table" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 grid grid-cols-12 gap-4">
            <ShimmerBlock className="col-span-4 h-3.5 rounded" />
            <ShimmerBlock className="col-span-3 h-3.5 rounded" />
            <ShimmerBlock className="col-span-3 h-3.5 rounded" />
            <ShimmerBlock className="col-span-2 h-3.5 rounded" />
          </div>
          <div className="divide-y divide-slate-100">
            {Array.from({ length: rows }).map((_, idx) => (
              <div
                key={idx}
                className="px-5 py-4 grid grid-cols-12 gap-4 items-center"
              >
                <div className="col-span-4 flex items-center gap-3">
                  <ShimmerBlock className="w-9 h-9 rounded-lg shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <ShimmerBlock className="h-3.5 w-3/4 rounded" />
                    <ShimmerBlock className="h-3 w-1/2 rounded" />
                  </div>
                </div>
                <ShimmerBlock className="col-span-3 h-3.5 w-4/5 rounded" />
                <ShimmerBlock className="col-span-3 h-6 w-24 rounded-full" />
                <div className="col-span-2 flex justify-end gap-2">
                  <ShimmerBlock className="w-8 h-8 rounded-lg" />
                  <ShimmerBlock className="w-8 h-8 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PROFILE / DETAIL VARIANT */}
      {variant === "profile" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5 shadow-xs">
            <ShimmerBlock className="w-16 h-16 rounded-2xl shrink-0" />
            <div className="space-y-2.5 flex-1 w-full">
              <ShimmerBlock className="h-6 w-60 rounded-md" />
              <ShimmerBlock className="h-4 w-96 max-w-full rounded-md" />
            </div>
            <ShimmerBlock className="h-10 w-32 rounded-lg shrink-0" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-3 shadow-xs"
              >
                <ShimmerBlock className="h-4 w-32 rounded" />
                <ShimmerBlock className="h-10 w-full rounded-lg" />
                <ShimmerBlock className="h-3.5 w-2/3 rounded" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PageLoader;
