// // src/pages/SubFoldersPage.jsx
// import React, { useEffect, useState } from "react";
// import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
// import { useFoldersApi } from "../api/foldersApi";
// import { useAuth } from "../hooks/useAuth";
// import { useBreadcrumb } from "../context/BreadcrumbContext";
// import CreateFolderModal from "../components/modals/CreateFolderModal";
// import ConfirmDeleteModal from "../components/modals/ConfirmFolderDeleteModal";
// import { toast } from "react-toastify";
// import { useProjectsApi } from "../api/projectsApi";
// import { useAdminApi } from "../api/adminApi";

// import {
//   Folder,
//   FolderOpen,
//   ChevronRight,
//   Plus,
//   Trash2,
//   FileText,
//   FolderPlus,
//   Home,
//   ArrowRight,
//   Sparkles,
//   FolderTree,
//   Archive,
//   AlertCircle,
//   Loader2,
//   MoreVertical,
//   Eye,
//   Building2,
// } from "lucide-react";

// const SubFoldersPage = () => {
//   const { projectId, folderId } = useParams();
//   const navigate = useNavigate();
//   const { user } = useAuth();
//   const { setBreadcrumb } = useBreadcrumb();

//   // ===============================
//   // CUSTOMER / COLLABORATOR DOCUMENT COUNT SAFETY
//   // ===============================
//   const isCustomerLike =
//     user.role === "customer" || user.role === "collaborator";

//   const getVisibleDocCount = (sf) => {
//     // internal roles see full count
//     if (!isCustomerLike) return sf.document_count || 0;

//     // customer + collaborator see only approved docs
//     return sf.approved_document_count ?? (sf.document_count || 0);
//   };

//   const { getSubFolders, getFolderById, createSubFolder, deleteFolder } =
//     useFoldersApi();

//   const [subfolders, setSubfolders] = useState([]);
//   const [folderChain, setFolderChain] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [showCreate, setShowCreate] = useState(false);
//   const [deletingId, setDeletingId] = useState(null);
//   const [hoveredFolder, setHoveredFolder] = useState(null);
//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [customerName, setCustomerName] = useState("");
//   const [projectName, setProjectName] = useState("");
//   const [companyId, setCompanyId] = useState(null);
//   const [departmentId, setDepartmentId] = useState(null);
//   const [searchTerm, setSearchTerm] = useState("");

//   const { getProjectById } = useProjectsApi();
//   const { getCustomer } = useAdminApi();
//   const location = useLocation();
//   const isTeamsRoute = location.pathname.startsWith("/teams");
//   const basePath = isTeamsRoute ? "/teams/projects" : "/projects";

//   const isAdminLike = user.role === "admin" || user.role === "techsales";

//   // ==============================
//   // Load Project + Customer (for breadcrumb)
//   // Same logic as FoldersPage
//   // ==============================
//   const loadProjectAndCustomer = async () => {
//     try {
//       const pRes = await getProjectById(projectId);
//       const project = pRes.data;

//       setProjectName(project.name);
//       setCompanyId(project.company_id);

//       // ✅ ADD THIS (CRITICAL)
//       setDepartmentId(project.department_id || null);

//       let resolvedCustomerName = "";

//       if (isAdminLike && project.company_id) {
//         const cRes = await getCustomer(project.company_id);
//         if (cRes.data?.company) {
//           resolvedCustomerName = cRes.data.company.name;
//           setCustomerName(resolvedCustomerName);
//         }
//       } else if (project.company_name) {
//         setCustomerName(project.company_name);
//       }
//     } catch (err) {
//       console.error("Error loading project/customer:", err);
//     }
//   };

//   const loadHierarchy = async () => {
//     let currentId = folderId;
//     const chain = [];

//     while (currentId) {
//       const res = await getFolderById(currentId);
//       if (!res.data) break;

//       // // 🚨 Block customer from non-visible folders
//       // if (user.role === "customer" && res.data.customer_can_view === false) {
//       //   navigate(`/projects/${projectId}/folders`);
//       //   return;
//       // }

