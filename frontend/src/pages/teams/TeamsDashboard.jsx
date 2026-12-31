// frontend/src/pages/teams/TeamsDashboard.jsx
import React, { useEffect, useState } from "react";
import {
  Building2,
  FolderKanban,
  ArrowUpRight,
  ShieldCheck,
  Trash2,
  Calendar,
} from "lucide-react";
import { useAxios } from "../../api/axios";
import { useNavigate } from "react-router-dom";
import { useBreadcrumb } from "../../context/BreadcrumbContext";

export default function TeamsDashboard() {
  const api = useAxios();
  const navigate = useNavigate();
  const { setBreadcrumb } = useBreadcrumb();

  useEffect(() => {
    setBreadcrumb([
      { label: "Dashboard", to: "/dashboard" },
      { label: "Teams" },
    ]);
  }, [setBreadcrumb]);

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    departments: 0,
    projects: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const res = await api.get("/departments/dashboard");
        setStats({
          departments: res.data?.totalDepartments || 0,
          projects: res.data?.totalProjects || 0,
        });
      } catch (err) {
        console.error("Teams dashboard error:", err);
        setStats({ departments: 0, projects: 0 });
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-500 mb-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>{todayLabel}</span>
          </div>
          <h1 className="page-heading">Teams & Departments</h1>
          <p className="text-[15px] text-slate-600 mt-1.5">
            Manage internal departments, team members, and department-level
            project access.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/teams/departments")}
          className="btn-primary shrink-0"
        >
          <Building2 className="w-4 h-4" />
          Manage Departments
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <button
          type="button"
          onClick={() => navigate("/teams/departments")}
          className="group text-left enterprise-card-hover overflow-hidden flex flex-col justify-between"
        >
          <div className="h-1 w-full bg-indigo-600" />
          <div className="p-6 flex-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="text-[14px] font-semibold text-slate-600">
                Total Departments
              </span>
            </div>
            <div>
              {loading ? (
                <div className="h-10 w-20 bg-slate-100 rounded-lg animate-pulse" />
              ) : (
                <p className="text-[36px] font-bold text-slate-900 tracking-tight tabular-nums leading-none">
                  {stats.departments}
                </p>
              )}
              <p className="text-[13.5px] text-slate-500 mt-2">
                Actively managed internal teams
              </p>
            </div>
          </div>
          <div className="px-6 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[13px] font-semibold text-slate-600 group-hover:text-indigo-600 transition-colors">
            <span>View all departments</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate("/teams/departments")}
          className="group text-left enterprise-card-hover overflow-hidden flex flex-col justify-between"
        >
          <div className="h-1 w-full bg-emerald-500" />
          <div className="p-6 flex-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                <FolderKanban className="w-5 h-5" />
              </div>
              <span className="text-[14px] font-semibold text-slate-600">
                Department Projects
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
                Projects linked to departments
              </p>
            </div>
          </div>
          <div className="px-6 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[13px] font-semibold text-slate-600 group-hover:text-indigo-600 transition-colors">
            <span>Explore projects</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            window.dispatchEvent(
              new CustomEvent("open-department-folder-access-control", {
                detail: { projectId: null },
              }),
            )
          }
          className="group text-left enterprise-card-hover overflow-hidden flex flex-col justify-between"
        >
          <div className="h-1 w-full bg-amber-500" />
          <div className="p-6 flex-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-[14px] font-semibold text-slate-600">
                Access Control
              </span>
            </div>
            <div>
              <p className="text-[22px] font-bold text-slate-900 tracking-tight leading-snug">
                Department Folder Access
              </p>
              <p className="text-[13.5px] text-slate-500 mt-1.5 leading-relaxed">
                Manage folder permissions for internal department teams.
              </p>
            </div>
          </div>
          <div className="px-6 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[13px] font-semibold text-slate-600 group-hover:text-indigo-600 transition-colors">
            <span>Configure permissions</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </button>
      </div>

      {/* Empty state if 0 departments */}
      {!loading && stats.departments === 0 && (
        <div className="enterprise-card p-10 text-center">
          <div className="h-12 w-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-6 h-6" />
          </div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            No departments created yet
          </h2>
          <p className="text-[15px] text-slate-500 max-w-md mx-auto mt-2 mb-6">
            Start by creating departments to organize your internal teams and
            assign projects.
          </p>
          <button
            type="button"
            onClick={() => navigate("/teams/departments")}
            className="btn-primary"
          >
            Go to Departments
          </button>
        </div>
      )}

      {/* Quick Links */}
      <div className="enterprise-card p-6 sm:p-7">
        <h2 className="section-heading mb-4">Quick Links</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => navigate("/teams/departments")}
            className="text-left p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-300 transition-all flex items-center gap-4"
          >
            <div className="h-10 w-10 rounded-lg bg-white border border-slate-200 text-indigo-600 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[15px] font-semibold text-slate-900">
                All Departments
              </p>
              <p className="text-[13.5px] text-slate-500">
                Create, edit, and manage department members
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate("/recycle-bin")}
            className="text-left p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-300 transition-all flex items-center gap-4"
          >
            <div className="h-10 w-10 rounded-lg bg-white border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[15px] font-semibold text-slate-900">
                Recycle Bin
              </p>
              <p className="text-[13.5px] text-slate-500">
                Restore deleted folders and documents
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
