// src/pages/department/DepartmentDashboard.jsx
import React, { useEffect, useState } from "react";
import {
  FolderKanban,
  ArrowUpRight,
  Calendar,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useAxios } from "../../api/axios";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useBreadcrumb } from "../../context/BreadcrumbContext";
import { getGreeting } from "../../utils/getGreeting";

export default function DepartmentDashboard() {
  const api = useAxios();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { clearBreadcrumb } = useBreadcrumb();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    projects: 0,
  });

  useEffect(() => {
    clearBreadcrumb();
  }, [clearBreadcrumb]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const projectsRes = await api.get("/projects");
        setStats({
          projects: Array.isArray(projectsRes.data)
            ? projectsRes.data.length
            : 0,
        });
      } catch (err) {
        console.error("Department dashboard load failed:", err);
        setStats({ projects: 0 });
      } finally {
        setLoading(false);
      }
    };

    if (user) loadStats();
  }, [user]);

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-500 mb-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>{todayLabel}</span>
          </div>
          <h1 className="page-heading">
            {getGreeting()}, {user?.name || "Department"}
          </h1>
          <p className="text-[15px] text-slate-600 mt-1.5">
            Access projects assigned to your department and manage your
            documents.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/projects")}
          className="btn-primary shrink-0"
        >
          <FolderKanban className="w-4 h-4" />
          View Assigned Projects
        </button>
      </div>

      {/* KPI & Status Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card 1: Assigned Projects */}
        <button
          type="button"
          onClick={() => navigate("/projects")}
          className="group text-left enterprise-card-hover overflow-hidden flex flex-col justify-between"
        >
          <div className="h-1 w-full bg-indigo-600" />
          <div className="p-6 flex-1 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
                  <FolderKanban className="w-5 h-5" />
                </div>
                <span className="text-[14px] font-semibold text-slate-600">
                  Assigned Projects
                </span>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                Workspace
              </span>
            </div>

            <div>
              {loading ? (
                <div className="h-10 w-20 bg-slate-100 rounded-lg animate-pulse" />
              ) : (
                <p className="text-[36px] font-bold text-slate-900 tracking-tight tabular-nums leading-none">
                  {stats.projects}
                </p>
              )}
              <p className="text-[13.5px] text-slate-500 mt-2">
                Active projects assigned to your department
              </p>
            </div>
          </div>

          <div className="px-6 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[13px] font-semibold text-slate-600 group-hover:text-indigo-600 transition-colors">
            <span>View assigned projects</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </button>

        {/* Card 2: Recycle Bin */}
        <button
          type="button"
          onClick={() => navigate("/department/recycle-bin")}
          className="group text-left enterprise-card-hover overflow-hidden flex flex-col justify-between"
        >
          <div className="h-1 w-full bg-amber-500" />
          <div className="p-6 flex-1 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <span className="text-[14px] font-semibold text-slate-600">
                  Recovery
                </span>
              </div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                30-day retention
              </span>
            </div>

            <div>
              <p className="text-[22px] font-bold text-slate-900 tracking-tight leading-snug">
                Recycle Bin
              </p>
              <p className="text-[13.5px] text-slate-500 mt-1.5 leading-relaxed">
                Review deleted files and folders from your department projects.
              </p>
            </div>
          </div>

          <div className="px-6 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[13px] font-semibold text-slate-600 group-hover:text-indigo-600 transition-colors">
            <span>Open recycle bin</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </button>

        {/* Card 3: Department Portal */}
        <div className="enterprise-card overflow-hidden flex flex-col justify-between">
          <div className="h-1 w-full bg-emerald-500" />
          <div className="p-6 flex-1 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14px] font-semibold text-slate-600">
                Department Portal
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Active
              </span>
            </div>

            <div>
              <p className="text-[22px] font-bold text-slate-900 tracking-tight leading-snug">
                {user?.name || "Department Member"}
              </p>
              <p className="text-[13.5px] text-slate-500 mt-1.5 break-all">
                {user?.email || "Connected to workspace"}
              </p>
            </div>
          </div>

          <div className="px-6 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[13px] text-slate-500">
            <span>Role</span>
            <span className="font-semibold text-slate-700">Department</span>
          </div>
        </div>
      </div>

      {/* Empty State Banner when no projects assigned */}
      {!loading && stats.projects === 0 && (
        <div className="enterprise-card p-10 text-center">
          <div className="h-12 w-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            No projects assigned yet
          </h2>
          <p className="text-[15px] text-slate-500 max-w-md mx-auto mt-2">
            Projects assigned to your department will appear here automatically.
            Contact your administrator if you need access to a project.
          </p>
        </div>
      )}
    </div>
  );
}