//       // ✅ ADD THIS
//       if (isCustomerLike && res.data.visibility !== "shared") {
//         navigate(`/projects/${projectId}/folders`);
//         return;
//       }

//       chain.unshift(res.data);
//       currentId = res.data.parent_id;
//     }

//     setFolderChain(chain);
//   };

//   const loadSubFolders = async () => {
//     const res = await getSubFolders(folderId);

//     let data = res.data || [];

//     // EXTRA FRONTEND SAFETY
//     if (isCustomerLike) {
//       data = data.map((sf) => ({
//         ...sf,
//         document_count: sf.approved_document_count ?? 0,
//       }));
//     }

//     setSubfolders(data);
//   };

//   useEffect(() => {
//     (async () => {
//       setLoading(true);

//       await loadHierarchy(); // must run first
//       await loadProjectAndCustomer(); // uses folderChain
//       await loadSubFolders();

//       setLoading(false);
//     })();
//   }, [projectId, folderId]);

//   // ==============================
//   // SET BREADCRUMB (AFTER DATA READY)
//   // ==============================
//   useEffect(() => {
//     if (!projectName || folderChain.length === 0) return;

//     // =====================
//     // TEAMS FLOW (FINAL & CORRECT)
//     // =====================
//     if (isTeamsRoute) {
//       const crumbs = [
//         { label: "Teams", to: "/teams" },
//         { label: "Departments", to: "/teams/departments" },
//       ];

//       // ✅ Department Projects (ONLY if departmentId exists)
//       if (departmentId) {
//         crumbs.push({
//           label: "Department Projects",
//           to: `/teams/departments/${departmentId}/projects`,
//         });
//       }

//       // ✅ Project → Folders
//       crumbs.push({
//         label: projectName,
//         to: `/teams/projects/${projectId}/folders`,
//       });

//       // ✅ Active folder
//       crumbs.push({
//         label: folderChain[folderChain.length - 1].name,
//       });

//       setBreadcrumb(crumbs);
//       return;
//     }

//     // =====================
//     // NON-TEAMS FLOW (UNCHANGED)
//     // =====================
//     const crumbs = [{ label: "Projects", to: "/projects" }];

//     if (isAdminLike && customerName && companyId) {
//       crumbs.push({
//         label: customerName,
//         to: `/admin/company/${companyId}`,
//       });
//     }

//     crumbs.push(
//       {
//         label: projectName,
//         to: `/projects/${projectId}/folders`,
//       },
//       {
//         label: folderChain[folderChain.length - 1].name,
//       },
//     );

//     setBreadcrumb(crumbs);
//   }, [
//     projectName,
//     folderChain,
//     projectId,
//     departmentId,
//     customerName,
//     companyId,
//     isAdminLike,
//     isTeamsRoute,
//   ]);

//   // const handleCreate = async (data) => {
//   //   try {
//   //     await createSubFolder(folderId, {
//   //       project_id: projectId,
//   //       ...data,
//   //     });

//   //     toast.success("Sub-folder created successfully", {
//   //       position: "top-center",
//   //       autoClose: 3000,
//   //     });

//   //     const res = await getSubFolders(folderId);
//   //     setSubfolders(res.data || []);
//   //     setShowCreate(false);
//   //   } catch (err) {
//   //     console.error("Create sub-folder failed", err);
//   //     toast.error("Failed to create sub-folder. Please try again.");
//   //   }
//   // };

//   const handleCreate = async (data) => {
//     const parentFolder = folderChain[folderChain.length - 1];

//     // 🚫 BUSINESS RULE CHECK (Frontend guard)
//     if (parentFolder.visibility === "private" && data.visibility === "shared") {
//       toast.error(
//         "You cannot create a shared sub-folder inside a private folder.",
//         {
//           position: "top-center",
//           autoClose: 4000,
//         },
//       );
//       return;
//     }

//     try {
//       await createSubFolder(folderId, {
//         project_id: projectId,
//         ...data,
//       });

//       toast.success("Sub-folder created successfully", {
//         position: "top-center",
//         autoClose: 3000,
//       });

