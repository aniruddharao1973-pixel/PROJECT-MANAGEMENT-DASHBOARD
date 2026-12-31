// src/components/BrandLogo.jsx
import React from "react";

/**
 * MicroSync Project Hub Brand Mark
 * Geometric Gantt / Kanban project timeline bars with a milestone indicator
 */
const BrandLogo = ({ size = 36, className = "" }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" fill="#4F46E5" />
      {/* Subtle inner highlight */}
      <rect
        x="0.75"
        y="0.75"
        width="34.5"
        height="34.5"
        rx="9.25"
        stroke="white"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />
      {/* Top timeline bar (completed) */}
      <rect x="8" y="9.5" width="13" height="3.8" rx="1.9" fill="white" />
      <circle cx="25.5" cy="11.4" r="2.2" fill="#34D399" />

      {/* Middle timeline bar (in progress) */}
      <rect
        x="12"
        y="16.1"
        width="16"
        height="3.8"
        rx="1.9"
        fill="white"
        fillOpacity="0.92"
      />

      {/* Bottom timeline bar (planned) */}
      <rect
        x="8"
        y="22.7"
        width="10.5"
        height="3.8"
        rx="1.9"
        fill="white"
        fillOpacity="0.75"
      />
      <rect
        x="21"
        y="22.7"
        width="7"
        height="3.8"
        rx="1.9"
        fill="#A5B4FC"
      />
    </svg>
  );
};

export default BrandLogo;
