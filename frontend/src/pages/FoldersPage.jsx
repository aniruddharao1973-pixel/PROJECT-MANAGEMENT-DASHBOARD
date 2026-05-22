// // src/pages/FoldersPage.jsx
// import React, { useEffect, useState } from "react";
// import { useParams, useNavigate, useLocation } from "react-router-dom";
// import { useFoldersApi } from "../api/foldersApi";
// import { useProjectsApi } from "../api/projectsApi";
// import { useAdminApi } from "../api/adminApi";
// import { useAuth } from "../hooks/useAuth";
// import FolderCard from "../components/FolderCard";
// import { Link } from "react-router-dom";
// import ConfirmDeleteModal from "../components/modals/ConfirmFolderDeleteModal";
// import { toast } from "react-toastify";
// import { useBreadcrumb } from "../context/BreadcrumbContext";

// import CreateFolderModal from "../components/modals/CreateFolderModal";

// import {
//   Folder,
//   FolderOpen,
//   FolderPlus,
//   Home,
//   ChevronRight,
//   Building2,
//   Briefcase,
//   LayoutGrid,
//   Loader2,
//   FileQuestion,
//   Sparkles,
//   ArrowLeft,
//   Search,
//   Grid3X3,
//   List,
//   RefreshCw,
//   FolderTree,
//   Shield,
//   Eye,
//   Trash2,
// } from "lucide-react";

// const FoldersPage = () => {
//   const { projectId, folderId } = useParams();
//   const navigate = useNavigate();

//   const location = useLocation();
//   const isTeamsRoute = location.pathname.startsWith("/teams");
//   const basePath = isTeamsRoute ? "/teams/projects" : "/projects";
//   const [departmentId, setDepartmentId] = useState(null);
//   const [departmentName, setDepartmentName] = useState("");

//   const { user } = useAuth();

//   const isCustomerLike =
//     user.role === "customer" || user.role === "collaborator";

//   const { setBreadcrumb } = useBreadcrumb();

//   const {
//     getFoldersByProject,
//     getSubFolders,
//     createFolder,
//     createSubFolder,
//     deleteFolder,
//   } = useFoldersApi();
//   const { getProjectById } = useProjectsApi();
//   const { getCustomer } = useAdminApi();

//   const [folders, setFolders] = useState([]);
//   const [loading, setLoading] = useState(true);

//   const [customerName, setCustomerName] = useState("");
//   const [projectName, setProjectName] = useState("");

//   const [companyId, setCompanyId] = useState(null);
//   const [isMobile, setIsMobile] = useState(false);

//   const [showCreateModal, setShowCreateModal] = useState(false);
//   const [deletingId, setDeletingId] = useState(null);
//   const [hoveredFolder, setHoveredFolder] = useState(null);
//   const [viewMode, setViewMode] = useState("grid"); // "grid" | "list"
//   const [searchTerm, setSearchTerm] = useState("");

//   const [deleteTarget, setDeleteTarget] = useState(null);

//   const handleCreateFolder = async (data) => {
//     try {
//       await createFolder({
//         project_id: projectId,
//         ...data,
//       });

//       toast.success("Folder created successfully", {
//         position: "top-center",
//         autoClose: 3000,
//       });

//       await loadFolders();
//       setShowCreateModal(false);
//     } catch (err) {
//       console.error("Create folder failed", err);
//       toast.error("Failed to create folder");
//     }
//   };

//   const handleCreateSubFolder = async (data) => {
//     try {
//       await createSubFolder(folderId, {
//         project_id: projectId,
//         ...data,
//       });

//       toast.success("Sub-folder created successfully", {
//         position: "top-center",
//         autoClose: 3000,
//       });

//       await loadFolders();
//       setShowCreateModal(false);
//     } catch (err) {
//       console.error("Create sub-folder failed", err);
//       toast.error("Failed to create sub-folder");
//     }
//   };

//   const handleDeleteFolder = (folder, e) => {
//     e.stopPropagation();
//     setDeleteTarget(folder);
//   };

//   const confirmDeleteFolder = async () => {
//     if (!deleteTarget) return;

//     try {
//       setDeletingId(deleteTarget.id);
//       await deleteFolder(deleteTarget.id);