//       const res = await getSubFolders(folderId);
//       setSubfolders(res.data || []);
//       setShowCreate(false);
//     } catch (err) {
//       console.error("Create sub-folder failed", err);

//       // 🔍 Backend-aware error mapping
//       if (
//         err.response?.status === 400 &&
//         err.response?.data?.code === "INVALID_VISIBILITY"
//       ) {
//         toast.error(
//           "You cannot create a shared sub-folder inside a private folder.",
//           { position: "top-center", autoClose: 4000 },
//         );
//       } else {
//         toast.error("Failed to create sub-folder. Please try again.");
//       }
//     }
//   };

//   const handleDeleteFolder = (subfolder, e) => {
//     e.stopPropagation();
//     setDeleteTarget(subfolder);
//   };

//   const confirmDeleteSubFolder = async () => {
//     if (!deleteTarget) return;

//     const subFolderName = deleteTarget.name;

//     try {
//       setDeletingId(deleteTarget.id);
//       await deleteFolder(deleteTarget.id);

//       toast.success(`"${subFolderName}" moved to Recycle Bin`, {
//         position: "top-center",
//         autoClose: 3000,
//       });

//       const res = await getSubFolders(folderId);
//       setSubfolders(res.data || []);
//     } catch (err) {
//       console.error("Delete sub-folder failed", err);
//       toast.error("Failed to delete sub-folder. Please try again.");
//     } finally {
//       setDeletingId(null);
//       setDeleteTarget(null);
//     }
//   };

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
//               Loading Customers
//             </h2>
//             <p className="text-xs sm:text-sm lg:text-base text-gray-500">
//               Please wait we are about to Fetch Sub-Folder details and
//               Documents...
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

//   return (
//     <>
//       <div className="max-w-7xl mx-auto px-3 sm:px-6 md:px-8 pb-6 space-y-6">
//         {/* ==================== BREADCRUMB NAVIGATION ==================== */}
//         {/* ==================== PAGE HEADER (UNIFIED) ==================== */}
//         <header className="relative bg-white/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
//           {/* Left Gradient Strip */}
//           <div className="absolute inset-y-0 left-0 w-1.5 sm:w-2 bg-gradient-to-b from-blue-500 via-indigo-500 to-blue-600"></div>

//           {/* Background Glow */}
//           <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-100/40 to-indigo-100/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

//           <div className="relative px-4 sm:px-5 md:px-6 py-5 sm:py-6">
//             <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
//               {/* LEFT */}
//               <div className="flex items-start sm:items-center gap-4 sm:gap-5">
//                 <div className="p-3 bg-gradient-to-br from-blue-500 via-indigo-500 to-blue-600 rounded-xl sm:rounded-2xl shadow-lg shadow-blue-500/30">
//                   <FolderOpen className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
//                 </div>

//                 <div>
//                   <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
//                     {projectName}

//                     {subfolders.length > 0 && (
//                       <span className="text-sm font-normal px-2.5 py-0.5 bg-blue-50 text-blue-600 rounded-full border border-blue-100">
//                         {subfolders.length}
//                       </span>
//                     )}
//                   </h1>

//                   <p className="mt-1 text-sm text-gray-600 flex items-center gap-2">
//                     <Eye className="w-4 h-4" />

//                     <span className="font-medium text-gray-700">
//                       {folderChain[folderChain.length - 1]?.name ||
//                         "Root Folder"}
//                     </span>

//                     <span className="text-gray-400">•</span>

//                     <span>Browse and manage contents</span>
//                   </p>
//                 </div>
//               </div>

//               {/* RIGHT (Responsive handled here) */}
//               <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
//                 {/* Search */}
//                 <div className="relative w-full sm:w-64">
//                   <input
//                     type="text"
//                     placeholder="Search sub folders..."
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     className="
//               w-full px-3 py-2
//               text-sm
//               rounded-lg
//               border border-gray-200
//               bg-white
//               focus:outline-none
//               focus:ring-2 focus:ring-indigo-500/20
//               focus:border-indigo-400
//             "
//                   />
//                 </div>

