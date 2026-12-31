// src/components/ProjectCard.jsx
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Building2,
  Calendar,
  ChevronRight,
  FolderOpen,
} from "lucide-react";

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || "PR";
};

const ProjectCard = ({ project, view = "grid" }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isTeamsContext = location.pathname.startsWith("/teams");

  const handleClick = () => {
    navigate(
      isTeamsContext
        ? `/teams/projects/${project.id}/folders`
        : `/projects/${project.id}/folders`,
    );
  };

  const formattedDate = project.created_at
    ? new Date(project.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

  const initials = getInitials(project.name);

  if (view === "list") {
    return (
      <div
        onClick={handleClick}
        className="group cursor-pointer bg-white border border-slate-200/90 rounded-xl px-5 py-4 flex items-center justify-between gap-4 hover:border-indigo-300 hover:bg-indigo-50/15 transition-all duration-150"
      >
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100 font-semibold text-[13px] tracking-wide flex items-center justify-center shrink-0">
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <h3 className="text-[15.5px] font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                {project.name}
              </h3>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Active
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-[13px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                {project.customer_name || "Organization"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Created {formattedDate}
              </span>
            </div>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-semibold text-slate-700 bg-slate-50 border border-slate-200 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-colors shrink-0">
          Open Workspace
          <ChevronRight className="w-4 h-4" />
        </span>
      </div>
    );
  }

  // Distinct Workspace Tile Design (left-accented, monogram avatar, inline action)
  return (
    <div
      onClick={handleClick}
      className="group relative cursor-pointer bg-white border border-slate-200/90 rounded-2xl p-5 pl-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:border-indigo-300 hover:shadow-[0_10px_28px_-10px_rgba(79,70,229,0.16)] transition-all duration-200 flex flex-col justify-between gap-5 overflow-hidden"
    >
      {/* Subtle left vertical rail */}
      <span className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full bg-slate-200 group-hover:bg-indigo-600 transition-colors" />

      {/* Top Row: Monogram + Title + Status */}
      <div className="flex items-start gap-3.5">
        <div className="h-12 w-12 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 font-semibold text-[15px] tracking-wide flex items-center justify-center shrink-0 transition-colors shadow-xs">
          {initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Active Project
            </span>
            <span className="text-[12px] text-slate-400 font-medium">
              {formattedDate}
            </span>
          </div>

          <h3 className="text-[18px] font-bold text-slate-900 group-hover:text-indigo-700 transition-colors line-clamp-1 tracking-tight mt-1">
            {project.name}
          </h3>

          <p className="inline-flex items-center gap-1.5 text-[13px] text-slate-500 mt-1">
            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {project.customer_name || "Organization"}
            </span>
          </p>
        </div>
      </div>

      {/* Bottom Action Row */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-slate-500">
          <FolderOpen className="w-3.5 h-3.5 text-slate-400" />
          Folders & Documents
        </span>

        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12.5px] font-semibold bg-slate-100 text-slate-700 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
          Open
          <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </div>
  );
};

export default ProjectCard;