//       toast.success(`"${deleteTarget.name}" moved to Recycle Bin`, {
//         position: "top-center",
//         autoClose: 3000,
//       });

//       await loadFolders();
//     } catch (err) {
//       console.error("Delete folder failed", err);
//       toast.error("Failed to delete folder. Please try again.");
//     } finally {
//       setDeletingId(null);
//       setDeleteTarget(null);
//     }
//   };

//   const loadFolders = async () => {
//     try {
//       // console.log("📂 Loading folders", {
//       //   projectId,
//       //   folderId,
//       //   role: user.role,
//       //   isTeamsRoute,
//       // });

//       let res;

//       if (folderId) {
//         console.log("➡️ Loading subfolders for", folderId);
//         res = await getSubFolders(folderId);
//       } else {
//         // console.log("➡️ Loading root folders for project", projectId);
//         res = await getFoldersByProject(projectId);
//       }

//       // console.log("📂 Folders API response:", res.data);
//       setFolders(res.data || []);
//     } catch (err) {
//       console.error("❌ Error loading folders:", err);
//       setFolders([]);
//     }
//   };

//   const loadProjectAndCustomer = async () => {
//     try {
//       const pRes = await getProjectById(projectId);
//       const project = pRes.data;

//       // --------------------
//       // Project basics
//       // --------------------
//       setProjectName(project.name);
//       setCompanyId(project.company_id);

//       // --------------------
//       // Teams hierarchy extension (NO new API)
//       // --------------------
//       if (isTeamsRoute && project.department_id) {
//         setDepartmentId(project.department_id);
//         setDepartmentName(project.department_name || "Department");
//       }

//       // --------------------
//       // Customer resolution (existing behavior)
//       // --------------------
//       let resolvedCustomerName = "";

//       if (user.role === "admin" || user.role === "techsales") {
//         if (project.company_id) {
//           const cRes = await getCustomer(project.company_id);
//           if (cRes.data?.company) {
//             resolvedCustomerName = cRes.data.company.name;
//             setCustomerName(resolvedCustomerName);
//           }
//         }
//       } else {
//         if (project.company_name) {
//           resolvedCustomerName = project.company_name;
//           setCustomerName(resolvedCustomerName);
//         }
//       }
//     } catch (err) {
//       console.error("Error loading project/customer:", err);
//     }
//   };

//   useEffect(() => {
//     let mounted = true;

//     (async () => {
//       await Promise.all([loadFolders(), loadProjectAndCustomer()]);
//       if (mounted) setLoading(false);
//     })();

//     return () => {
//       mounted = false;
//     };
//   }, [projectId, folderId]);

//   useEffect(() => {
//     if (!projectName) return;

//     // =====================
//     // TEAMS FLOW (FINAL FIX)
//     // =====================
//     if (isTeamsRoute) {
//       const crumbs = [
//         { label: "Teams", to: "/teams" },
//         { label: "Departments", to: "/teams/departments" },
//       ];

//       // ⛔ Do NOT render link until departmentId exists
//       if (departmentId) {
//         crumbs.push({
//           label: "Department Projects",
//           to: `/teams/departments/${departmentId}/projects`,
//           state: { departmentId }, // ✅ IMPORTANT
//         });
//       } else {
//         crumbs.push({
//           label: "Department Projects",
//         });
//       }

//       crumbs.push({
//         label: projectName, // active
//       });

//       setBreadcrumb(crumbs);
//       return;
//     }

//     // =====================
//     // NON-TEAMS FLOW (UNCHANGED)
//     // =====================
//     const crumbs = [{ label: "Projects", to: "/projects" }];

//     if (
//       (user.role === "admin" || user.role === "techsales") &&
//       customerName &&
//       companyId
//     ) {
//       crumbs.push({
//         label: customerName,
//         to: `/admin/company/${companyId}`,
//       });
//     }

//     crumbs.push({
//       label: projectName,
//       // no "to" → renders as plain text (unclickable)
//     });

//     setBreadcrumb(crumbs);
//   }, [
//     isTeamsRoute,
//     projectName,
//     projectId,
//     departmentId,
//     customerName,
//     companyId,
//     user.role,
//   ]);

