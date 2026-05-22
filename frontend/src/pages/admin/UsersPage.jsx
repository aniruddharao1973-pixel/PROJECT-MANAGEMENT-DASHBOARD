import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  Loader2,
  Crown,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Power,
  Edit3,
  Eye,
  EyeOff,
  Save,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { useAdminApi } from "../../api/adminApi";

export default function UsersPage() {
  const { getAdminAccessUsers, toggleAdminAccessUser, updateAdminAccessUser } =
    useAdminApi();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    id: "",
    name: "",
    email: "",
    role: "admin",
    password: "",
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const res = await getAdminAccessUsers();

      setUsers(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();

    return users.filter((u) => {
      if (!q) return true;

      return (
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.role?.toLowerCase().includes(q)
      );
    });
  }, [users, search]);

  const handleToggle = async (user) => {
    try {
      await toggleAdminAccessUser(user.id);

      toast.success(user.is_active ? "User deactivated" : "User activated");

      fetchUsers();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update user");
    }
  };

  const openEdit = (user) => {
    setForm({
      id: user.id,
      name: user.name || "",
      email: user.email || "",
      role: user.role || "admin",
      password: "",
    });

    setEditOpen(true);
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      await updateAdminAccessUser(form.id, {
        name: form.name,
        email: form.email,
        role: form.role,
        password: form.password,
      });

      toast.success("User updated successfully");

      setEditOpen(false);

      fetchUsers();
    } catch (err) {
      console.error(err);

      toast.error(err?.response?.data?.message || "Failed to update user");
    } finally {
      setSaving(false);
    }
  };

  const getRoleStyles = (role) => {
    switch (role) {
      case "admin":
        return {
          badge: "bg-indigo-50 text-indigo-700",
          iconBg: "bg-indigo-50 text-indigo-600",
          icon: <Crown className="h-5 w-5" />,
        };

      case "techsales":
        return {
          badge: "bg-violet-50 text-violet-700",
          iconBg: "bg-violet-50 text-violet-600",
          icon: <Briefcase className="h-5 w-5" />,
        };

      default:
        return {
          badge: "bg-emerald-50 text-emerald-700",
          iconBg: "bg-emerald-50 text-emerald-600",
          icon: <ShieldCheck className="h-5 w-5" />,
        };
    }
  };

  return (
    <>
      <form
        autoComplete="off"
        className="space-y-6"
        onSubmit={(e) => e.preventDefault()}
      >
        {/* hidden autofill blockers */}
        <input
          type="text"
          name="fake-user"
          autoComplete="username"
          className="hidden"
        />

        <input
          type="password"
          name="fake-pass"
          autoComplete="new-password"
          className="hidden"
        />

        {/* HEADER */}
        <div className="rounded-[30px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200">
                <Users className="h-7 w-7" />
              </div>

              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                  Users Management
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Manage all users, roles, passwords and account access
                </p>
              </div>
            </div>

            <div className="relative w-full max-w-[340px]">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users..."
                autoComplete="off"
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-700 outline-none transition-all focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              />
            </div>
          </div>
        </div>

        {/* TABLE */}
        {/* TABLE */}
        <div className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full table-fixed border-separate border-spacing-0">
              <thead className="bg-slate-50">
                <tr>
                  <th className="w-[42%] border-b border-slate-200 px-8 py-5 text-left text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                    User
                  </th>

                  <th className="w-[18%] border-b border-slate-200 px-8 py-5 text-center text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                    Role
                  </th>

                  <th className="w-[18%] border-b border-slate-200 px-8 py-5 text-center text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                    Status
                  </th>

                  <th className="w-[22%] border-b border-slate-200 px-8 py-5 text-center text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-24 text-center">
                      <div className="flex flex-col items-center gap-3 text-slate-500">
                        <Loader2 className="h-8 w-8 animate-spin" />
                        <span>Loading users...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-24 text-center">
                      <div className="flex flex-col items-center gap-3 text-slate-500">
                        <Users className="h-10 w-10" />
                        <span>No users found</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const styles = getRoleStyles(user.role);

                    return (
                      <tr
                        key={user.id}
                        className="group transition-all duration-200 hover:bg-slate-50/80"
                      >
                        {/* USER */}
                        <td className="border-b border-slate-100 px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div
                              className={`flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl ${styles.iconBg}`}
                            >
                              {styles.icon}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-[17px] font-semibold text-slate-900">
                                {user.name}
                              </p>

                              <p className="mt-1 truncate text-sm text-slate-500">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* ROLE */}
                        <td className="border-b border-slate-100 px-8 py-6 text-center">
                          <span
                            className={`inline-flex items-center justify-center rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${styles.badge}`}
                          >
                            {user.role}
                          </span>
                        </td>

                        {/* STATUS */}
                        <td className="border-b border-slate-100 px-8 py-6 text-center">
                          {user.is_active ? (
                            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 className="h-4 w-4" />
                              Active
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-1.5 text-xs font-semibold text-rose-700">
                              <AlertCircle className="h-4 w-4" />
                              Inactive
                            </div>
                          )}
                        </td>

                        {/* ACTIONS */}
                        <td className="border-b border-slate-100 px-8 py-6">
                          <div className="flex items-center justify-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEdit(user)}
                              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-100"
                            >
                              <Edit3 className="h-4 w-4" />
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggle(user)}
                              className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-all ${
                                user.is_active
                                  ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                                  : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                              }`}
                            >
                              <Power className="h-4 w-4" />

                              {user.is_active ? "Deactivate" : "Activate"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </form>

      {/* EDIT MODAL */}
      {editOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[560px] rounded-[30px] border border-slate-200 bg-white shadow-2xl">
            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Edit User</h2>

                <p className="mt-1 text-sm text-slate-500">
                  Update user details and password
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 text-slate-500 transition hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* BODY */}
            <div className="space-y-5 p-6">
              {/* NAME */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition-all focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              {/* EMAIL */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email
                </label>

                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition-all focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                />
              </div>

              {/* ROLE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Role
                </label>

                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      role: e.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition-all focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                >
                  <option value="admin">Admin</option>
                  <option value="techsales">TechSales</option>
                  <option value="department">Department</option>
                </select>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  New Password
                </label>

                <div className="flex h-12 items-center rounded-2xl border border-slate-200 bg-slate-50 px-4 transition-all focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    placeholder="Leave empty to keep existing password"
                    className="h-full w-full bg-transparent text-sm outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-slate-400 transition hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* BUTTONS */}
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="h-12 rounded-2xl border border-slate-200 px-5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:opacity-95 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
