// frontend/src/pages/teams/DepartmentsPage.jsx
import React, { useEffect, useState } from "react";
import PageLoader from "../../components/PageLoader";
import { useNavigate, useLocation } from "react-router-dom";
import CreateDepartmentModal from "../../components/modals/CreateDepartmentModal";
import EditDepartmentModal from "../../components/modals/EditDepartmentModal";
import AddDepartmentMemberModal from "../../components/modals/AddDepartmentMemberModal";
import DepartmentMembersModal from "../../components/modals/DepartmentMembersModal";
import BaseModal from "../../components/modals/BaseModal";
import { useDepartmentsApi } from "../../api/departmentsApi";
import { useBreadcrumb } from "../../context/BreadcrumbContext";
import { toast } from "react-toastify";
import {
  Building2,
  Mail,
  Plus,
  Users,
  Loader2,
  MoreVertical,
  FolderOpen,
  Trash2,
  Pencil,
  UserPlus,
  Search,
  X,
  ArrowUpRight,
} from "lucide-react";

export default function DepartmentsPage() {
  const { getDepartments, deleteDepartment } = useDepartmentsApi();
  const navigate = useNavigate();
  const location = useLocation();
  const { setBreadcrumb } = useBreadcrumb();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);

  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [addMemberDepartment, setAddMemberDepartment] = useState(null);

  const [membersOpen, setMembersOpen] = useState(false);
  const [membersDepartment, setMembersDepartment] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      const res = await getDepartments();
      setDepartments(Array.isArray(res.data) ? [...res.data] : []);
    } catch (err) {
      console.error("Departments load error:", err);
      toast.error("Failed to load departments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  useEffect(() => {
    setBreadcrumb([{ label: "Teams", to: "/teams" }, { label: "Departments" }]);
  }, [location.pathname, setBreadcrumb]);

  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  const confirmDeleteDepartment = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteDepartment(deleteTarget.id);
      toast.success(`"${deleteTarget.name}" deleted successfully`);
      setDeleteTarget(null);
      await loadDepartments();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete department");
    } finally {
      setDeleting(false);
    }
  };

  const filteredDepartments = departments.filter((d) => {
    const q = searchQuery.toLowerCase();
    return (
      !q ||
      (d.name || "").toLowerCase().includes(q) ||
      (d.email || "").toLowerCase().includes(q)
    );
  });

  if (loading) {
    return <PageLoader variant="grid" label="Loading departments..." />;
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="page-heading">Departments</h1>
          <p className="text-[15px] text-slate-600 mt-1">
            Organize internal teams, manage department members, and track
            assigned projects.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {departments.length > 0 && (
            <div className="enterprise-card px-4 py-2 text-[14px] text-slate-600">
              <span className="font-semibold text-slate-900">
                {departments.length}
              </span>{" "}
              {departments.length === 1 ? "department" : "departments"}
            </div>
          )}
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="btn-primary w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" />
            Create Department
          </button>
        </div>
      </div>

      {/* Search Bar */}
      {departments.length > 0 && (
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search departments by name or email..."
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
      )}

      {/* Empty State */}
      {filteredDepartments.length === 0 ? (
        <div className="enterprise-card p-16 text-center">
          <div className="h-14 w-14 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-7 h-7" />
          </div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            {searchQuery ? "No matching departments" : "No departments yet"}
          </h2>
          <p className="text-[15px] text-slate-500 mt-1.5 mb-6 max-w-md mx-auto">
            {searchQuery
              ? "Try adjusting your search keywords."
              : "Create your first department to organize internal teams and assign them to customer projects."}
          </p>
          {!searchQuery && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="btn-primary"
            >
              <Plus className="w-4 h-4" />
              Create First Department
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredDepartments.map((dept) => (
            <div
              key={dept.id}
              onClick={() => navigate(`/teams/departments/${dept.id}/projects`)}
              className="group cursor-pointer enterprise-card-hover p-6 flex flex-col justify-between gap-5 relative"
            >
              {/* Top Row */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="h-11 w-11 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[18px] font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
                      {dept.name}
                    </h3>
                    {dept.email ? (
                      <div className="flex items-center gap-1.5 text-[13.5px] text-slate-500 mt-0.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{dept.email}</span>
                      </div>
                    ) : (
                      <p className="text-[13px] text-slate-400 mt-0.5">
                        No email assigned
                      </p>
                    )}
                  </div>
                </div>

                {/* Context Menu */}
                <div
                  className="relative shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenuId(openMenuId === dept.id ? null : dept.id)
                    }
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    aria-label="Department options"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {openMenuId === dept.id && (
                    <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-xl border border-slate-200 shadow-lg p-1 z-30">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          setSelectedDepartment(dept);
                          setEditOpen(true);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[14px] text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="w-4 h-4 text-slate-400" />
                        Edit Department
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          setAddMemberDepartment(dept);
                          setAddMemberOpen(true);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[14px] text-slate-700 hover:bg-slate-50"
                      >
                        <UserPlus className="w-4 h-4 text-slate-400" />
                        Add Member
                      </button>
                      <div className="my-1 h-px bg-slate-100" />
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          setDeleteTarget(dept);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[14px] text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete Department
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Chips */}
              <div
                className="flex flex-wrap items-center gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMembersDepartment(dept);
                    setMembersOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  <Users className="w-3.5 h-3.5 text-slate-500" />
                  Members
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddMemberDepartment(dept);
                    setAddMemberOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Add Member
                </button>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[14px] font-medium text-indigo-600">
                <span className="inline-flex items-center gap-1.5">
                  <FolderOpen className="w-4 h-4" />
                  View Projects
                </span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <CreateDepartmentModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={loadDepartments}
      />

      <EditDepartmentModal
        open={editOpen}
        department={selectedDepartment}
        onClose={() => {
          setEditOpen(false);
          setSelectedDepartment(null);
        }}
        onSuccess={loadDepartments}
      />

      <AddDepartmentMemberModal
        open={addMemberOpen}
        department={addMemberDepartment}
        onClose={() => {
          setAddMemberOpen(false);
          setAddMemberDepartment(null);
        }}
        onSuccess={loadDepartments}
      />

      <DepartmentMembersModal
        open={membersOpen}
        department={membersDepartment}
        onClose={() => {
          setMembersOpen(false);
          setMembersDepartment(null);
        }}
      />

      {/* Delete Department Confirmation Modal */}
      <BaseModal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        maxWidth="sm:max-w-md"
        hideHeader
      >
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[19px] font-semibold text-slate-900 tracking-tight">
                Delete department?
              </h3>
              <p className="text-[15px] text-slate-600 mt-1.5 leading-relaxed">
                This will permanently remove{" "}
                <span className="font-semibold text-slate-900">
                  {deleteTarget?.name}
                </span>
                . You won't be able to recover it later.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
              className="btn-secondary h-10 px-4"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={confirmDeleteDepartment}
              className="btn-danger h-10 px-5"
            >
              {deleting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
              {deleting ? "Deleting..." : "Delete Department"}
            </button>
          </div>
        </div>
      </BaseModal>
    </div>
  );
}
