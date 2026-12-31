// src/pages/admin/CustomerListForProjects.jsx
import React, { useEffect, useState } from "react";
import PageLoader from "../../components/PageLoader";
import { useAutoSync } from "../../socket/AutoRefreshSocket";
import { useNavigate } from "react-router-dom";
import { useAdminApi } from "../../api/adminApi";
import { useBreadcrumb } from "../../context/BreadcrumbContext";
import {
  Building2,
  Users,
  FolderKanban,
  Loader2,
  MapPin,
  User,
  Mail,
  ArrowUpRight,
  Search,
  X,
  LayoutGrid,
  List,
  Hash,
} from "lucide-react";

function CustomerListForProjects() {
  const { getCustomers } = useAdminApi();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [view, setView] = useState("grid");
  const { setBreadcrumb } = useBreadcrumb();
  const navigate = useNavigate();

  useEffect(() => {
    setBreadcrumb([{ label: "Customers", to: "/admin/projects/customers" }]);
  }, [setBreadcrumb]);

  const fetchCustomers = async () => {
    try {
      const res = await getCustomers();
      setCustomers(res.data || []);
    } catch (err) {
      console.error("Error loading customers", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchCustomers();
  }, []);

  useAutoSync(["customers", "projects"], () => {
    fetchCustomers();
  });

  const filteredCustomers = customers.filter((c) => {
    const q = searchQuery.toLowerCase();
    if (!q) return true;
    const adminEmail =
      c.users?.find((u) => u.role === "customer")?.email || c.email || "";
    return (
      (c.company_name || "").toLowerCase().includes(q) ||
      (c.external_id || "").toLowerCase().includes(q) ||
      (c.location || "").toLowerCase().includes(q) ||
      (c.contact_person || "").toLowerCase().includes(q) ||
      adminEmail.toLowerCase().includes(q)
    );
  });

  if (loading) {
    return (
      <PageLoader variant="grid" label="Loading customer organizations..." />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="page-heading">Customer Workspaces</h1>
          <p className="text-[15px] text-slate-600 mt-1">
            Select a customer organization to browse and manage their projects
            and documents.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate("/admin/customers")}
            className="btn-secondary"
          >
            <Users className="w-4 h-4" />
            Manage Customer List
          </button>
        </div>
      </div>

      {/* Toolbar: Search + View Switcher + Count */}
      {customers.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by company, ID, contact, or location..."
              className="enterprise-input pl-10 pr-9"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[14px] text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-900">
                {filteredCustomers.length}
              </span>{" "}
              of {customers.length}
            </span>

            <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setView("grid")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13.5px] font-medium transition-colors ${
                  view === "grid"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                Cards
              </button>
              <button
                type="button"
                onClick={() => setView("table")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13.5px] font-medium transition-colors ${
                  view === "table"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <List className="w-4 h-4" />
                Table
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      {filteredCustomers.length === 0 ? (
        <div className="enterprise-card p-16 text-center">
          <div className="h-14 w-14 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-7 h-7" />
          </div>
          <h3 className="text-[20px] font-semibold text-slate-900">
            {searchQuery ? "No matching customers" : "No customers yet"}
          </h3>
          <p className="text-[15px] text-slate-500 mt-1.5 mb-6 max-w-md mx-auto">
            {searchQuery
              ? "Try adjusting your search keywords."
              : "Create your first customer organization to start managing their projects."}
          </p>
          {!searchQuery && (
            <button
              type="button"
              onClick={() => navigate("/admin/customers")}
              className="btn-primary"
            >
              Go to Customer List
            </button>
          )}
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredCustomers.map((cust) => {
            const adminUser = cust.users?.find((u) => u.role === "customer");
            const usersCount = cust.users?.length ?? cust.users_count ?? 0;

            return (
              <div
                key={cust.company_id}
                onClick={() => navigate(`/admin/company/${cust.company_id}`)}
                className="group cursor-pointer enterprise-card-hover p-6 flex flex-col justify-between gap-5"
              >
                {/* Top: Avatar + Name + ID */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-12 w-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-semibold text-lg shrink-0 shadow-sm">
                      {cust.company_name
                        ? cust.company_name.charAt(0).toUpperCase()
                        : "C"}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[18px] font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                        {cust.company_name}
                      </h2>
                      {cust.external_id && (
                        <div className="inline-flex items-center gap-1 text-[12.5px] font-medium text-slate-500 mt-0.5">
                          <Hash className="w-3 h-3 text-slate-400" />
                          <span>{cust.external_id}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Active
                  </span>
                </div>

                {/* Metadata Grid */}
                <div className="space-y-2.5 text-[14px] text-slate-600">
                  {cust.contact_person && (
                    <div className="flex items-center gap-2.5">
                      <User className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="truncate">{cust.contact_person}</span>
                    </div>
                  )}
                  {adminUser?.email && (
                    <div className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="truncate">{adminUser.email}</span>
                    </div>
                  )}
                  {cust.location && (
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="truncate">{cust.location}</span>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-slate-500">
                    <Users className="w-4 h-4 text-slate-400" />
                    {usersCount} {usersCount === 1 ? "Member" : "Members"}
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-indigo-600 group-hover:text-indigo-700">
                    <FolderKanban className="w-4 h-4" />
                    Open Projects
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="enterprise-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Company
                  </th>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Members
                  </th>
                  <th className="px-6 py-3.5 text-right text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredCustomers.map((cust) => {
                  const adminUser = cust.users?.find(
                    (u) => u.role === "customer",
                  );
                  const usersCount =
                    cust.users?.length ?? cust.users_count ?? 0;

                  return (
                    <tr
                      key={cust.company_id}
                      onClick={() =>
                        navigate(`/admin/company/${cust.company_id}`)
                      }
                      className="cursor-pointer hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-semibold text-sm shrink-0">
                            {cust.company_name?.charAt(0).toUpperCase() || "C"}
                          </div>
                          <div>
                            <p className="text-[15px] font-semibold text-slate-900">
                              {cust.company_name}
                            </p>
                            {cust.external_id && (
                              <p className="text-[12.5px] text-slate-500">
                                {cust.external_id}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-[14.5px] font-medium text-slate-800">
                          {cust.contact_person || "—"}
                        </p>
                        {adminUser?.email && (
                          <p className="text-[13px] text-slate-500">
                            {adminUser.email}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-[14.5px] text-slate-600">
                        {cust.location || "—"}
                      </td>
                      <td className="px-6 py-4 text-[14.5px] text-slate-700 font-medium">
                        {usersCount}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="inline-flex items-center gap-1 text-[14px] font-medium text-indigo-600">
                          Open Projects
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerListForProjects;
