// src/pages/FoldersPage.jsx
import React, { useEffect, useState } from "react";
import PageLoader from "../components/PageLoader";
import { useAutoSync } from "../socket/AutoRefreshSocket";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useFoldersApi } from "../api/foldersApi";
import { useProjectsApi } from "../api/projectsApi";
import { useAdminApi } from "../api/adminApi";
import { useAuth } from "../hooks/useAuth";
import FolderCard from "../components/FolderCard";
import { Link } from "react-router-dom";
import ConfirmDeleteModal from "../components/modals/ConfirmFolderDeleteModal";
import { toast } from "react-toastify";
import { useBreadcrumb } from "../context/BreadcrumbContext";

import CreateFolderModal from "../components/modals/CreateFolderModal";

import {
  Folder,
  FolderOpen,
  FolderPlus,
  Home,
  ChevronRight,
  Building2,
  Briefcase,
  LayoutGrid,
  Loader2,
  FileQuestion,
  Sparkles,
  ArrowLeft,
  Search,
  Grid3X3,
  List,
  RefreshCw,
  FolderTree,
  Shield,
  Eye,
  Trash2,
} from "lucide-react";

const FoldersPage = () => {
  const { projectId, folderId } = useParams();
  const navigate = useNavigate();

  const location = useLocation();
  const isTeamsRoute = location.pathname.startsWith("/teams");
  const basePath = isTeamsRoute ? "/teams/projects" : "/projects";
  const [departmentId, setDepartmentId] = useState(null);
  const [departmentName, setDepartmentName] = useState("");

  const { user } = useAuth();

  const isCustomerLike =
    user.role === "customer" || user.role === "collaborator";

  const { setBreadcrumb } = useBreadcrumb();

  const {
    getFoldersByProject,
    getSubFolders,
    createFolder,
    createSubFolder,
    deleteFolder,
  } = useFoldersApi();
  const { getProjectById } = useProjectsApi();
  const { getCustomer } = useAdminApi();

  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [customerName, setCustomerName] = useState("");
  const [projectName, setProjectName] = useState("");

  const [companyId, setCompanyId] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [hoveredFolder, setHoveredFolder] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"
  const [searchTerm, setSearchTerm] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleCreateFolder = async (data) => {
    try {
      await createFolder({
        project_id: projectId,
        ...data,
      });

      toast.success("Folder created successfully", {
        position: "top-center",
        autoClose: 3000,
      });

      await loadFolders();
      setShowCreateModal(false);
    } catch (err) {
      console.error("Create folder failed", err);
      toast.error("Failed to create folder");
    }
  };

  const handleCreateSubFolder = async (data) => {
    try {
      await createSubFolder(folderId, {
        project_id: projectId,
        ...data,
      });

      toast.success("Sub-folder created successfully", {
        position: "top-center",
        autoClose: 3000,
      });

      await loadFolders();
      setShowCreateModal(false);
    } catch (err) {
      console.error("Create sub-folder failed", err);
      toast.error("Failed to create sub-folder");
    }
  };

  const handleDeleteFolder = (folder, e) => {
    e.stopPropagation();
    setDeleteTarget(folder);
  };

  const confirmDeleteFolder = async () => {
    if (!deleteTarget) return;

    try {
      setDeletingId(deleteTarget.id);
      await deleteFolder(deleteTarget.id);

      toast.success(`"${deleteTarget.name}" moved to Recycle Bin`, {
        position: "top-center",
        autoClose: 3000,
      });

      await loadFolders();
    } catch (err) {
      console.error("Delete folder failed", err);
      toast.error("Failed to delete folder. Please try again.");
    } finally {
      setDeletingId(null);
      setDeleteTarget(null);
    }
  };

  const loadFolders = async () => {
    try {
      // console.log("📂 Loading folders", {
      //   projectId,
      //   folderId,
      //   role: user.role,
      //   isTeamsRoute,
      // });

      let res;

      if (folderId) {
        console.log("➡️ Loading subfolders for", folderId);
        res = await getSubFolders(folderId);
      } else {
        // console.log("➡️ Loading root folders for project", projectId);
        res = await getFoldersByProject(projectId);
      }

      // console.log("📂 Folders API response:", res.data);
      setFolders(res.data || []);
    } catch (err) {
      console.error("❌ Error loading folders:", err);
      setFolders([]);
    }
  };

  useAutoSync(["folders", "documents"], () => {
    loadFolders();
  });

  const loadProjectAndCustomer = async () => {
    try {
      const pRes = await getProjectById(projectId);
      const project = pRes.data;

      // --------------------
      // Project basics
      // --------------------
      setProjectName(project.name);
      setCompanyId(project.company_id);

      // --------------------
      // Teams hierarchy extension (NO new API)
      // --------------------
      if (isTeamsRoute && project.department_id) {
        setDepartmentId(project.department_id);
        setDepartmentName(project.department_name || "Department");
      }

      // --------------------
      // Customer resolution (existing behavior)
      // --------------------
      let resolvedCustomerName = "";

      if (user.role === "admin" || user.role === "techsales") {
        if (project.company_id) {
          const cRes = await getCustomer(project.company_id);
          if (cRes.data?.company) {
            resolvedCustomerName = cRes.data.company.name;
            setCustomerName(resolvedCustomerName);
          }
        }
      } else {
        if (project.company_name) {
          resolvedCustomerName = project.company_name;
          setCustomerName(resolvedCustomerName);
        }
      }
    } catch (err) {
      console.error("Error loading project/customer:", err);
    }
  };

  useEffect(() => {
    let mounted = true;

    (async () => {
      await Promise.all([loadFolders(), loadProjectAndCustomer()]);
      if (mounted) setLoading(false);
    })();

    return () => {
      mounted = false;
    };
  }, [projectId, folderId]);

  useEffect(() => {
    if (!projectName) return;

    // =====================
    // TEAMS FLOW (FINAL FIX)
    // =====================
    if (isTeamsRoute) {
      const crumbs = [
        { label: "Teams", to: "/teams" },
        { label: "Departments", to: "/teams/departments" },
      ];

      // ⛔ Do NOT render link until departmentId exists
      if (departmentId) {
        crumbs.push({
          label: "Department Projects",
          to: `/teams/departments/${departmentId}/projects`,
          state: { departmentId }, // ✅ IMPORTANT
        });
      } else {
        crumbs.push({
          label: "Department Projects",
        });
      }

      crumbs.push({
        label: projectName, // active
      });

      setBreadcrumb(crumbs);
      return;
    }

    // =====================
    // NON-TEAMS FLOW (UNCHANGED)
    // =====================
    const crumbs = [{ label: "Projects", to: "/projects" }];

    if (
      (user.role === "admin" || user.role === "techsales") &&
      customerName &&
      companyId
    ) {
      crumbs.push({
        label: customerName,
        to: `/admin/company/${companyId}`,
      });
    }

    crumbs.push({
      label: projectName,
      // no "to" → renders as plain text (unclickable)
    });

    setBreadcrumb(crumbs);
  }, [
    isTeamsRoute,
    projectName,
    projectId,
    departmentId,
    customerName,
    companyId,
    user.role,
  ]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 640;
      setIsMobile(mobile);
      setViewMode(mobile ? "list" : "grid");
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // -------------------------------
  // LOADING UI
  // -------------------------------
  if (loading) {
    return <PageLoader variant="grid" label="Loading folders..." />;
  }

  // const handleFolderClick = (folder) => {
  //   navigate(`/projects/${projectId}/folders/${folder.id}`);
  // };

  const handleFolderClick = (folder) => {
    // console.log("📁 Folder clicked:", {
    //   folderId: folder.id,
    //   projectId,
    //   basePath,
    //   role: user.role,
    // });

    navigate(`${basePath}/${projectId}/folders/${folder.id}`);
  };

  return (
    <>
      <div className="w-full space-y-6">
        <div className="w-full space-y-6">
          {/* ==================== PAGE HEADER ==================== */}
          <header className="pb-6 border-b border-slate-200">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
              {/* Title Section */}
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-white text-indigo-600 border border-slate-200 flex items-center justify-center shrink-0 shadow-xs">
                  <Folder className="w-5 h-5" />
                </div>

                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className="page-heading">{projectName}</h1>
                    <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Active
                    </span>
                  </div>
                  <p className="mt-1 text-[14.5px] text-slate-500">
                    Browse and manage project folders and documents
                  </p>
                </div>
              </div>

              {/* Right Meta & Mobile Back */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-[13.5px] font-semibold text-slate-700 shadow-xs">
                  <Folder className="w-4 h-4 text-indigo-600" />
                  {folders.length}{" "}
                  {folders.length === 1 ? "Folder" : "Folders"}
                </span>

                {/* Back Button (Mobile) */}
                <button
                  onClick={() => {
                    if (user.role === "admin" || user.role === "techsales") {
                      if (companyId) {
                        navigate(`/admin/company/${companyId}`);
                      } else {
                        navigate("/admin/customers");
                      }
                    } else {
                      navigate("/projects");
                    }
                  }}
                  className="md:hidden btn-secondary py-2 px-3.5 text-[13.5px]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              </div>
            </div>
          </header>

          {/* ==================== FOLDERS SECTION ==================== */}
          <section>
            {/* Section Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5 sm:mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 sm:p-2.5 bg-gradient-to-br from-blue-500 via-indigo-500 to-blue-600 rounded-lg sm:rounded-xl shadow-md shadow-blue-500/25">
                  <Grid3X3 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-800">
                  All Folders
                </h2>
              </div>

              {/* MOBILE CTA — BELOW TITLE */}
              {(user.role === "admin" || user.role === "techsales") && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="
      sm:hidden
      w-[140px]

      inline-flex items-center justify-center gap-2
      px-4 py-2.5
      text-sm font-semibold
      text-white
      bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700
      rounded-md
      shadow-md shadow-blue-500/30
      hover:from-blue-700 hover:to-blue-800
      transition-all duration-200
    "
                >
                  <FolderPlus className="w-4 h-4" />
                  {folderId ? "New Sub-folder" : "New Folder"}
                </button>
              )}

              {/* Search */}
              <div className="w-full sm:flex-1 sm:max-w-sm">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search folders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="
        w-full
        pl-9 pr-3 py-2
        text-sm
        rounded-lg
        border border-gray-200
        bg-white
        focus:outline-none
        focus:ring-2 focus:ring-indigo-500/20
        focus:border-indigo-400
        placeholder:text-gray-400
      "
                  />
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-3">
                {/* Contextual CTA — New Folder */}
                {(user.role === "admin" || user.role === "techsales") && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="
      inline-flex items-center gap-2
      px-4 py-2
      text-sm font-semibold
      text-white
      bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700
      rounded-lg
      shadow-md shadow-blue-500/25
      hover:shadow-lg hover:shadow-blue-500/40
      hover:from-blue-500 hover:to-blue-700
      active:scale-[0.98]
      transition-all duration-200
    "
                  >
                    <FolderPlus className="w-4 h-4" />
                    {folderId ? "New Sub-folder" : "New Folder"}
                  </button>
                )}

                {/* View Mode Toggle */}
                <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-md transition-all
        ${
          viewMode === "grid"
            ? "bg-white shadow-sm text-indigo-600"
            : "text-gray-400 hover:text-gray-600"
        }`}
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 rounded-md transition-all
        ${
          viewMode === "list"
            ? "bg-white shadow-sm text-indigo-600"
            : "text-gray-400 hover:text-gray-600"
        }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {folders.length === 0 ? (
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-gray-100 shadow-lg p-8 sm:p-12 lg:p-16 text-center">
                <div className="max-w-md mx-auto">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-6 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-3xl flex items-center justify-center">
                    <FileQuestion className="w-12 h-12 sm:w-14 sm:h-14 text-indigo-400" />
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                    No Folders Found
                  </h3>
                  <p className="text-sm sm:text-base text-gray-500 mb-6">
                    This project doesn't have any folders yet. Folders will
                    appear here once created.
                  </p>
                </div>
              </div>
            ) : (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 lg:gap-5"
                    : "flex flex-col gap-3 sm:gap-4"
                }
              >
                {folders
                  .filter((f) =>
                    f.name.toLowerCase().includes(searchTerm.toLowerCase()),
                  )
                  .map((folder, index) => (
                    <div
                      key={folder.id}
                      onClick={() => handleFolderClick(folder)}
                      onMouseEnter={() => setHoveredFolder(folder.id)}
                      onMouseLeave={() => setHoveredFolder(null)}
                      className={`group relative cursor-pointer
  bg-white/80 backdrop-blur-xl
  rounded-xl sm:rounded-2xl
  border border-gray-100 hover:border-indigo-200
  shadow-sm hover:shadow-xl
  transition-all duration-300
  overflow-hidden
  ${
    viewMode === "list" ? "flex items-center" : "transform hover:-translate-y-1"
  }
`}
                    >
                      <div
                        className={`
              h-1 bg-gradient-to-r
              ${
                index % 5 === 0
                  ? "from-indigo-500 to-purple-500"
                  : index % 5 === 1
                    ? "from-emerald-500 to-teal-500"
                    : index % 5 === 2
                      ? "from-amber-500 to-orange-500"
                      : index % 5 === 3
                        ? "from-rose-500 to-pink-500"
                        : "from-cyan-500 to-blue-500"
              }
            `}
                      />

                      <div className="p-4 sm:p-5">
                        <div className="flex items-start gap-4">
                          <div
                            className={`
                  flex-shrink-0
                  w-10 h-10 sm:w-12 sm:h-12

                  rounded-xl sm:rounded-2xl
                  flex items-center justify-center
                  shadow-lg
                  transition-all duration-300
                  group-hover:scale-105
                  bg-gradient-to-br
                  ${
                    index % 5 === 0
                      ? "from-indigo-500 to-purple-600 shadow-indigo-500/30"
                      : index % 5 === 1
                        ? "from-emerald-500 to-teal-600 shadow-emerald-500/30"
                        : index % 5 === 2
                          ? "from-amber-500 to-orange-600 shadow-amber-500/30"
                          : index % 5 === 3
                            ? "from-rose-500 to-pink-600 shadow-rose-500/30"
                            : "from-cyan-500 to-blue-600 shadow-cyan-500/30"
                  }
                `}
                          >
                            <Folder className="w-6 h-6 sm:w-7 sm:h-7 text-white group-hover:hidden" />
                            <FolderOpen className="w-6 h-6 sm:w-7 sm:h-7 text-white hidden group-hover:block" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <h3
                              title={folder.name}
                              className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight group-hover:text-blue-600 transition-all duration-200 truncate"
                            >
                              {folder.name}
                            </h3>

                            <div className="flex items-center gap-1.5 mt-1.5 text-gray-500">
                              <Eye className="w-3.5 h-3.5" />
                              <span className="text-xs sm:text-sm">
                                Open Folder
                              </span>
                            </div>
                          </div>
                          {(user.role === "admin" ||
                            user.role === "techsales") && (
                            <div
                              className="
      absolute top-3 right-3
      opacity-0 group-hover:opacity-100
      transition-opacity duration-200
    "
                            >
                              <button
                                onClick={(e) => handleDeleteFolder(folder, e)}
                                disabled={deletingId === folder.id}
                                className="
        p-2 bg-red-50 rounded-lg text-red-500
        hover:bg-red-100 transition-colors
        disabled:opacity-50 disabled:cursor-not-allowed
      "
                                title="Move to Recycle Bin"
                              >
                                {deletingId === folder.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Trash2
                                    className="w-4 h-4"
                                    strokeWidth={1.5}
                                  />
                                )}
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isCustomerLike && !folder.customer_can_view) {
                                toast.warning(
                                  "You no longer have permission to view documents in this folder.",
                                );
                                return;
                              }
                              navigate(
                                `${basePath}/${projectId}/documents/${folder.id}`,
                              );
                            }}
                            className="flex items-center gap-2 text-sm text-indigo-600 hover:underline"
                          >
                            <FolderOpen className="w-4 h-4" />
                            <span>View Documents</span>
                          </button>

                          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </section>

          {/* ==================== FOOTER INFO ==================== */}
          {folders.length > 0 && (
            <div
              className="flex justify-center pt-4 pb-16 sm:pb-8"
              style={{
                paddingBottom: "calc(env(safe-area-inset-bottom) + 4rem)",
              }}
            >
              <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-100 shadow-sm">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <span className="text-sm text-gray-500">
                  Showing{" "}
                  <span className="font-semibold text-indigo-600">
                    {folders.length}
                  </span>{" "}
                  folders in this project
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <CreateFolderModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        isSubfolder={!!folderId}
        onCreate={folderId ? handleCreateSubFolder : handleCreateFolder}
      />

      <ConfirmDeleteModal
        open={!!deleteTarget}
        message={`"${deleteTarget?.name}" will be moved to the Recycle Bin. You can restore it later.`}
        loading={deletingId === deleteTarget?.id}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteFolder}
      />
    </>
  );
};

export default FoldersPage;
