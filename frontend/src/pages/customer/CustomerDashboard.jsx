// src/pages/customer/CustomerDashboard.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useAxios } from "../../api/axios";
import {
  FolderKanban,
  FileText,
  ArrowUpRight,
  Trash2,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { getGreeting } from "../../utils/getGreeting";
import { useNavigate } from "react-router-dom";
import { useBreadcrumb } from "../../context/BreadcrumbContext";

const CustomerDashboard = () => {
  const { user } = useAuth();
  const api = useAxios();
  const navigate = useNavigate();
  const { clearBreadcrumb } = useBreadcrumb();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    projects: 0,
    documents: 0,
  });

  useEffect(() => {
    clearBreadcrumb();
  }, [clearBreadcrumb]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        const res = await api.get("/dashboard/customer");
        setStats({
          projects: res.data?.totalProjects ?? 0,
          documents: res.data?.totalDocuments ?? 0,
        });
      } catch (err) {
        console.error("Customer Dashboard Error:", err);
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
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-500 mb-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span>{todayLabel}</span>
          </div>
          <h1 className="page-heading">
            {getGreeting()}, {user?.name || "Customer"}
          </h1>
          <p className="text-[15px] text-slate-600 mt-1.5">
            Track your active projects, review shared documents, and stay up to
            date with your team.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/projects")}
          className="btn-primary shrink-0"
        >
          <FolderKanban className="w-4 h-4" />
          Open My Projects
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <button
          type="button"
          onClick={() => navigate("/projects")}
          className="group text-left enterprise-card-hover overflow-hidden flex flex-col justify-between"
        >
          <div className="h-1 w-full bg-indigo-600" />
          <div className="p-6 flex-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
                <FolderKanban className="w-5 h-5" />
              </div>
              <span className="text-[14px] font-semibold text-slate-600">
                My Projects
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
                Active project workspaces
              </p>
            </div>
          </div>
          <div className="px-6 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[13px] font-semibold text-slate-600 group-hover:text-indigo-600 transition-colors">
            <span>View all projects</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => navigate("/projects")}
          className="group text-left enterprise-card-hover overflow-hidden flex flex-col justify-between"
        >
          <div className="h-1 w-full bg-emerald-500" />
          <div className="p-6 flex-1 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-[14px] font-semibold text-slate-600">
                My Documents
              </span>
            </div>
            <div>
              {loading ? (
                <div className="h-10 w-20 bg-slate-100 rounded-lg animate-pulse" />
              ) : (
                <p className="text-[36px] font-bold text-slate-900 tracking-tight tabular-nums leading-none">
                  {stats.documents}
                </p>
              )}
              <p className="text-[13.5px] text-slate-500 mt-2">
                Files across your projects
              </p>
            </div>
          </div>
          <div className="px-6 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[13px] font-semibold text-slate-600 group-hover:text-indigo-600 transition-colors">
            <span>Browse documents</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </button>

        <div className="enterprise-card overflow-hidden flex flex-col justify-between">
          <div className="h-1 w-full bg-sky-500" />
          <div className="p-6 flex-1 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] font-semibold text-slate-600">
                Account Status
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Active
              </span>
            </div>
            <div>
              <p className="text-[22px] font-bold text-slate-900 tracking-tight leading-snug">
                {user?.name || "Customer Portal"}
              </p>
              <p className="text-[13.5px] text-slate-500 mt-1.5 break-all">
                {user?.email || "Authenticated session"}
              </p>
            </div>
          </div>
          <div className="px-6 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[13px] text-slate-500">
            <span>Portal</span>
            <span className="font-semibold text-slate-700">Customer</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <section className="enterprise-card p-6 sm:p-7">
        <h2 className="section-heading">Quick Actions</h2>
        <p className="text-[14px] text-slate-500 mt-0.5 mb-5">
          Navigate to your workspaces and tools.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => navigate("/projects")}
            className="group text-left p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-300 transition-all flex items-start gap-4"
          >
            <div className="h-10 w-10 rounded-lg bg-white border border-slate-200 text-indigo-600 flex items-center justify-center shrink-0">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-[15px] font-semibold text-slate-900 group-hover:text-indigo-700">
                Browse Projects & Folders
              </p>
              <p className="text-[13.5px] text-slate-500 mt-1">
                Inspect project folders, upload files, and review document
                versions.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate("/customer/recycle-bin")}
            className="group text-left p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-300 transition-all flex items-start gap-4"
          >
            <div className="h-10 w-10 rounded-lg bg-white border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-[15px] font-semibold text-slate-900 group-hover:text-indigo-700">
                Recycle Bin
              </p>
              <p className="text-[13.5px] text-slate-500 mt-1">
                View recently deleted items or submit a restore request.
              </p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};

export default CustomerDashboard;
