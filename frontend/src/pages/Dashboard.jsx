// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { useAxios } from "../api/axios";
import {
  Users,
  FolderKanban,
  FileText,
  Building2,
  ArrowUpRight,
  ShieldCheck,
  Trash2,
  Calendar,
  CheckCircle2,
  FolderOpen,
} from "lucide-react";
import { getGreeting } from "../utils/getGreeting";
import { useNavigate } from "react-router-dom";
import { useBreadcrumb } from "../context/BreadcrumbContext";

const KpiCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  onClick,
  loading,
  accent = "bg-indigo-600",
  iconCls = "bg-indigo-50 text-indigo-600 border-indigo-100",
  actionLabel = "View details",
}) => (
  <button
    type="button"
    onClick={onClick}
    className="group w-full text-left enterprise-card-hover overflow-hidden flex flex-col justify-between"
  >
    <div className={`h-1 w-full ${accent}`} />
    <div className="p-6 flex-1 space-y-4">
      <div className="flex items-center gap-3">
        <div
          className={`h-10 w-10 rounded-xl border flex items-center justify-center shrink-0 ${iconCls}`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <p className="text-[14px] font-semibold text-slate-600">{title}</p>
      </div>

      <div>
        {loading ? (
          <div className="h-10 w-24 bg-slate-100 rounded-lg animate-pulse" />
        ) : (
          <p className="text-[36px] font-bold text-slate-900 tracking-tight tabular-nums leading-none">
            {value}
          </p>
        )}
        {subtitle && (
          <p className="text-[13.5px] text-slate-500 mt-2">{subtitle}</p>
        )}
      </div>
    </div>

    <div className="px-6 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-[13px] font-semibold text-slate-600 group-hover:text-indigo-600 transition-colors">
      <span>{actionLabel}</span>
      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </div>
  </button>
);

function Dashboard() {
  const { user } = useAuth();
  const api = useAxios();
  const navigate = useNavigate();
  const { clearBreadcrumb } = useBreadcrumb();

  const isAdmin = user?.role === "admin" || user?.role === "techsales";

  const [stats, setStats] = useState({
    customers: 0,
    projects: 0,
    documents: 0,
    departments: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    clearBreadcrumb();
  }, [clearBreadcrumb]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        if (isAdmin) {
          const [adminRes, deptRes] = await Promise.allSettled([
            api.get("/dashboard/admin"),
            api.get("/departments/dashboard"),
          ]);

          const adminData =
            adminRes.status === "fulfilled" ? adminRes.value.data : {};
          const deptData =
            deptRes.status === "fulfilled" ? deptRes.value.data : null;

          setStats({
            customers: adminData.totalCustomers ?? 0,
            projects: adminData.totalProjects ?? 0,
            documents: adminData.totalDocuments ?? 0,
            departments:
              deptData?.totalDepartments !== undefined
                ? deptData.totalDepartments
                : null,
          });
        } else {
          const res = await api.get("/dashboard/customer");
          setStats({
            customers: 0,
            projects: res.data?.totalProjects ?? 0,
            documents: res.data?.totalDocuments ?? 0,
            departments: null,
          });
        }
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) loadStats();
  }, [user, isAdmin]);

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const quickActions = isAdmin
    ? [
        {
          title: "Customer Projects",
          description: "Browse customers and open their project workspaces",
          icon: FolderKanban,
          onClick: () => navigate("/admin/projects/customers"),
        },
        {
          title: "Manage Customer List",
          description: "Add, edit, and manage customer organizations",
          icon: Users,
          onClick: () => navigate("/admin/customers"),
        },
        {
          title: "Teams & Departments",
          description: "Organize internal departments and team assignments",
          icon: Building2,
          onClick: () => navigate("/teams/departments"),
        },
        {
          title: "Folder Access Control",
          description: "Configure folder-level permissions across projects",
          icon: ShieldCheck,
          onClick: () =>
            window.dispatchEvent(
              new CustomEvent("open-folder-access-control", {
                detail: { projectId: null },
              }),
            ),
        },
        {
          title: "Recycle Bin",
          description: "Review deleted items, restore or permanently remove",
          icon: Trash2,
          onClick: () => navigate("/recycle-bin"),
        },
      ]
    : [
        {
          title: "View My Projects",
          description: "Access your assigned projects, folders, and files",
          icon: FolderOpen,
          onClick: () => navigate("/projects"),
        },
        {
          title: "Recycle Bin",
          description: "View deleted files or request item restoration",
          icon: Trash2,
          onClick: () => navigate("/customer/recycle-bin"),
        },
      ];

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
            {getGreeting()}, {user?.name || "User"}
          </h1>
          <p className="text-[15px] text-slate-600 mt-1.5">
            {isAdmin
              ? "Here is an overview of your customers, projects, documents, and internal teams."
              : "Track your active projects and document workflows from one workspace."}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isAdmin ? (
            <>
              <button
                type="button"
                onClick={() => navigate("/admin/customers")}
                className="btn-secondary"
              >
                <Users className="w-4 h-4" />
                Customer List
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin/projects/customers")}
                className="btn-primary"
              >
                <FolderKanban className="w-4 h-4" />
                Browse Projects
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/projects")}
              className="btn-primary"
            >
              <FolderKanban className="w-4 h-4" />
              Open Projects
            </button>
          )}
        </div>
      </div>

      {/* KPI Overview Grid */}
      <section aria-label="Key metrics">
        <div
          className={`grid gap-6 ${
            isAdmin
              ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
              : "grid-cols-1 sm:grid-cols-2"
          }`}
        >
          {isAdmin && (
            <KpiCard
              title="Total Customers"
              value={stats.customers}
              subtitle="Active client organizations"
              icon={Users}
              loading={loading}
              onClick={() => navigate("/admin/customers")}
            />
          )}

          <KpiCard
            title={isAdmin ? "Total Projects" : "My Projects"}
            value={stats.projects}
            subtitle={
              isAdmin
                ? "Across all customer accounts"
                : "Assigned to your workspace"
            }
            icon={FolderKanban}
            loading={loading}
            onClick={() =>
              navigate(isAdmin ? "/admin/projects/customers" : "/projects")
            }
          />

          <KpiCard
            title={isAdmin ? "Total Documents" : "My Documents"}
            value={stats.documents}
            subtitle="Managed files and versions"
            icon={FileText}
            loading={loading}
            onClick={() =>
              navigate(isAdmin ? "/admin/projects/customers" : "/projects")
            }
          />

          {isAdmin && (
            <KpiCard
              title="Departments"
              value={stats.departments !== null ? stats.departments : "—"}
              subtitle="Internal teams & units"
              icon={Building2}
              loading={loading}
              onClick={() => navigate("/teams/departments")}
            />
          )}
        </div>
      </section>

      {/* Main Content Grid: Quick Actions + Workspace Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <section className="lg:col-span-2 enterprise-card p-6 sm:p-7">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="section-heading">Quick Actions</h2>
              <p className="text-[14px] text-slate-500 mt-0.5">
                Jump directly to common workflows and management tools.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.title}
                  type="button"
                  onClick={action.onClick}
                  className="group text-left p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-indigo-300 hover:shadow-sm transition-all duration-150 flex items-start gap-4"
                >
                  <div className="h-10 w-10 rounded-lg bg-white border border-slate-200 text-indigo-600 group-hover:bg-indigo-50 group-hover:border-indigo-200 flex items-center justify-center shrink-0 transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[15px] font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                        {action.title}
                      </p>
                      <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0" />
                    </div>
                    <p className="text-[13.5px] text-slate-500 mt-1 leading-relaxed">
                      {action.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Workspace Summary */}
        <section className="enterprise-card p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div>
            <h2 className="section-heading">Workspace Status</h2>
            <p className="text-[14px] text-slate-500 mt-0.5">
              Current session and environment overview.
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-slate-100">
                <span className="text-[14px] text-slate-600">System Health</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Operational
                </span>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-slate-100">
                <span className="text-[14px] text-slate-600">Signed in as</span>
                <span className="text-[14px] font-medium text-slate-900 truncate max-w-[180px]">
                  {user?.name || "User"}
                </span>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-slate-100">
                <span className="text-[14px] text-slate-600">Access Role</span>
                <span className="text-[14px] font-medium text-slate-900 capitalize">
                  {user?.role || "Member"}
                </span>
              </div>

              <div className="flex items-center justify-between py-3">
                <span className="text-[14px] text-slate-600">Notifications</span>
                <span className="text-[14px] font-medium text-emerald-700">
                  Real-time connected
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-[13.5px] text-slate-600 leading-relaxed">
              Use the top notification bell to jump directly to newly uploaded,
              approved, or review-required documents.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