//                 {/* CTA */}
//                 {isAdminLike && folderChain.length === 1 && (
//                   <button
//                     onClick={() => setShowCreate(true)}
//                     className="
//               w-full sm:w-auto
//               inline-flex items-center justify-center gap-2
//               px-4 py-2
//               text-sm font-semibold
//               text-white
//               bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700
//               rounded-lg
//               shadow-md shadow-blue-500/25
//               hover:shadow-lg hover:shadow-blue-500/40
//               hover:from-blue-700 hover:to-blue-800
//               transition-all duration-200
//               active:scale-95
//             "
//                   >
//                     <FolderPlus className="w-4 h-4" />
//                     New Sub Folder
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>
//         </header>

//         {/* Subfolders Grid */}
//         {subfolders.length > 0 ? (
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
//             {subfolders
//               .filter((sf) =>
//                 sf.name.toLowerCase().includes(searchTerm.toLowerCase()),
//               )
//               .map((sf, index) => (
//                 <div
//                   key={sf.id}
//                   onClick={() =>
//                     navigate(`${basePath}/${projectId}/documents/${sf.id}`)
//                   }
//                   onMouseEnter={() => setHoveredFolder(sf.id)}
//                   onMouseLeave={() => setHoveredFolder(null)}
//                   className="group relative cursor-pointer
//           bg-white/80 backdrop-blur-xl
//           rounded-xl sm:rounded-2xl
//           border border-gray-100 hover:border-indigo-200
//           shadow-sm hover:shadow-xl
//           transition-all duration-300
//           overflow-hidden
//           transform hover:-translate-y-1
//         "
//                 >
//                   {/* Gradient Top Strip */}
//                   <div
//                     className={`h-1 bg-gradient-to-r ${
//                       index % 5 === 0
//                         ? "from-indigo-500 to-purple-500"
//                         : index % 5 === 1
//                           ? "from-emerald-500 to-teal-500"
//                           : index % 5 === 2
//                             ? "from-amber-500 to-orange-500"
//                             : index % 5 === 3
//                               ? "from-rose-500 to-pink-500"
//                               : "from-cyan-500 to-blue-500"
//                     }`}
//                   />

//                   <div className="p-5 sm:p-6">
//                     <div className="flex items-start gap-4">
//                       {/* Icon */}
//                       <div
//                         className={`flex-shrink-0
//                 w-12 h-12 sm:w-14 sm:h-14
//                 rounded-xl sm:rounded-2xl
//                 flex items-center justify-center
//                 shadow-lg
//                 transition-all duration-300
//                 group-hover:scale-105
//                 bg-gradient-to-br
//                 ${
//                   index % 5 === 0
//                     ? "from-indigo-500 to-purple-600 shadow-indigo-500/30"
//                     : index % 5 === 1
//                       ? "from-emerald-500 to-teal-600 shadow-emerald-500/30"
//                       : index % 5 === 2
//                         ? "from-amber-500 to-orange-600 shadow-amber-500/30"
//                         : index % 5 === 3
//                           ? "from-rose-500 to-pink-600 shadow-rose-500/30"
//                           : "from-cyan-500 to-blue-600 shadow-cyan-500/30"
//                 }
//               `}
//                       >
//                         <Folder className="w-6 h-6 sm:w-7 sm:h-7 text-white group-hover:hidden" />
//                         <FolderOpen className="w-6 h-6 sm:w-7 sm:h-7 text-white hidden group-hover:block" />
//                       </div>

//                       {/* Title + Meta */}
//                       <div className="flex-1 min-w-0">
//                         <h3
//                           title={sf.name}
//                           className="text-lg sm:text-xl font-semibold text-gray-900 tracking-tight group-hover:text-blue-600 transition-all duration-200 truncate"
//                         >
//                           {sf.name}
//                         </h3>

//                         <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-500">
//                           <span className="flex items-center gap-1">
//                             <FileText className="w-3 h-3" />
//                             {getVisibleDocCount(sf)} docs
//                           </span>

//                           {sf.created_at && (
//                             <span>
//                               {new Date(sf.created_at).toLocaleDateString()}
//                             </span>
//                           )}
//                         </div>
//                       </div>

