// src/pages/admin/ActivityLogPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import useAxios from "../../api/axios";
import { useBreadcrumb } from "../../context/BreadcrumbContext";
import { useAutoSync } from "../../socket/AutoRefreshSocket";
import PageLoader from "../../components/PageLoader";
import {
  Activity,
  Search,
  RefreshCw,
  FileText,
  Folder,
  FolderKanban,
  Users,
  Building2,
  Shield,
  Clock,
} from "lucide-react";

const ENTITY_META = {
  document: {
    label: "Document",
    icon: FileText,
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  folder: {
    label: "Folder",
    icon: Folder,
    cls: "bg-amber-50 text-amber-700 border-amber-200",
  },
  project: {
    label: "Project",
    icon: FolderKanban,
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  customer: {
    label: "Customer",
    icon: Building2,
    cls: "bg-sky-50 text-sky-700 border-sky-200",
  },
  department: {
    label: "Department",
    icon: Users,
    cls: "bg-violet-50 text-violet-700 border-violet-200",
  },
  auth: {
    label: "Auth",
    icon: Shield,
    cls: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

export default function ActivityLogPage() {
  const api = useAxios();
  const { setBreadcrumb } = useBreadcrumb();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [entityFilter, setEntityFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");

  const loadLogs = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (entityFilter !== "all") params.set("action", entityFilter);
      if (roleFilter !== "all") params.set("role", roleFilter);
      if (search.trim()) params.set("search", search.trim());

      const res = await api.get(`/activity-logs?${params.toString()}`);
      setLogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to load activity logs:", err);
    } finally {
      setLoading(false);
    }
  }, [api, entityFilter, roleFilter, search]);

  useEffect(() => {
    setBreadcrumb([{ label: "Activity Log" }]);
    loadLogs();
  }, [entityFilter, roleFilter, setBreadcrumb]);

  useAutoSync(["activity-logs", "documents", "folders", "projects", "customers"], () => {
    loadLogs();
  });

  if (loading) {
    return <PageLoader variant="table" label="Loading activity log..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="page-heading">Activity Log</h1>
          <p className="text-[15px] text-slate-600 mt-1">
            Real-time audit trail of all user actions across projects, folders,
            and documents.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[12.5px] font-medium text-slate-600">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            Auto-clears after 2 months
          </span>
          <button
            type="button"
            onClick={loadLogs}
            className="btn-secondary inline-flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="enterprise-card p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadLogs()}
            placeholder="Search by user, action, or item name..."
            className="enterprise-input pl-10"
          />
        </div>

        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="enterprise-input md:w-44"
        >
          <option value="all">All Categories</option>
          <option value="document">Documents</option>
          <option value="folder">Folders</option>
          <option value="project">Projects</option>
          <option value="customer">Customers</option>
          <option value="department">Departments</option>
          <option value="auth">Authentication</option>
        </select>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="enterprise-input md:w-40"
        >
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="techsales">Tech Sales</option>
          <option value="department">Department</option>
          <option value="customer">Customer</option>
        </select>
      </div>

      {/* Table */}
      <div className="enterprise-card overflow-hidden">
        {logs.length === 0 ? (
          <div className="py-16 text-center px-6">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto mb-3">
              <Activity className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-[16px] font-semibold text-slate-900">
              No activity recorded yet
            </p>
            <p className="text-[14px] text-slate-500 mt-1">
              User actions will automatically appear here in real time.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[12px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">User</th>
                  <th className="py-3.5 px-5">Action</th>
                  <th className="py-3.5 px-5">Category</th>
                  <th className="py-3.5 px-5">Target</th>
                  <th className="py-3.5 px-5">IP Address</th>
                  <th className="py-3.5 px-5 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[14px]">
                {logs.map((log) => {
                  const meta = ENTITY_META[log.entity_type] || {
                    label: log.entity_type || "System",
                    icon: Activity,
                    cls: "bg-slate-100 text-slate-700 border-slate-200",
                  };
                  const Icon = meta.icon;

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">
                          {log.user_name || "User"}
                        </div>
                        <div className="text-[12px] text-slate-500 capitalize">
                          {log.user_role}
                        </div>
                      </td>

                      <td className="py-3.5 px-5">
                        <div className="font-medium text-slate-800">
                          {log.action}
                        </div>
                        {log.details && (
                          <div className="text-[12px] text-slate-500 mt-0.5">
                            {log.details}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-semibold border ${meta.cls}`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {meta.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 text-slate-700 font-medium max-w-xs truncate">
                        {log.entity_name || "—"}
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[12px] font-mono bg-slate-100 text-slate-600 border border-slate-200/80">
                          {log.ip_address || "—"}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 text-right text-[13px] text-slate-500 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {new Date(log.created_at).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
