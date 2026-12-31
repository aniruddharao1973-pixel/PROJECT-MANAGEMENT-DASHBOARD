// src/components/modals/DepartmentMembersModal.jsx
import React, { useEffect, useState } from "react";
import BaseModal from "./BaseModal";
import { useAdminApi } from "../../api/adminApi";
import { toast } from "react-toastify";
import { Trash2, Mail, Loader2, Users, Crown } from "lucide-react";

export default function DepartmentMembersModal({ open, onClose, department }) {
  const { getDepartmentMembers, deleteDepartmentMember } = useAdminApi();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const loadMembers = async () => {
    if (!department?.id) return;
    try {
      setLoading(true);
      const res = await getDepartmentMembers(department.id);
      setMembers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Load members error", err);
      toast.error("Failed to load department members");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && department?.id) {
      loadMembers();
    } else if (!open) {
      setMembers([]);
    }
  }, [open, department?.id]);

  const handleDelete = async (member) => {
    try {
      setRemovingId(member.id);
      await deleteDepartmentMember(member.id);
      toast.success(`Removed ${member.email}`);
      setMembers((prev) => prev.filter((m) => m.id !== member.id));
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to remove member");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <BaseModal
      open={open}
      onClose={onClose}
      title={`${department?.name || "Department"} Members`}
      subtitle={`${members.length} team ${members.length === 1 ? "member" : "members"} assigned to this department.`}
      maxWidth="sm:max-w-lg"
    >
      <div className="space-y-5">
        <div className="max-h-[340px] overflow-y-auto space-y-2.5 pr-1">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2.5 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              <span className="text-[14px]">Loading members...</span>
            </div>
          ) : members.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/60">
              <Users className="w-8 h-8 text-slate-300 mx-auto mb-2.5" />
              <p className="text-[15px] font-medium text-slate-700">
                No members yet
              </p>
              <p className="text-[13.5px] text-slate-500 mt-1">
                Use &ldquo;Add Member&rdquo; to invite team members to this
                department.
              </p>
            </div>
          ) : (
            members.map((m, idx) => {
              const isLead =
                idx === 0 ||
                (department?.email &&
                  m.email?.toLowerCase() === department.email.toLowerCase());
              const displayName = m.name || m.email?.split("@")[0] || "Member";

              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 flex items-center justify-center font-semibold text-sm shrink-0">
                      {displayName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-semibold text-slate-900 truncate">
                          {displayName}
                        </span>
                        {isLead && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                            <Crown className="w-3 h-3" />
                            Lead
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[13.5px] text-slate-500 mt-0.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{m.email}</span>
                      </div>
                    </div>
                  </div>

                  {!isLead && (
                    <button
                      type="button"
                      disabled={removingId === m.id}
                      onClick={() => handleDelete(m)}
                      title="Remove member"
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0 disabled:opacity-50"
                    >
                      {removingId === m.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-end pt-4 border-t border-slate-200">
          <button type="button" onClick={onClose} className="btn-primary h-10 px-5">
            Done
          </button>
        </div>
      </div>
    </BaseModal>
  );
}