//                       {/* Admin Delete */}
//                       {isAdminLike && (
//                         <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
//                           <button
//                             onClick={(e) => handleDeleteFolder(sf, e)}
//                             disabled={deletingId === sf.id}
//                             className="p-2 bg-red-50 rounded-lg text-red-500
//                              hover:bg-red-100 transition-colors
//                              disabled:opacity-50"
//                             title="Move to Recycle Bin"
//                           >
//                             {deletingId === sf.id ? (
//                               <Loader2 className="w-4 h-4 animate-spin" />
//                             ) : (
//                               <Trash2 className="w-4 h-4" strokeWidth={1.5} />
//                             )}
//                           </button>
//                         </div>
//                       )}
//                     </div>

//                     {/* Footer */}
//                     <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
//                       <span className="text-sm text-indigo-600 font-medium">
//                         Open Sub Folder
//                       </span>

//                       <ChevronRight
//                         className="w-5 h-5 text-gray-400
//                                      group-hover:text-indigo-500
//                                      group-hover:translate-x-1
//                                      transition-all"
//                       />
//                     </div>
//                   </div>
//                 </div>
//               ))}
//           </div>
//         ) : null}

//         {/* View Documents Section */}
//         <div
//           className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50
//                       rounded-2xl p-6 border border-indigo-100"
//         >
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//             <div className="flex items-start gap-3">
//               <div className="p-2 bg-white rounded-xl shadow-sm">
//                 <FileText
//                   className="w-5 h-5 text-indigo-600"
//                   strokeWidth={1.5}
//                 />
//               </div>
//               <div>
//                 <h3 className="font-semibold text-gray-900 mb-1">
//                   Documents in this folder
//                 </h3>
//                 <p className="text-sm text-gray-600">
//                   View and manage all documents stored in "
//                   {folderChain[folderChain.length - 1]?.name}"
//                 </p>
//               </div>
//             </div>

//             <button
//               onClick={() =>
//                 navigate(`${basePath}/${projectId}/documents/${folderId}`)
//               }
//               className="inline-flex items-center gap-2 px-5 py-2.5
//                        bg-white text-indigo-600 font-semibold rounded-xl
//                        border border-indigo-200 hover:bg-indigo-50
//                        transform transition-all duration-200
//                        hover:shadow-md hover:-translate-y-0.5"
//             >
//               <Eye className="w-5 h-5" strokeWidth={2} />
//               View Documents
//               <ChevronRight className="w-4 h-4 ml-1" />
//             </button>
//           </div>
//         </div>

//         {/* Info Banner */}
//         {isAdminLike && (
//           <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
//             <div className="flex items-start gap-3">
//               <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
//               <div className="text-sm">
//                 <p className="text-blue-900 font-medium mb-1">
//                   Folder Organization Tips
//                 </p>
//                 <p className="text-blue-700">
//                   Sub-folders help structure your documents effectively.
//                   Documents are stored within each sub-folder. Deleted folders
//                   are retained in the Recycle Bin and remain recoverable for 30
//                   days.
//                 </p>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* 👇 ADD THIS EXACTLY HERE */}
//         {/* <div
//           className="flex justify-center pt-4 pb-16"
//           style={{
//             paddingBottom: "calc(env(safe-area-inset-bottom) + 4rem)",
//           }}
//         >
//           <span className="sr-only">scroll spacer</span>
//         </div> */}

//         <CreateFolderModal
//           open={showCreate}
//           onClose={() => setShowCreate(false)}
//           isSubfolder
//           onCreate={handleCreate}
//         />

//         <ConfirmDeleteModal
//           open={!!deleteTarget}
//           message={`"${deleteTarget?.name}" will be moved to the Recycle Bin.`}
//           loading={deletingId === deleteTarget?.id}
//           onCancel={() => setDeleteTarget(null)}
//           onConfirm={confirmDeleteSubFolder}
//         />

//         {/* Add animations */}
//         <style>{`
//   @keyframes fadeInUp {
//     from {
//       opacity: 0;
//       transform: translateY(20px);
//     }
//     to {
//       opacity: 1;
//       transform: translateY(0);
//     }
//   }
// `}</style>
//       </div>
//     </>
//   );
// };