//   useEffect(() => {
//     const handleResize = () => {
//       const mobile = window.innerWidth < 640;
//       setIsMobile(mobile);
//       setViewMode(mobile ? "list" : "grid");
//     };

//     handleResize();
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   // -------------------------------
//   // LOADING UI
//   // -------------------------------
//   if (loading) {
//     return (
//       <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 flex items-center justify-center p-3 sm:p-6">
//         <div className="text-center space-y-4 sm:space-y-6">
//           {/* Animated Loader */}
//           <div className="relative inline-flex items-center justify-center">
//             {/* Outer pulsing ring */}
//             <div className="absolute w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 opacity-20 animate-ping"></div>

//             {/* Middle ring */}
//             <div className="absolute w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 rounded-full border-4 border-indigo-200 animate-pulse"></div>

//             {/* Main loader */}
//             <div className="relative w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-indigo-700 flex items-center justify-center shadow-xl shadow-indigo-500/30">
//               <Building2 className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 text-white animate-pulse" />
//             </div>

//             {/* Spinning outer ring */}
//             <div className="absolute w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full border-4 border-transparent border-t-blue-500 border-r-indigo-600 animate-spin"></div>
//           </div>

//           {/* Text */}
//           <div className="space-y-1 sm:space-y-2">
//             <h2 className="text-lg sm:text-xl lg:text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
//               Loading Folders
//             </h2>
//             <p className="text-xs sm:text-sm lg:text-base text-gray-500">
//               Please wait we are about to Fetch Folder details and Files...
//             </p>
//           </div>

//           {/* Loading dots */}
//           <div className="flex justify-center items-center gap-1 sm:gap-1.5">
//             {[0, 1, 2].map((i) => (
//               <div
//                 key={i}
//                 className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 animate-bounce"
//                 style={{ animationDelay: `${i * 150}ms` }}
//               />
//             ))}
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // const handleFolderClick = (folder) => {
//   //   navigate(`/projects/${projectId}/folders/${folder.id}`);
//   // };

//   const handleFolderClick = (folder) => {
//     // console.log("📁 Folder clicked:", {
//     //   folderId: folder.id,
//     //   projectId,
//     //   basePath,
//     //   role: user.role,
//     // });

//     navigate(`${basePath}/${projectId}/folders/${folder.id}`);
//   };

//   return (
//     <>
//       <div
//         className="
//   w-full
//   bg-gradient-to-br from-slate-50 via-indigo-50/20 to-purple-50/30
//   p-4 sm:p-6 md:p-8 lg:p-8
//   lg:-mt-10
// "
//       >
//         <div className="max-w-8xl mx-auto space-y-6 sm:space-y-8">
//           {/* ==================== BREADCRUMB NAVIGATION ==================== */}

//           {/* ==================== PAGE HEADER ==================== */}
//           <header className="relative bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
//             {/* Decorative gradient bar */}
//             <div className="absolute inset-y-0 left-0 w-1.5 sm:w-2 bg-gradient-to-b from-blue-500 via-indigo-500 to-blue-600"></div>

//             {/* Background decoration */}
//             <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-blue-100/50 to-indigo-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

//             <div className="relative px-4 sm:px-5 md:px-6 py-6 sm:py-8">
//               <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
//                 {/* Title Section */}
//                 <div className="flex items-start sm:items-center gap-4 sm:gap-5">
//                   {/* Folder Icon */}
//                   <div className="p-2.5 sm:p-3 bg-gradient-to-br from-blue-500 via-indigo-500 to-blue-600 rounded-xl shadow-lg shadow-blue-500/30">
//                     <Folder className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
//                   </div>

//                   {/* Text */}
//                   <div>
//                     <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
//                       {projectName}
//                     </h1>

//                     <p className="mt-1 text-sm text-gray-600 flex items-center gap-2">
//                       <Eye className="w-4 h-4" />
//                       Browse and manage project folders
//                     </p>
//                   </div>
//                 </div>

//                 {/* Stats / Info Badges */}
//                 <div className="flex flex-wrap items-center gap-3">
//                   {/* Folders Count */}
//                   <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg border border-blue-100">
//                     <LayoutGrid className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
//                     <span className="text-sm sm:text-base font-semibold text-blue-700">
//                       {folders.length}{" "}
//                       {folders.length === 1 ? "Folder" : "Folders"}
//                     </span>
//                   </div>

//                   {/* Back Button (Mobile) */}
//                   <button
//                     onClick={() => {
//                       if (user.role === "admin" || user.role === "techsales") {
//                         if (companyId) {
//                           navigate(`/admin/company/${companyId}`);
//                         } else {
//                           navigate("/admin/customers");
//                         }
//                       } else {
//                         navigate("/projects");
//                       }
//                     }}
//                     className="
//             md:hidden
//             inline-flex items-center gap-2
//             px-4 py-2
//             bg-gray-100 hover:bg-gray-200
//             text-gray-700 font-medium text-sm
//             rounded-xl border border-gray-200
//             transition-all duration-200
//           "
//                   >
//                     <ArrowLeft className="w-4 h-4" />
//                     <span>Back</span>
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </header>

//           {/* ==================== FOLDERS SECTION ==================== */}
//           <section>
//             {/* Section Header */}
//             <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5 sm:mb-6">
//               <div className="flex items-center gap-3">
//                 <div className="p-2 sm:p-2.5 bg-gradient-to-br from-blue-500 via-indigo-500 to-blue-600 rounded-lg sm:rounded-xl shadow-md shadow-blue-500/25">
//                   <Grid3X3 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
//                 </div>
//                 <h2 className="text-lg sm:text-xl font-bold text-gray-800">
//                   All Folders
//                 </h2>
//               </div>

//               {/* MOBILE CTA — BELOW TITLE */}
//               {(user.role === "admin" || user.role === "techsales") && (
//                 <button
//                   onClick={() => setShowCreateModal(true)}
//                   className="
//       sm:hidden
//       w-[140px]

//       inline-flex items-center justify-center gap-2
//       px-4 py-2.5
//       text-sm font-semibold
//       text-white
//       bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700
//       rounded-md
//       shadow-md shadow-blue-500/30
//       hover:from-blue-700 hover:to-blue-800
//       transition-all duration-200
//     "
//                 >
//                   <FolderPlus className="w-4 h-4" />
//                   {folderId ? "New Sub-folder" : "New Folder"}
//                 </button>
//               )}

//               {/* Search */}
//               <div className="w-full sm:flex-1 sm:max-w-sm">
//                 <div className="relative">
//                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//                   <input
//                     type="text"
//                     placeholder="Search folders..."
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     className="
//         w-full
//         pl-9 pr-3 py-2
//         text-sm
//         rounded-lg
//         border border-gray-200
//         bg-white
//         focus:outline-none
//         focus:ring-2 focus:ring-indigo-500/20
//         focus:border-indigo-400
//         placeholder:text-gray-400
//       "
//                   />
//                 </div>
//               </div>

//               <div className="hidden sm:flex items-center gap-3">
//                 {/* Contextual CTA — New Folder */}
//                 {(user.role === "admin" || user.role === "techsales") && (
//                   <button
//                     onClick={() => setShowCreateModal(true)}
//                     className="
//       inline-flex items-center gap-2
//       px-4 py-2
//       text-sm font-semibold
//       text-white
//       bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700
//       rounded-lg
//       shadow-md shadow-blue-500/25
//       hover:shadow-lg hover:shadow-blue-500/40
//       hover:from-blue-500 hover:to-blue-700
//       active:scale-[0.98]
//       transition-all duration-200
//     "
//                   >
//                     <FolderPlus className="w-4 h-4" />
//                     {folderId ? "New Sub-folder" : "New Folder"}
//                   </button>
//                 )}

//                 {/* View Mode Toggle */}
//                 <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
//                   <button
//                     onClick={() => setViewMode("grid")}
//                     className={`p-2 rounded-md transition-all
//         ${
//           viewMode === "grid"
//             ? "bg-white shadow-sm text-indigo-600"
//             : "text-gray-400 hover:text-gray-600"
//         }`}
//                   >
//                     <Grid3X3 className="w-4 h-4" />
//                   </button>

//                   <button
//                     onClick={() => setViewMode("list")}
//                     className={`p-2 rounded-md transition-all
//         ${
//           viewMode === "list"
//             ? "bg-white shadow-sm text-indigo-600"
//             : "text-gray-400 hover:text-gray-600"
//         }`}
//                   >
//                     <List className="w-4 h-4" />
//                   </button>
//                 </div>
//               </div>
//             </div>