// export default SubFoldersPage;

import React, { useEffect, useState } from "react";

import { useParams, useNavigate, useLocation } from "react-router-dom";

import { useFoldersApi } from "../api/foldersApi";

import { useAuth } from "../hooks/useAuth";

import { useBreadcrumb } from "../context/BreadcrumbContext";

import CreateFolderModal from "../components/modals/CreateFolderModal";

import ConfirmDeleteModal from "../components/modals/ConfirmFolderDeleteModal";

import { toast } from "react-toastify";

import { useProjectsApi } from "../api/projectsApi";

import { useAdminApi } from "../api/adminApi";

import {
  Folder,
  FolderOpen,
  ChevronRight,
  Trash2,
  FileText,
  FolderPlus,
  AlertCircle,
  Loader2,
  Eye,
  Building2,
  Search,
  Sparkles,
} from "lucide-react";

const SubFoldersPage = () => {
  const { projectId, folderId } = useParams();

  const navigate = useNavigate();

  const { user } = useAuth();

  const { setBreadcrumb } = useBreadcrumb();

  // ===============================
  // CUSTOMER / COLLABORATOR SAFETY
  // ===============================
  const isCustomerLike =
    user.role === "customer" || user.role === "collaborator";

  const getVisibleDocCount = (sf) => {
    if (!isCustomerLike) return sf.document_count || 0;

    return sf.approved_document_count ?? (sf.document_count || 0);
  };

  const { getSubFolders, getFolderById, createSubFolder, deleteFolder } =
    useFoldersApi();

  const [subfolders, setSubfolders] = useState([]);

  const [folderChain, setFolderChain] = useState([]);

  const [loading, setLoading] = useState(true);

  const [showCreate, setShowCreate] = useState(false);

  const [deletingId, setDeletingId] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const [customerName, setCustomerName] = useState("");

  const [projectName, setProjectName] = useState("");

  const [companyId, setCompanyId] = useState(null);

  const [departmentId, setDepartmentId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");

  const { getProjectById } = useProjectsApi();

  const { getCustomer } = useAdminApi();

  const location = useLocation();

  const isTeamsRoute = location.pathname.startsWith("/teams");

  const basePath = isTeamsRoute ? "/teams/projects" : "/projects";

  const isAdminLike = user.role === "admin" || user.role === "techsales";

  // ==============================
  // LOAD PROJECT + CUSTOMER
  // ==============================
  const loadProjectAndCustomer = async () => {
    try {
      const pRes = await getProjectById(projectId);

      const project = pRes.data;

      setProjectName(project.name);

      setCompanyId(project.company_id);

      setDepartmentId(project.department_id || null);

      let resolvedCustomerName = "";

      if (isAdminLike && project.company_id) {
        const cRes = await getCustomer(project.company_id);

        if (cRes.data?.company) {
          resolvedCustomerName = cRes.data.company.name;

          setCustomerName(resolvedCustomerName);
        }
      } else if (project.company_name) {
        setCustomerName(project.company_name);
      }
    } catch (err) {
      console.error("Error loading project/customer:", err);
    }
  };

  // ==============================
  // LOAD HIERARCHY
  // ==============================
  const loadHierarchy = async () => {
    let currentId = folderId;

    const chain = [];

    while (currentId) {
      const res = await getFolderById(currentId);

      if (!res.data) break;

      if (isCustomerLike && res.data.visibility !== "shared") {
        navigate(`/projects/${projectId}/folders`);

        return;
      }

      chain.unshift(res.data);

      currentId = res.data.parent_id;
    }

    setFolderChain(chain);
  };

  // ==============================
  // LOAD SUB FOLDERS
  // ==============================
  const loadSubFolders = async () => {
    const res = await getSubFolders(folderId);

    let data = res.data || [];

    if (isCustomerLike) {
      data = data.map((sf) => ({
        ...sf,
        document_count: sf.approved_document_count ?? 0,
      }));
    }

    setSubfolders(data);
  };

  // ==============================
  // INITIAL LOAD
  // ==============================
  useEffect(() => {
    (async () => {
      setLoading(true);

      await loadHierarchy();

      await loadProjectAndCustomer();

      await loadSubFolders();

      setLoading(false);
    })();
  }, [projectId, folderId]);

  // ==============================
  // BREADCRUMB
  // ==============================
  useEffect(() => {
    if (!projectName || folderChain.length === 0) return;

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
        });
      }

      crumbs.push({
        label: projectName,
        to: `/teams/projects/${projectId}/folders`,
      });

      crumbs.push({
        label: folderChain[folderChain.length - 1].name,
      });

      setBreadcrumb(crumbs);

      return;
    }

    const crumbs = [{ label: "Projects", to: "/projects" }];

    if (isAdminLike && customerName && companyId) {
      crumbs.push({
        label: customerName,
        to: `/admin/company/${companyId}`,
      });
    }

    crumbs.push(
      {
        label: projectName,
        to: `/projects/${projectId}/folders`,
      },
      {
        label: folderChain[folderChain.length - 1].name,
      },
    );

    setBreadcrumb(crumbs);
  }, [
    projectName,
    folderChain,
    projectId,
    departmentId,
    customerName,
    companyId,
    isAdminLike,
    isTeamsRoute,
  ]);

  // ==============================
  // CREATE SUB FOLDER
  // ==============================
  const handleCreate = async (data) => {
    const parentFolder = folderChain[folderChain.length - 1];

    if (parentFolder.visibility === "private" && data.visibility === "shared") {
      toast.error(
        "You cannot create a shared sub-folder inside a private folder.",
        {
          position: "top-center",
          autoClose: 4000,
        },
      );

      return;
    }

    try {
      await createSubFolder(folderId, {
        project_id: projectId,
        ...data,
      });

      toast.success("Sub-folder created successfully", {
        position: "top-center",
        autoClose: 3000,
      });

      const res = await getSubFolders(folderId);

      setSubfolders(res.data || []);

      setShowCreate(false);
    } catch (err) {
      console.error("Create sub-folder failed", err);

      if (
        err.response?.status === 400 &&
        err.response?.data?.code === "INVALID_VISIBILITY"
      ) {
        toast.error(
          "You cannot create a shared sub-folder inside a private folder.",
          {
            position: "top-center",
            autoClose: 4000,
          },
        );
      } else {
        toast.error("Failed to create sub-folder. Please try again.");
      }
    }
  };

  // ==============================
  // DELETE
  // ==============================
  const handleDeleteFolder = (subfolder, e) => {
    e.stopPropagation();

    setDeleteTarget(subfolder);
  };

  const confirmDeleteSubFolder = async () => {
    if (!deleteTarget) return;

    const subFolderName = deleteTarget.name;

    try {
      setDeletingId(deleteTarget.id);

      await deleteFolder(deleteTarget.id);

      toast.success(`"${subFolderName}" moved to Recycle Bin`, {
        position: "top-center",
        autoClose: 3000,
      });

      const res = await getSubFolders(folderId);

      setSubfolders(res.data || []);
    } catch (err) {
      console.error("Delete sub-folder failed", err);

      toast.error("Failed to delete sub-folder. Please try again.");
    } finally {
      setDeletingId(null);

      setDeleteTarget(null);
    }
  };

  // ==============================
  // LOADING
  // ==============================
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
              Loading sub-folders...
            </span>
          </div>
        </div>
      </div>
    );
  }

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
                  <FolderOpen className="h-7 w-7 text-white" />
                </div>

                <div>
                  <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    Sub Folder Workspace
                  </div>

                  <h1 className="mt-4 flex items-center gap-3 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                    {projectName}

                    {subfolders.length > 0 && (
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-600">
                        {subfolders.length}
                      </span>
                    )}
                  </h1>

                  <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                    <Eye className="h-4 w-4" />

                    <span className="font-medium text-slate-700">
                      {folderChain[folderChain.length - 1]?.name ||
                        "Root Folder"}
                    </span>

                    <span>•</span>

                    <span>Browse and manage contents</span>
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
                    placeholder="Search sub folders..."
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

                {/* CTA */}
                {isAdminLike && folderChain.length === 1 && (
                  <button
                    onClick={() => setShowCreate(true)}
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
                    New Sub Folder
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ================= GRID ================= */}
          {subfolders.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
              {subfolders
                .filter((sf) =>
                  sf.name.toLowerCase().includes(searchTerm.toLowerCase()),
                )
                .map((sf, index) => (
                  <div
                    key={sf.id}
                    onClick={() =>
                      navigate(`${basePath}/${projectId}/documents/${sf.id}`)
                    }
                    className="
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
                    "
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
                            {sf.name}
                          </h3>

                          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            <span className="flex items-center gap-1">
                              <FileText className="h-3 w-3" />
                              {getVisibleDocCount(sf)} docs
                            </span>

                            {sf.created_at && (
                              <span>
                                {new Date(sf.created_at).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Delete */}
                        {isAdminLike && (
                          <button
                            onClick={(e) => handleDeleteFolder(sf, e)}
                            disabled={deletingId === sf.id}
                            className="
                              rounded-xl
                              bg-red-50
                              p-2
                              text-red-500
                              opacity-0
                              transition-all
                              duration-200
                              hover:bg-red-100
                              group-hover:opacity-100
                              disabled:opacity-50
                            "
                          >
                            {deletingId === sf.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                        <span className="text-sm font-semibold text-indigo-600">
                          Open Sub Folder
                        </span>

                        <ChevronRight className="h-5 w-5 text-slate-400 transition-all duration-300 group-hover:translate-x-1 group-hover:text-indigo-600" />
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-24 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-slate-100">
                <FolderOpen className="h-12 w-12 text-slate-400" />
              </div>

              <h3 className="mt-6 text-2xl font-bold text-slate-800">
                No sub folders found
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                This folder currently does not have any sub folders.
              </p>
            </div>
          )}

          {/* ================= DOCUMENTS SECTION ================= */}
          <div className="rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              {/* Left */}
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
                  <FileText className="h-6 w-6 text-indigo-600" />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Documents in this folder
                  </h3>

                  <p className="mt-1 text-sm text-slate-600">
                    View and manage all documents stored in "
                    {folderChain[folderChain.length - 1]?.name}"
                  </p>
                </div>
              </div>

              {/* CTA */}
              <button
                onClick={() =>
                  navigate(`${basePath}/${projectId}/documents/${folderId}`)
                }
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-2xl
                  border
                  border-indigo-200
                  bg-white
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-indigo-600
                  shadow-sm
                  transition-all
                  hover:-translate-y-0.5
                  hover:bg-indigo-50
                  hover:shadow-md
                "
              >
                <Eye className="h-5 w-5" />
                View Documents
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* ================= INFO ================= */}
          {isAdminLike && (
            <div className="rounded-3xl border border-blue-100 bg-blue-50 p-5">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-600" />

                <div className="text-sm">
                  <p className="mb-1 font-semibold text-blue-900">
                    Folder Organization Tips
                  </p>

                  <p className="leading-6 text-blue-700">
                    Sub-folders help structure your documents effectively.
                    Deleted folders remain recoverable in the Recycle Bin for 30
                    days.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================= FOOTER ================= */}
          {subfolders.length > 0 && (
            <div className="flex justify-center pb-12 pt-2">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
                <Sparkles className="h-4 w-4 text-indigo-500" />

                <span className="text-sm text-slate-500">
                  Showing{" "}
                  <span className="font-semibold text-indigo-600">
                    {subfolders.length}
                  </span>{" "}
                  sub folders
                </span>
              </div>
            </div>
          )}

          {/* ================= MODALS ================= */}

          <CreateFolderModal
            open={showCreate}
            onClose={() => setShowCreate(false)}
            isSubfolder
            onCreate={handleCreate}
          />

          <ConfirmDeleteModal
            open={!!deleteTarget}
            message={`"${deleteTarget?.name}" will be moved to the Recycle Bin.`}
            loading={deletingId === deleteTarget?.id}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={confirmDeleteSubFolder}
          />
        </div>
      </div>
    </>
  );
};
export default SubFoldersPage;