//             {folders.length === 0 ? (
//               <div className="bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-gray-100 shadow-lg p-8 sm:p-12 lg:p-16 text-center">
//                 <div className="max-w-md mx-auto">
//                   <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto mb-6 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-3xl flex items-center justify-center">
//                     <FileQuestion className="w-12 h-12 sm:w-14 sm:h-14 text-indigo-400" />
//                   </div>

//                   <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
//                     No Folders Found
//                   </h3>
//                   <p className="text-sm sm:text-base text-gray-500 mb-6">
//                     This project doesn't have any folders yet. Folders will
//                     appear here once created.
//                   </p>
//                 </div>
//               </div>
//             ) : (
//               <div
//                 className={
//                   viewMode === "grid"
//                     ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 lg:gap-5"
//                     : "flex flex-col gap-3 sm:gap-4"
//                 }
//               >
//                 {folders
//                   .filter((f) =>
//                     f.name.toLowerCase().includes(searchTerm.toLowerCase()),
//                   )
//                   .map((folder, index) => (
//                     <div
//                       key={folder.id}
//                       onClick={() => handleFolderClick(folder)}
//                       onMouseEnter={() => setHoveredFolder(folder.id)}
//                       onMouseLeave={() => setHoveredFolder(null)}
//                       className={`group relative cursor-pointer
//   bg-white/80 backdrop-blur-xl
//   rounded-xl sm:rounded-2xl
//   border border-gray-100 hover:border-indigo-200
//   shadow-sm hover:shadow-xl
//   transition-all duration-300
//   overflow-hidden
//   ${
//     viewMode === "list" ? "flex items-center" : "transform hover:-translate-y-1"
//   }
// `}
//                     >
//                       <div
//                         className={`
//               h-1 bg-gradient-to-r
//               ${
//                 index % 5 === 0
//                   ? "from-indigo-500 to-purple-500"
//                   : index % 5 === 1
//                     ? "from-emerald-500 to-teal-500"
//                     : index % 5 === 2
//                       ? "from-amber-500 to-orange-500"
//                       : index % 5 === 3
//                         ? "from-rose-500 to-pink-500"
//                         : "from-cyan-500 to-blue-500"
//               }
//             `}
//                       />

//                       <div className="p-4 sm:p-5">
//                         <div className="flex items-start gap-4">
//                           <div
//                             className={`
//                   flex-shrink-0
//                   w-10 h-10 sm:w-12 sm:h-12

//                   rounded-xl sm:rounded-2xl
//                   flex items-center justify-center
//                   shadow-lg
//                   transition-all duration-300
//                   group-hover:scale-105
//                   bg-gradient-to-br
//                   ${
//                     index % 5 === 0
//                       ? "from-indigo-500 to-purple-600 shadow-indigo-500/30"
//                       : index % 5 === 1
//                         ? "from-emerald-500 to-teal-600 shadow-emerald-500/30"
//                         : index % 5 === 2
//                           ? "from-amber-500 to-orange-600 shadow-amber-500/30"
//                           : index % 5 === 3
//                             ? "from-rose-500 to-pink-600 shadow-rose-500/30"
//                             : "from-cyan-500 to-blue-600 shadow-cyan-500/30"
//                   }
//                 `}
//                           >
//                             <Folder className="w-6 h-6 sm:w-7 sm:h-7 text-white group-hover:hidden" />
//                             <FolderOpen className="w-6 h-6 sm:w-7 sm:h-7 text-white hidden group-hover:block" />
//                           </div>

//                           <div className="flex-1 min-w-0">
//                             <h3
//                               title={folder.name}
//                               className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight group-hover:text-blue-600 transition-all duration-200 truncate"
//                             >
//                               {folder.name}
//                             </h3>

//                             <div className="flex items-center gap-1.5 mt-1.5 text-gray-500">
//                               <Eye className="w-3.5 h-3.5" />
//                               <span className="text-xs sm:text-sm">
//                                 Open Folder
//                               </span>
//                             </div>
//                           </div>
//                           {(user.role === "admin" ||
//                             user.role === "techsales") && (
//                             <div
//                               className="
//       absolute top-3 right-3
//       opacity-0 group-hover:opacity-100
//       transition-opacity duration-200
//     "
//                             >
//                               <button
//                                 onClick={(e) => handleDeleteFolder(folder, e)}
//                                 disabled={deletingId === folder.id}
//                                 className="
//         p-2 bg-red-50 rounded-lg text-red-500
//         hover:bg-red-100 transition-colors
//         disabled:opacity-50 disabled:cursor-not-allowed
//       "
//                                 title="Move to Recycle Bin"
//                               >
//                                 {deletingId === folder.id ? (
//                                   <Loader2 className="w-4 h-4 animate-spin" />
//                                 ) : (
//                                   <Trash2
//                                     className="w-4 h-4"
//                                     strokeWidth={1.5}
//                                   />
//                                 )}
//                               </button>
//                             </div>
//                           )}
//                         </div>

//                         <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
//                           <button
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               if (isCustomerLike && !folder.customer_can_view) {
//                                 toast.warning(
//                                   "You no longer have permission to view documents in this folder.",
//                                 );
//                                 return;
//                               }
//                               navigate(
//                                 `${basePath}/${projectId}/documents/${folder.id}`,
//                               );
//                             }}
//                             className="flex items-center gap-2 text-sm text-indigo-600 hover:underline"
//                           >
//                             <FolderOpen className="w-4 h-4" />
//                             <span>View Documents</span>
//                           </button>

//                           <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//               </div>
//             )}
//           </section>

//           {/* ==================== FOOTER INFO ==================== */}
//           {folders.length > 0 && (
//             <div
//               className="flex justify-center pt-4 pb-16 sm:pb-8"
//               style={{
//                 paddingBottom: "calc(env(safe-area-inset-bottom) + 4rem)",
//               }}
//             >
//               <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-100 shadow-sm">
//                 <Sparkles className="w-4 h-4 text-indigo-500" />
//                 <span className="text-sm text-gray-500">
//                   Showing{" "}
//                   <span className="font-semibold text-indigo-600">
//                     {folders.length}
//                   </span>{" "}
//                   folders in this project
//                 </span>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       <CreateFolderModal
//         open={showCreateModal}
//         onClose={() => setShowCreateModal(false)}
//         isSubfolder={!!folderId}
//         onCreate={folderId ? handleCreateSubFolder : handleCreateFolder}
//       />

//       <ConfirmDeleteModal
//         open={!!deleteTarget}
//         message={`"${deleteTarget?.name}" will be moved to the Recycle Bin. You can restore it later.`}
//         loading={deletingId === deleteTarget?.id}
//         onCancel={() => setDeleteTarget(null)}
//         onConfirm={confirmDeleteFolder}
//       />
//     </>
//   );
// };

// export default FoldersPage;

import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";

import { useFoldersApi } from "../api/foldersApi";
import { useProjectsApi } from "../api/projectsApi";
import { useAdminApi } from "../api/adminApi";

import { useAuth } from "../hooks/useAuth";

import FolderCard from "../components/FolderCard";

import ConfirmDeleteModal from "../components/modals/ConfirmFolderDeleteModal";

import CreateFolderModal from "../components/modals/CreateFolderModal";

import { toast } from "react-toastify";

import { useBreadcrumb } from "../context/BreadcrumbContext";

import {
  Folder,
  FolderOpen,
  FolderPlus,
  ChevronRight,
  Building2,
  LayoutGrid,
  Loader2,
  FileQuestion,
  Sparkles,
  ArrowLeft,
  Search,
  Grid3X3,
  List,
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

  const [showCreateModal, setShowCreateModal] = useState(false);

  const [deletingId, setDeletingId] = useState(null);

  const [viewMode, setViewMode] = useState("grid");

  const [searchTerm, setSearchTerm] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);

  // ================= CREATE FOLDER =================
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

  // ================= CREATE SUB FOLDER =================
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

  // ================= DELETE =================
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

  // ================= LOAD FOLDERS =================
  const loadFolders = async () => {
    try {
      let res;

      if (folderId) {
        res = await getSubFolders(folderId);
      } else {
        res = await getFoldersByProject(projectId);
      }

      setFolders(res.data || []);
    } catch (err) {
      console.error("Error loading folders:", err);

      setFolders([]);
    }
  };

  // ================= LOAD PROJECT =================
  const loadProjectAndCustomer = async () => {
    try {
      const pRes = await getProjectById(projectId);

      const project = pRes.data;

      setProjectName(project.name);

      setCompanyId(project.company_id);

      if (isTeamsRoute && project.department_id) {
        setDepartmentId(project.department_id);

        setDepartmentName(project.department_name || "Department");
      }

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

  // ================= INITIAL LOAD =================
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

  // ================= BREADCRUMB =================
  useEffect(() => {
    if (!projectName) return;

    if (isTeamsRoute) {
      const crumbs = [
        { label: "Teams", to: "/teams" },
        {
          label: "Departments",
          to: "/teams/departments",
        },
      ];

      if (departmentId) {
        crumbs.push({
          label: "Department Projects",
          to: `/teams/departments/${departmentId}/projects`,
          state: { departmentId },
        });
      } else {
        crumbs.push({
          label: "Department Projects",
        });
      }

      crumbs.push({
        label: projectName,
      });

      setBreadcrumb(crumbs);

      return;
    }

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

  // ================= MOBILE VIEW =================
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 640;

      setViewMode(mobile ? "list" : "grid");
    };

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="flex flex-col items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-2xl">
            <Building2 className="h-10 w-10 text-white" />
          </div>

          <div className="mt-6 flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />

            <span className="text-sm font-medium text-slate-600">
              Loading folders...
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ================= FOLDER CLICK =================
  const handleFolderClick = (folder) => {
    navigate(`${basePath}/${projectId}/folders/${folder.id}`);
  };

  return (
    <>
      <div className="min-h-screen bg-slate-50 px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
        <div className="mx-auto flex w-full max-w-[1700px] flex-col gap-6">
          {/* ================= HEADER ================= */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            {/* Accent */}
            <div className="h-1 w-full bg-gradient-to-r from-blue-600 to-indigo-600" />

            <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between md:p-7">
              {/* Left */}
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg">
                  <Folder className="h-7 w-7 text-white" />
                </div>

                <div>
                  <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    Folder Workspace
                  </div>

                  <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                    {projectName}
                  </h1>

                  <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <Eye className="h-4 w-4" />
                    Browse and manage project folders
                  </p>
                </div>
              </div>

              {/* Right */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-center">
                  <div className="text-2xl font-bold text-slate-900">
                    {folders.length}
                  </div>

                  <div className="text-xs font-medium text-slate-500">
                    Folders
                  </div>
                </div>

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
                  className="
                    inline-flex
                    items-center
                    gap-2
                    rounded-2xl
                    border
                    border-slate-200
                    bg-white
                    px-4
                    py-3
                    text-sm
                    font-semibold
                    text-slate-700
                    shadow-sm
                    transition-all
                    hover:bg-slate-100
                  "
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
              </div>
            </div>
          </div>

          {/* ================= TOOLBAR ================= */}
          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              {/* Left */}
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <LayoutGrid className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    All Folders
                  </h2>

                  <p className="text-sm text-slate-500">
                    Manage folder structure and files
                  </p>
                </div>
              </div>

              {/* Right */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {/* Search */}
                <div className="relative min-w-[260px]">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    type="text"
                    placeholder="Search folders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="
                      h-11
                      w-full
                      rounded-2xl
                      border
                      border-slate-200
                      bg-white
                      pl-10
                      pr-4
                      text-sm
                      outline-none
                      transition-all
                      focus:border-indigo-400
                      focus:ring-4
                      focus:ring-indigo-100
                    "
                  />
                </div>

                {/* Create */}
                {(user.role === "admin" || user.role === "techsales") && (
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="
                      inline-flex
                      items-center
                      justify-center
                      gap-2
                      rounded-2xl
                      bg-gradient-to-r
                      from-blue-600
                      to-indigo-600
                      px-5
                      py-3
                      text-sm
                      font-semibold
                      text-white
                      shadow-lg
                      shadow-indigo-500/20
                      transition-all
                      hover:-translate-y-0.5
                      hover:shadow-xl
                    "
                  >
                    <FolderPlus className="h-4 w-4" />

                    {folderId ? "New Sub-folder" : "New Folder"}
                  </button>
                )}

                {/* View Toggle */}
                <div className="flex items-center rounded-2xl border border-slate-200 bg-slate-100 p-1">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`rounded-xl p-2 transition-all ${
                      viewMode === "grid"
                        ? "bg-white text-indigo-600 shadow-sm"
                        : "text-slate-500"
                    }`}
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => setViewMode("list")}
                    className={`rounded-xl p-2 transition-all ${
                      viewMode === "list"
                        ? "bg-white text-indigo-600 shadow-sm"
                        : "text-slate-500"
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ================= EMPTY ================= */}
          {folders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-24 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-slate-100">
                <FileQuestion className="h-12 w-12 text-slate-400" />
              </div>

              <h3 className="mt-6 text-2xl font-bold text-slate-800">
                No folders found
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                This project currently does not have any folders.
              </p>
            </div>
          ) : (
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3"
                  : "flex flex-col gap-4"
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
                    className={`
                      group
                      relative
                      cursor-pointer
                      overflow-hidden
                      rounded-3xl
                      border
                      border-slate-200
                      bg-white
                      shadow-sm
                      transition-all
                      duration-300
                      hover:-translate-y-1
                      hover:shadow-xl
                    `}
                  >
                    {/* Accent */}
                    <div
                      className={`
                        h-1
                        ${
                          index % 5 === 0
                            ? "bg-gradient-to-r from-indigo-500 to-purple-500"
                            : index % 5 === 1
                              ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                              : index % 5 === 2
                                ? "bg-gradient-to-r from-amber-500 to-orange-500"
                                : index % 5 === 3
                                  ? "bg-gradient-to-r from-rose-500 to-pink-500"
                                  : "bg-gradient-to-r from-cyan-500 to-blue-500"
                        }
                      `}
                    />

                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        {/* Icon */}
                        <div
                          className={`
                            flex
                            h-14
                            w-14
                            items-center
                            justify-center
                            rounded-2xl
                            shadow-lg
                            ${
                              index % 5 === 0
                                ? "bg-gradient-to-br from-indigo-500 to-purple-600"
                                : index % 5 === 1
                                  ? "bg-gradient-to-br from-emerald-500 to-teal-600"
                                  : index % 5 === 2
                                    ? "bg-gradient-to-br from-amber-500 to-orange-600"
                                    : index % 5 === 3
                                      ? "bg-gradient-to-br from-rose-500 to-pink-600"
                                      : "bg-gradient-to-br from-cyan-500 to-blue-600"
                            }
                          `}
                        >
                          <Folder className="h-7 w-7 text-white group-hover:hidden" />

                          <FolderOpen className="hidden h-7 w-7 text-white group-hover:block" />
                        </div>

                        {/* Content */}
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-xl font-bold text-slate-900 transition-colors duration-300 group-hover:text-indigo-600">
                            {folder.name}
                          </h3>

                          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                            <Eye className="h-4 w-4" />
                            Open Folder
                          </div>
                        </div>

                        {/* Delete */}
                        {(user.role === "admin" ||
                          user.role === "techsales") && (
                          <button
                            onClick={(e) => handleDeleteFolder(folder, e)}
                            disabled={deletingId === folder.id}
                            className="
                              opacity-0
                              transition-all
                              duration-200
                              group-hover:opacity-100
                              rounded-xl
                              bg-red-50
                              p-2
                              text-red-500
                              hover:bg-red-100
                              disabled:opacity-50
                            "
                          >
                            {deletingId === folder.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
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
                          className="
                            flex
                            items-center
                            gap-2
                            text-sm
                            font-medium
                            text-indigo-600
                            hover:underline
                          "
                        >
                          <FolderOpen className="h-4 w-4" />
                          View Documents
                        </button>

                        <ChevronRight className="h-5 w-5 text-slate-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-indigo-600" />
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* ================= FOOTER ================= */}
          {folders.length > 0 && (
            <div className="flex justify-center pb-12 pt-2">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
                <Sparkles className="h-4 w-4 text-indigo-500" />

                <span className="text-sm text-slate-500">
                  Showing{" "}
                  <span className="font-semibold text-indigo-600">
                    {folders.length}
                  </span>{" "}
                  folders
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= MODALS ================= */}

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
