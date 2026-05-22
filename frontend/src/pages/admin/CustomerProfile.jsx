// // src/pages/admin/CustomerProfile.jsx
// import React, { useEffect, useState } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import { useAdminApi } from "../../api/adminApi";
// import { useProjectsApi } from "../../api/projectsApi";
// import { useAuth } from "../../hooks/useAuth";
// import CreateProjectModal from "../../components/modals/CreateProjectModal";
// import ManageProjectDepartmentsModal from "../../components/modals/ManageProjectDepartmentsModal";

// import Swal from "sweetalert2";
// import { toast } from "react-toastify";
// import { useBreadcrumb } from "../../context/BreadcrumbContext";

// import {
//   Building2,
//   Calendar,
//   Folder,
//   FolderOpen,
//   MoreVertical,
//   ArrowLeft,
//   Trash2,
//   Plus,
//   Search,
//   CheckCircle,
//   XCircle,
//   Loader2,
//   LayoutGrid,
//   ChevronRight,
//   Users,
//   Pencil,
//   Activity,
// } from "lucide-react";

// export default function CustomerProfile() {
//   const { companyId } = useParams();
//   const { getCustomer, deleteProject } = useAdminApi();
//   const { renameProject } = useProjectsApi();

//   const [createOpen, setCreateOpen] = useState(false);
//   const [selectedProject, setSelectedProject] = useState(null);
//   const [manageDeptOpen, setManageDeptOpen] = useState(false);
//   const [openMenuProjectId, setOpenMenuProjectId] = useState(null);
//   const [projectSearchTerm, setProjectSearchTerm] = useState("");

//   const [data, setData] = useState({
//     company: null,
//     projects: [],
//   });

//   const [loading, setLoading] = useState(true);

//   const navigate = useNavigate();
//   const { isAdminLike } = useAuth();
//   const { setBreadcrumb } = useBreadcrumb();

//   // FETCH COMPANY PROFILE
//   useEffect(() => {
//     let cancelled = false;

//     async function load() {
//       try {
//         if (!isAdminLike) {
//           navigate("/projects", { replace: true });
//           return;
//         }

//         const res = await getCustomer(companyId);
//         if (cancelled) return;

//         const companyData = res.data || {};

//         setBreadcrumb([
//           { label: "Customers", to: "/admin/customers" },
//           { label: companyData.company?.name || "Customer" },
//         ]);

//         setData({
//           company: companyData.company || null,
//           projects: companyData.projects || [],
//         });
//       } catch (err) {
//         if (cancelled) return;
//         console.error("Load company profile error", err);
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     }

//     load();

//     return () => {
//       cancelled = true;
//     };
//   }, [companyId, isAdminLike, navigate, setBreadcrumb, getCustomer]);

//   useEffect(() => {
//     const close = () => setOpenMenuProjectId(null);
//     window.addEventListener("click", close);
//     return () => window.removeEventListener("click", close);
//   }, []);

//   // DELETE PROJECT HANDLER
//   const handleDeleteProject = async (projectId, name) => {
//     const confirm = await Swal.fire({
//       title: `Delete project "${name}"?`,
//       text: "This action cannot be undone.",
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#dc2626",
//       cancelButtonColor: "#6b7280",
//       confirmButtonText: "Yes, delete",
//       customClass: {
//         popup: "rounded-2xl shadow-2xl",
//         title: "text-lg font-bold text-gray-900",
//         confirmButton: "rounded-xl px-6 py-2.5 font-semibold",
//         cancelButton: "rounded-xl px-6 py-2.5 font-semibold",
//       },
//     });

//     if (!confirm.isConfirmed) return;

//     try {
//       await deleteProject(projectId);

//       setData((prev) => ({
//         ...prev,
//         projects: prev.projects.filter((p) => p.id !== projectId),
//       }));

//       Swal.fire({
//         title: "Deleted!",
//         text: "Project removed successfully.",
//         icon: "success",
//         customClass: {
//           popup: "rounded-2xl shadow-2xl",
//           confirmButton: "rounded-xl px-6 py-2.5 font-semibold",
//         },
//       });
//     } catch (err) {
//       Swal.fire({
//         title: "Error",
//         text: "Failed to delete project.",
//         icon: "error",
//         customClass: {
//           popup: "rounded-2xl shadow-2xl",
//           confirmButton: "rounded-xl px-6 py-2.5 font-semibold",
//         },
//       });
//     }
//   };

//   const handleRenameProject = async (projectId, currentName) => {
//     if (!document.getElementById("swal-rename-styles")) {
//       const style = document.createElement("style");
//       style.id = "swal-rename-styles";
//       style.innerHTML = `
//       .swal-rename-popup {
//         border-radius: 20px !important;
//         padding: 32px 28px 28px !important;
//         box-shadow: 0 24px 64px rgba(0,0,0,0.12), 0 8px 24px rgba(0,0,0,0.08) !important;
//         font-family: 'Inter', system-ui, -apple-system, sans-serif !important;
//         border: 1px solid rgba(0,0,0,0.06) !important;
//       }
//       .swal-rename-title {
//         font-size: 20px !important;
//         font-weight: 700 !important;
//         color: #0f172a !important;
//         letter-spacing: -0.4px !important;
//         margin-bottom: 8px !important;
//       }
//       .swal-rename-input {
//         border: 2px solid #e2e8f0 !important;
//         border-radius: 12px !important;
//         font-size: 15px !important;
//         color: #1e293b !important;
//         padding: 12px 16px !important;
//         margin-top: 16px !important;
//         transition: all 0.2s ease !important;
//         box-shadow: none !important;
//         outline: none !important;
//         font-weight: 500 !important;
//       }
//       .swal-rename-input:focus {
//         border-color: #3b82f6 !important;
//         box-shadow: 0 0 0 4px rgba(59,130,246,0.15) !important;
//       }
//       .swal-rename-validation {
//         font-size: 13px !important;
//         color: #ef4444 !important;
//         margin-top: 8px !important;
//         text-align: left !important;
//         font-weight: 500 !important;
//       }
//       .swal-rename-actions {
//         gap: 12px !important;
//         margin-top: 28px !important;
//       }
//       .swal-rename-confirm {
//         background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%) !important;
//         border-radius: 12px !important;
//         font-size: 15px !important;
//         font-weight: 600 !important;
//         padding: 12px 28px !important;
//         box-shadow: 0 4px 12px rgba(59,130,246,0.3) !important;
//         transition: all 0.2s ease !important;
//         border: none !important;
//       }
//       .swal-rename-confirm:hover {
//         background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%) !important;
//         transform: translateY(-1px) !important;
//         box-shadow: 0 6px 16px rgba(59,130,246,0.4) !important;
//       }
//       .swal-rename-cancel {
//         background: white !important;
//         border: 2px solid #e2e8f0 !important;
//         border-radius: 12px !important;
//         font-size: 15px !important;
//         font-weight: 600 !important;
//         color: #64748b !important;
//         padding: 12px 28px !important;
//         box-shadow: none !important;
//         transition: all 0.2s ease !important;
//       }
//       .swal-rename-cancel:hover {
//         border-color: #cbd5e1 !important;
//         color: #475569 !important;
//         background: #f8fafc !important;
//       }
//     `;
//       document.head.appendChild(style);
//     }

//     const { value: newName } = await Swal.fire({
//       title: "Rename Project",
//       input: "text",
//       inputValue: currentName,
//       inputPlaceholder: "Enter new project name",
//       showCancelButton: true,
//       confirmButtonText: "Rename",
//       customClass: {
//         popup: "swal-rename-popup",
//         title: "swal-rename-title",
//         input: "swal-rename-input",
//         validationMessage: "swal-rename-validation",
//         actions: "swal-rename-actions",
//         confirmButton: "swal-rename-confirm",
//         cancelButton: "swal-rename-cancel",
//       },
//       inputValidator: (value) => {
//         if (!value || !value.trim()) {
//           return "Project name cannot be empty";
//         }
//       },
//     });

//     if (!newName) return;

//     try {
//       await renameProject(projectId, newName);

//       setData((prev) => ({
//         ...prev,
//         projects: prev.projects.map((p) =>
//           p.id === projectId ? { ...p, name: newName } : p,
//         ),
//       }));

//       toast.success("Project renamed successfully");
//     } catch (err) {
//       toast.error(err?.response?.data?.message || "Failed to rename project");
//     }
//   };

//   // LOADING UI
//   if (loading) {
//     return (
//       <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 flex items-center justify-center p-4">
//         <div className="text-center space-y-6">
//           <div className="relative inline-flex items-center justify-center">
//             {/* Outer glow */}
//             <div className="absolute w-32 h-32 rounded-full bg-gradient-to-r from-blue-400/20 to-indigo-400/20 animate-ping" />

//             {/* Spinning gradient border */}
//             <div className="absolute w-28 h-28 rounded-full">
//               <div
//                 className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 animate-spin"
//                 style={{
//                   WebkitMaskImage:
//                     "radial-gradient(transparent 40%, black 41%)",
//                   maskImage: "radial-gradient(transparent 40%, black 41%)",
//                 }}
//               />
//             </div>

//             {/* Center icon */}
//             <div className="relative w-20 h-20 rounded-full bg-white shadow-2xl shadow-indigo-500/30 flex items-center justify-center">
//               <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-violet-600 opacity-95" />
//               <Building2
//                 className="w-10 h-10 text-white relative z-10 animate-pulse"
//                 strokeWidth={2.5}
//               />
//             </div>
//           </div>

//           <div className="space-y-3">
//             <h2 className="text-2xl font-black bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
//               Loading Profile
//             </h2>
//             <p className="text-sm text-gray-500 font-medium max-w-xs mx-auto">
//               Fetching customer and project details...
//             </p>
//           </div>

//           {/* Loading dots */}
//           <div className="flex items-center justify-center gap-2">
//             <div
//               className="w-2 h-2 rounded-full bg-blue-500 animate-bounce"
//               style={{ animationDelay: "0ms" }}
//             />
//             <div
//               className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce"
//               style={{ animationDelay: "150ms" }}
//             />
//             <div
//               className="w-2 h-2 rounded-full bg-violet-500 animate-bounce"
//               style={{ animationDelay: "300ms" }}
//             />
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // NOT FOUND UI
//   if (!data.company) {
//     return (
//       <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 flex items-center justify-center p-6">
//         <div className="bg-white rounded-3xl border border-gray-200 shadow-2xl p-12 text-center max-w-md w-full">
//           <div className="relative inline-flex mb-6">
//             <div className="absolute inset-0 bg-red-100 rounded-3xl blur-2xl opacity-60" />
//             <div className="relative w-20 h-20 mx-auto bg-gradient-to-br from-red-50 to-rose-100 rounded-3xl flex items-center justify-center border border-red-100 shadow-xl">
//               <XCircle className="w-10 h-10 text-red-500" strokeWidth={2} />
//             </div>
//           </div>

//           <h2 className="text-2xl font-black text-gray-900 mb-2">
//             Company Not Found
//           </h2>
//           <p className="text-sm text-gray-500 mb-8 font-medium">
//             This company doesn't exist or has been removed from the system.
//           </p>

//           <button
//             onClick={() => navigate("/admin/customers")}
//             className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all hover:scale-105"
//           >
//             <ArrowLeft className="w-4 h-4" />
//             Back to Customers
//           </button>
//         </div>
//       </div>
//     );
//   }

//   const { company, projects } = data;
//   const filteredProjects = projects.filter((p) =>
//     p.name.toLowerCase().includes(projectSearchTerm.toLowerCase()),
//   );

//   return (
//     <div className="w-full min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/20">
//       <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
//         {/* HERO CARD */}
//         <div className="bg-white rounded-3xl border border-gray-200/60 shadow-xl shadow-gray-900/5 overflow-hidden">
//           {/* Top accent gradient */}
//           <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />

//           <div className="p-6 sm:p-8 lg:p-10">
//             <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 lg:gap-8">
//               {/* Left: Avatar + Info */}
//               <div className="flex flex-col sm:flex-row items-start gap-5">
//                 {/* Avatar */}
//                 <div className="relative flex-shrink-0">
//                   <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl blur-xl opacity-30" />
//                   <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center shadow-xl shadow-blue-500/30">
//                     <span className="text-white font-black text-3xl sm:text-4xl">
//                       {(company.name || "U").charAt(0).toUpperCase()}
//                     </span>
//                   </div>
//                   <div className="absolute -bottom-2 -right-2 w-7 h-7 bg-white rounded-full flex items-center justify-center border-2 border-gray-100 shadow-lg">
//                     <CheckCircle
//                       className="w-4.5 h-4.5 text-emerald-500"
//                       strokeWidth={2.5}
//                     />
//                   </div>
//                 </div>

//                 {/* Info */}
//                 <div className="min-w-0 space-y-3">
//                   <div>
//                     <h1 className="text-3xl sm:text-4xl font-black text-gray-900 tracking-tight leading-tight">
//                       {company.name}
//                     </h1>
//                     <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
//                       <div className="p-1 bg-blue-50 rounded-lg">
//                         <Building2 className="w-3.5 h-3.5 text-blue-600" />
//                       </div>
//                       <span className="font-semibold">
//                         Customer Organization
//                       </span>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               {/* Right: Create Button */}
//               <div className="flex-shrink-0">
//                 <button
//                   onClick={() => setCreateOpen(true)}
//                   className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:via-indigo-700 hover:to-violet-700 text-white text-base font-bold rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 active:scale-[0.98] transition-all duration-200"
//                 >
//                   <Plus className="w-5 h-5" strokeWidth={2.5} />
//                   Create Project
//                 </button>
//               </div>
//             </div>

//             {/* Stats Row */}
//             <div className="mt-8 pt-6 border-t border-gray-100">
//               <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
//                 {/* Total Projects */}
//                 <div className="group relative bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-5 border border-blue-100 hover:border-blue-200 transition-all">
//                   <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
//                   <div className="relative flex items-start justify-between">
//                     <div className="space-y-1">
//                       <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">
//                         Total Projects
//                       </p>
//                       <p className="text-3xl font-black text-gray-900">
//                         {projects.length}
//                       </p>
//                     </div>
//                     <div className="p-2.5 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">
//                       <Folder className="w-5 h-5 text-blue-600" />
//                     </div>
//                   </div>
//                 </div>

//                 {/* Active Projects */}
//                 <div className="group relative bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-5 border border-emerald-100 hover:border-emerald-200 transition-all">
//                   <div className="absolute inset-0 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
//                   <div className="relative flex items-start justify-between">
//                     <div className="space-y-1">
//                       <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
//                         Status
//                       </p>
//                       <p className="text-2xl font-black text-gray-900">
//                         {projects.length > 0 ? "Active" : "Empty"}
//                       </p>
//                     </div>
//                     <div className="p-2.5 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">
//                       <Activity className="w-5 h-5 text-emerald-600" />
//                     </div>
//                   </div>
//                 </div>

//                 {/* Departments */}
//                 <div className="group relative bg-gradient-to-br from-violet-50 to-purple-50 rounded-2xl p-5 border border-violet-100 hover:border-violet-200 transition-all">
//                   <div className="absolute inset-0 bg-gradient-to-br from-violet-100 to-purple-100 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
//                   <div className="relative flex items-start justify-between">
//                     <div className="space-y-1">
//                       <p className="text-xs font-bold text-violet-600 uppercase tracking-wider">
//                         Departments
//                       </p>
//                       <p className="text-3xl font-black text-gray-900">
//                         {projects.reduce(
//                           (acc, p) => acc + (p.departments?.length || 0),
//                           0,
//                         )}
//                       </p>
//                     </div>
//                     <div className="p-2.5 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">
//                       <Users className="w-5 h-5 text-violet-600" />
//                     </div>
//                   </div>
//                 </div>

//                 {/* Recent Activity */}
//                 <div className="group relative bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-100 hover:border-amber-200 transition-all">
//                   <div className="absolute inset-0 bg-gradient-to-br from-amber-100 to-orange-100 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
//                   <div className="relative flex items-start justify-between">
//                     <div className="space-y-1">
//                       <p className="text-xs font-bold text-amber-600 uppercase tracking-wider">
//                         Recent
//                       </p>
//                       <p className="text-xl font-black text-gray-900">
//                         {
//                           projects.filter((p) => {
//                             const created = new Date(p.created_at);
//                             const dayAgo = new Date(
//                               Date.now() - 24 * 60 * 60 * 1000,
//                             );
//                             return created > dayAgo;
//                           }).length
//                         }{" "}
//                         New
//                       </p>
//                     </div>
//                     <div className="p-2.5 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">
//                       <Calendar className="w-5 h-5 text-amber-600" />
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* PROJECTS SECTION */}
//         <section>
//           {/* Section Header */}
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
//             <div className="flex items-center gap-3">
//               <div className="relative">
//                 <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl blur-lg opacity-30" />
//                 <div className="relative p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/30">
//                   <LayoutGrid
//                     className="w-5 h-5 text-white"
//                     strokeWidth={2.5}
//                   />
//                 </div>
//               </div>
//               <div>
//                 <h2 className="text-xl font-black text-gray-900">
//                   All Projects
//                 </h2>
//                 <p className="text-sm text-gray-500 font-medium">
//                   Manage and organize customer projects
//                 </p>
//               </div>
//             </div>

//             {/* Search */}
//             <div className="w-full sm:max-w-xs">
//               <div className="relative">
//                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400" />
//                 <input
//                   type="text"
//                   placeholder="Search projects..."
//                   value={projectSearchTerm}
//                   onChange={(e) => setProjectSearchTerm(e.target.value)}
//                   className="w-full pl-11 pr-4 py-3 text-sm font-medium rounded-xl border-2 border-gray-200 bg-white focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 placeholder:text-gray-400 transition-all"
//                 />
//               </div>
//             </div>
//           </div>

//           {/* Empty State */}
//           {projects.length === 0 ? (
//             <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-3xl border-2 border-dashed border-gray-200 p-16 text-center">
//               <div className="max-w-md mx-auto space-y-6">
//                 <div className="relative inline-flex">
//                   <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-3xl blur-2xl opacity-60" />
//                   <div className="relative w-24 h-24 mx-auto bg-gradient-to-br from-indigo-50 to-blue-50 rounded-3xl flex items-center justify-center border border-indigo-100 shadow-xl">
//                     <FolderOpen
//                       className="w-12 h-12 text-indigo-400"
//                       strokeWidth={2}
//                     />
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <h3 className="text-2xl font-black text-gray-900">
//                     No Projects Yet
//                   </h3>
//                   <p className="text-sm text-gray-500 font-medium max-w-xs mx-auto">
//                     Get started by creating your first project for this customer
//                     organization.
//                   </p>
//                 </div>

//                 <button
//                   onClick={() => setCreateOpen(true)}
//                   className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-500/30 transition-all hover:scale-105"
//                 >
//                   <Plus className="w-5 h-5" strokeWidth={2.5} />
//                   Create First Project
//                 </button>
//               </div>
//             </div>
//           ) : (
//             /* Projects Grid */
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
//               {filteredProjects.map((project, index) => {
//                 const accentColors = [
//                   {
//                     bar: "from-blue-500 to-indigo-500",
//                     icon: "from-blue-500 to-indigo-600",
//                     shadow: "shadow-blue-500/30",
//                     ring: "focus:ring-blue-300",
//                     hover: "hover:border-blue-300",
//                   },
//                   {
//                     bar: "from-violet-500 to-purple-500",
//                     icon: "from-violet-500 to-purple-600",
//                     shadow: "shadow-violet-500/30",
//                     ring: "focus:ring-violet-300",
//                     hover: "hover:border-violet-300",
//                   },
//                   {
//                     bar: "from-emerald-500 to-teal-500",
//                     icon: "from-emerald-500 to-teal-600",
//                     shadow: "shadow-emerald-500/30",
//                     ring: "focus:ring-emerald-300",
//                     hover: "hover:border-emerald-300",
//                   },
//                   {
//                     bar: "from-amber-500 to-orange-500",
//                     icon: "from-amber-500 to-orange-600",
//                     shadow: "shadow-amber-500/30",
//                     ring: "focus:ring-amber-300",
//                     hover: "hover:border-amber-300",
//                   },
//                   {
//                     bar: "from-rose-500 to-pink-500",
//                     icon: "from-rose-500 to-pink-600",
//                     shadow: "shadow-rose-500/30",
//                     ring: "focus:ring-rose-300",
//                     hover: "hover:border-rose-300",
//                   },
//                 ];
//                 const color = accentColors[index % accentColors.length];

//                 return (
//                   <article
//                     key={project.id}
//                     role="button"
//                     tabIndex={0}
//                     onClick={() => {
//                       if (!project.created_at) {
//                         toast.info(
//                           "Project is initializing, please wait a moment",
//                         );
//                         return;
//                       }
//                       navigate(`/projects/${project.id}/folders`);
//                     }}
//                     onKeyDown={(e) => {
//                       if (e.key === "Enter" || e.key === " ") {
//                         e.preventDefault();
//                         if (!project.created_at) {
//                           toast.info(
//                             "Project is initializing, please wait a moment",
//                           );
//                           return;
//                         }
//                         navigate(`/projects/${project.id}/folders`);
//                       }
//                     }}
//                     className={`group relative bg-white rounded-2xl border-2 border-gray-200 shadow-lg hover:shadow-2xl ${color.hover} hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer focus:outline-none ${color.ring} focus:ring-4`}
//                     style={{
//                       animationDelay: `${index * 60}ms`,
//                       animation: "fadeInUp 0.5s ease-out forwards",
//                       opacity: 0,
//                     }}
//                   >
//                     {/* Top accent bar */}
//                     <div
//                       className={`h-1.5 w-full bg-gradient-to-r ${color.bar}`}
//                     />

//                     <div className="p-6">
//                       <div className="flex items-start gap-4">
//                         {/* Project Icon */}
//                         <div className="relative flex-shrink-0">
//                           <div
//                             className={`absolute inset-0 bg-gradient-to-br ${color.icon} rounded-2xl blur-lg opacity-40`}
//                           />
//                           <div
//                             className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${color.icon} shadow-xl ${color.shadow} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
//                           >
//                             <Folder
//                               className="w-7 h-7 text-white group-hover:hidden"
//                               strokeWidth={2}
//                             />
//                             <FolderOpen
//                               className="w-7 h-7 text-white hidden group-hover:block"
//                               strokeWidth={2}
//                             />
//                           </div>
//                         </div>

//                         {/* Content */}
//                         <div className="flex-1 min-w-0">
//                           <h3
//                             className="text-xl font-bold text-gray-900 tracking-tight group-hover:text-blue-600 transition-colors truncate"
//                             title={project.name}
//                           >
//                             {project.name}
//                           </h3>
//                           <p className="text-sm text-gray-500 font-medium mt-1">
//                             Customer Project
//                           </p>

//                           <div className="mt-3 flex flex-wrap items-center gap-2">
//                             {project.created_at ? (
//                               <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600 font-semibold">
//                                 <Calendar className="w-3.5 h-3.5 text-gray-400" />
//                                 {new Date(
//                                   project.created_at,
//                                 ).toLocaleDateString("en-US", {
//                                   month: "short",
//                                   day: "numeric",
//                                   year: "numeric",
//                                 })}
//                               </div>
//                             ) : (
//                               <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700 font-semibold">
//                                 <Loader2 className="w-3.5 h-3.5 animate-spin" />
//                                 Initializing…
//                               </div>
//                             )}
//                           </div>
//                         </div>

//                         {/* Actions */}
//                         <div className="flex items-center gap-2 flex-shrink-0">
//                           <button
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               setSelectedProject(project);
//                               setManageDeptOpen(true);
//                             }}
//                             className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-all focus:outline-none focus:ring-4 focus:ring-blue-200"
//                             aria-label={`Manage departments for ${project.name}`}
//                           >
//                             <Users className="w-4 h-4" />
//                             <span className="hidden sm:inline">Depts</span>
//                           </button>

//                           <div className="relative">
//                             <button
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 setOpenMenuProjectId(
//                                   openMenuProjectId === project.id
//                                     ? null
//                                     : project.id,
//                                 );
//                               }}
//                               aria-haspopup="menu"
//                               aria-expanded={openMenuProjectId === project.id}
//                               className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all focus:outline-none focus:ring-4 focus:ring-blue-200"
//                               type="button"
//                             >
//                               <MoreVertical className="w-5 h-5" />
//                             </button>

//                             {openMenuProjectId === project.id && (
//                               <div
//                                 onClick={(e) => e.stopPropagation()}
//                                 role="menu"
//                                 className="absolute right-0 mt-2 z-30 min-w-[180px] rounded-2xl border-2 border-gray-200 bg-white shadow-2xl p-2"
//                               >
//                                 <button
//                                   onClick={() => {
//                                     setOpenMenuProjectId(null);
//                                     handleRenameProject(
//                                       project.id,
//                                       project.name,
//                                     );
//                                   }}
//                                   className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-all"
//                                 >
//                                   <div className="p-1.5 rounded-lg bg-blue-100">
//                                     <Pencil className="w-4 h-4 text-blue-600" />
//                                   </div>
//                                   Rename Project
//                                 </button>
//                                 <div className="my-1.5 h-px bg-gray-200" />
//                                 <button
//                                   onClick={() => {
//                                     setOpenMenuProjectId(null);
//                                     handleDeleteProject(
//                                       project.id,
//                                       project.name,
//                                     );
//                                   }}
//                                   className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-all"
//                                 >
//                                   <div className="p-1.5 rounded-lg bg-red-100">
//                                     <Trash2 className="w-4 h-4 text-red-600" />
//                                   </div>
//                                   Delete Project
//                                 </button>
//                               </div>
//                             )}
//                           </div>
//                         </div>
//                       </div>

//                       {/* Footer */}
//                       <div className="mt-5 pt-5 border-t border-gray-100 flex items-center justify-between">
//                         <div className="flex items-center gap-2 text-sm text-gray-400 group-hover:text-blue-600 transition-colors font-semibold">
//                           <FolderOpen className="w-4.5 h-4.5" />
//                           Open Project
//                         </div>
//                         <ChevronRight
//                           className="w-6 h-6 text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-300"
//                           strokeWidth={2}
//                         />
//                       </div>
//                     </div>
//                   </article>
//                 );
//               })}

//               {/* No Search Results */}
//               {filteredProjects.length === 0 && projectSearchTerm && (
//                 <div className="col-span-full bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 p-12 text-center">
//                   <p className="text-sm text-gray-500 font-medium">
//                     No projects match{" "}
//                     <span className="font-bold text-gray-900">
//                       "{projectSearchTerm}"
//                     </span>
//                   </p>
//                 </div>
//               )}
//             </div>
//           )}
//         </section>
//       </div>

//       {/* MODALS */}
//       {selectedProject && (
//         <ManageProjectDepartmentsModal
//           open={manageDeptOpen}
//           project={selectedProject}
//           projectId={selectedProject.id}
//           onClose={() => {
//             setManageDeptOpen(false);
//             setSelectedProject(null);
//           }}
//           onUpdated={async () => {
//             try {
//               const res = await getCustomer(companyId);
//               setData({
//                 company: res.data.company || null,
//                 projects: res.data.projects || [],
//               });
//             } catch (err) {
//               toast.error("Failed to refresh projects");
//             }
//           }}
//         />
//       )}

//       <CreateProjectModal
//         open={createOpen}
//         customerId={company.id}
//         onClose={() => setCreateOpen(false)}
//         onCreated={async () => {
//           setCreateOpen(false);
//           setLoading(true);
//           try {
//             const res = await getCustomer(company.id);
//             const companyData = res.data || {};

//             setData({
//               company: companyData.company || null,
//               projects: companyData.projects || [],
//             });
//           } catch (err) {
//             console.error("Reload after create failed", err);
//           } finally {
//             setLoading(false);
//           }
//         }}
//       />

//       <style>{`
//         @keyframes fadeInUp {
//           from {
//             opacity: 0;
//             transform: translateY(20px);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

import React, { useEffect, useState } from "react";

import { useParams, useNavigate } from "react-router-dom";

import { useAdminApi } from "../../api/adminApi";

import { useProjectsApi } from "../../api/projectsApi";

import { useAuth } from "../../hooks/useAuth";

import CreateProjectModal from "../../components/modals/CreateProjectModal";

import ManageProjectDepartmentsModal from "../../components/modals/ManageProjectDepartmentsModal";

import Swal from "sweetalert2";

import { toast } from "react-toastify";

import { useBreadcrumb } from "../../context/BreadcrumbContext";

import {
  Building2,
  Calendar,
  Folder,
  FolderOpen,
  MoreVertical,
  ArrowLeft,
  Trash2,
  Plus,
  Search,
  CheckCircle,
  XCircle,
  Loader2,
  LayoutGrid,
  ChevronRight,
  Users,
  Pencil,
  Activity,
  Sparkles,
} from "lucide-react";

export default function CustomerProfile() {
  const { companyId } = useParams();

  const { getCustomer, deleteProject } = useAdminApi();

  const { renameProject } = useProjectsApi();

  const [createOpen, setCreateOpen] = useState(false);

  const [selectedProject, setSelectedProject] = useState(null);

  const [manageDeptOpen, setManageDeptOpen] = useState(false);

  const [openMenuProjectId, setOpenMenuProjectId] = useState(null);

  const [projectSearchTerm, setProjectSearchTerm] = useState("");

  const [data, setData] = useState({
    company: null,
    projects: [],
  });

  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const { isAdminLike } = useAuth();

  const { setBreadcrumb } = useBreadcrumb();

  // ================= FETCH =================
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        if (!isAdminLike) {
          navigate("/projects", {
            replace: true,
          });

          return;
        }

        const res = await getCustomer(companyId);

        if (cancelled) return;

        const companyData = res.data || {};

        setBreadcrumb([
          {
            label: "Customers",
            to: "/admin/customers",
          },
          {
            label: companyData.company?.name || "Customer",
          },
        ]);

        setData({
          company: companyData.company || null,
          projects: companyData.projects || [],
        });
      } catch (err) {
        if (cancelled) return;

        console.error("Load company profile error", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [companyId, isAdminLike, navigate, setBreadcrumb, getCustomer]);

  useEffect(() => {
    const close = () => setOpenMenuProjectId(null);

    window.addEventListener("click", close);

    return () => window.removeEventListener("click", close);
  }, []);

  // ================= DELETE =================
  const handleDeleteProject = async (projectId, name) => {
    const confirm = await Swal.fire({
      title: "Delete Project?",
      html: `
        <div class="mt-2">
          <div style="
            padding:14px;
            border-radius:16px;
            background:#fef2f2;
            color:#b91c1c;
            font-weight:600;
            font-size:14px;
          ">
            ${name}
          </div>

          <p style="
            margin-top:14px;
            color:#64748b;
            font-size:13px;
          ">
            This action cannot be undone.
          </p>
        </div>
      `,
      icon: "warning",
      showCancelButton: true,
      reverseButtons: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      buttonsStyling: false,
      customClass: {
        popup: "rounded-3xl shadow-2xl p-6",
        actions: "flex gap-3 mt-5",
        confirmButton: `
          bg-red-600 hover:bg-red-700
          text-white font-semibold
          px-5 py-2.5 rounded-xl transition
        `,
        cancelButton: `
          bg-slate-100 hover:bg-slate-200
          text-slate-700 font-semibold
          px-5 py-2.5 rounded-xl transition
        `,
      },
    });

    if (!confirm.isConfirmed) return;

    try {
      await deleteProject(projectId);

      setData((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== projectId),
      }));

      Swal.fire({
        title: "Deleted!",
        text: "Project removed successfully.",
        icon: "success",
        customClass: {
          popup: "rounded-3xl shadow-2xl",
          confirmButton: "rounded-xl px-6 py-2.5 font-semibold",
        },
      });
    } catch (err) {
      Swal.fire({
        title: "Error",
        text: "Failed to delete project.",
        icon: "error",
        customClass: {
          popup: "rounded-3xl shadow-2xl",
          confirmButton: "rounded-xl px-6 py-2.5 font-semibold",
        },
      });
    }
  };

  // ================= RENAME =================
  const handleRenameProject = async (projectId, currentName) => {
    const { value: newName } = await Swal.fire({
      title: "Rename Project",
      input: "text",
      inputValue: currentName,
      inputPlaceholder: "Enter new project name",
      showCancelButton: true,
      confirmButtonText: "Rename",
      customClass: {
        popup: "rounded-3xl shadow-2xl p-6",
        confirmButton: `
            bg-blue-600 hover:bg-blue-700
            text-white font-semibold
            px-5 py-2.5 rounded-xl transition
          `,
        cancelButton: `
            bg-slate-100 hover:bg-slate-200
            text-slate-700 font-semibold
            px-5 py-2.5 rounded-xl transition
          `,
        input:
          "rounded-2xl border border-slate-200 focus:ring-4 focus:ring-blue-100",
      },
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return "Project name cannot be empty";
        }
      },
    });

    if (!newName) return;

    try {
      await renameProject(projectId, newName);

      setData((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, name: newName } : p,
        ),
      }));

      toast.success("Project renamed successfully");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to rename project");
    }
  };

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="flex flex-col items-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-2xl">
            <Building2 className="h-12 w-12 text-white" />
          </div>

          <div className="mt-6 flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />

            <span className="text-sm font-medium text-slate-600">
              Loading customer workspace...
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ================= NOT FOUND =================
  if (!data.company) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-red-50">
            <XCircle className="h-12 w-12 text-red-500" />
          </div>

          <h2 className="mt-6 text-2xl font-bold text-slate-900">
            Company Not Found
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            This company doesn't exist or has been removed.
          </p>

          <button
            onClick={() => navigate("/admin/customers")}
            className="
              mt-8
              inline-flex
              items-center
              gap-2
              rounded-2xl
              bg-gradient-to-r
              from-blue-600
              to-indigo-600
              px-6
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
            <ArrowLeft className="h-4 w-4" />
            Back to Customers
          </button>
        </div>
      </div>
    );
  }

  const { company, projects } = data;

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(projectSearchTerm.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
      <div className="mx-auto flex w-full max-w-[1700px] flex-col gap-6">
        {/* ================= HERO ================= */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {/* Accent */}
          <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />

          <div className="p-6 md:p-8 xl:p-10">
            <div className="flex flex-col gap-8 xl:flex-row xl:items-start xl:justify-between">
              {/* Left */}
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 shadow-2xl shadow-indigo-500/20">
                    <span className="text-4xl font-black text-white">
                      {(company.name || "U").charAt(0).toUpperCase()}
                    </span>
                  </div>

                  <div className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white bg-emerald-500 shadow-lg">
                    <CheckCircle className="h-4 w-4 text-white" />
                  </div>
                </div>

                {/* Content */}
                <div>
                  <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    Customer Workspace
                  </div>

                  <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                    {company.name}
                  </h1>

                  <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <Building2 className="h-4 w-4" />
                    Customer Organization
                  </p>
                </div>
              </div>

              {/* CTA */}
              <div className="flex-shrink-0">
                <button
                  onClick={() => setCreateOpen(true)}
                  className="
                    inline-flex
                    items-center
                    justify-center
                    gap-2
                    rounded-2xl
                    bg-gradient-to-r
                    from-blue-600
                    via-indigo-600
                    to-violet-600
                    px-6
                    py-3.5
                    text-sm
                    font-semibold
                    text-white
                    shadow-xl
                    shadow-indigo-500/20
                    transition-all
                    hover:-translate-y-0.5
                    hover:shadow-2xl
                  "
                >
                  <Plus className="h-5 w-5" />
                  Create Project
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 xl:grid-cols-4">
              {/* Total */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-600">
                      Total Projects
                    </p>

                    <h2 className="mt-1 text-2xl font-black leading-none text-slate-900">
                      {projects.length}
                    </h2>
                  </div>

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-sm">
                    <Folder className="h-4 w-4 text-blue-600" />
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-600">
                      Status
                    </p>

                    <h2 className="mt-1 text-lg font-black leading-none text-slate-900">
                      {projects.length > 0 ? "Active" : "Empty"}
                    </h2>
                  </div>

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-sm">
                    <Activity className="h-4 w-4 text-emerald-600" />
                  </div>
                </div>
              </div>

              {/* Departments */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-violet-600">
                      Departments
                    </p>

                    <h2 className="mt-1 text-2xl font-black leading-none text-slate-900">
                      {projects.reduce(
                        (acc, p) => acc + (p.departments?.length || 0),
                        0,
                      )}
                    </h2>
                  </div>

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-sm">
                    <Users className="h-4 w-4 text-violet-600" />
                  </div>
                </div>
              </div>

              {/* Recent */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-600">
                      Recent
                    </p>

                    <h2 className="mt-1 text-lg font-black leading-none text-slate-900">
                      {
                        projects.filter((p) => {
                          const created = new Date(p.created_at);

                          const dayAgo = new Date(
                            Date.now() - 24 * 60 * 60 * 1000,
                          );

                          return created > dayAgo;
                        }).length
                      }{" "}
                      New
                    </h2>
                  </div>

                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-sm">
                    <Calendar className="h-4 w-4 text-amber-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= PROJECTS ================= */}
        <section className="space-y-5">
          {/* Header */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Left */}
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg shadow-indigo-500/20">
                <LayoutGrid className="h-6 w-6 text-white" />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-slate-900">Projects</h2>

                <p className="text-sm text-slate-500">
                  Manage customer projects and department access
                </p>
              </div>
            </div>

            {/* Search */}
            <div className="relative w-full lg:max-w-sm">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                placeholder="Search projects..."
                value={projectSearchTerm}
                onChange={(e) => setProjectSearchTerm(e.target.value)}
                className="
                  h-12
                  w-full
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  pl-11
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
          </div>

          {/* Empty */}
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-24 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-slate-100">
                <FolderOpen className="h-12 w-12 text-slate-400" />
              </div>

              <h3 className="mt-6 text-2xl font-bold text-slate-900">
                No Projects Yet
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                Create your first project for this customer organization.
              </p>

              <button
                onClick={() => setCreateOpen(true)}
                className="
                  mt-8
                  inline-flex
                  items-center
                  gap-2
                  rounded-2xl
                  bg-gradient-to-r
                  from-blue-600
                  to-indigo-600
                  px-6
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
                <Plus className="h-5 w-5" />
                Create First Project
              </button>
            </div>
          ) : (
            <>
              {/* Grid */}
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {filteredProjects.map((project, index) => {
                  const accentColors = [
                    {
                      bar: "from-blue-500 to-indigo-500",
                      icon: "from-blue-500 to-indigo-600",
                    },
                    {
                      bar: "from-violet-500 to-purple-500",
                      icon: "from-violet-500 to-purple-600",
                    },
                    {
                      bar: "from-emerald-500 to-teal-500",
                      icon: "from-emerald-500 to-teal-600",
                    },
                    {
                      bar: "from-amber-500 to-orange-500",
                      icon: "from-amber-500 to-orange-600",
                    },
                    {
                      bar: "from-rose-500 to-pink-500",
                      icon: "from-rose-500 to-pink-600",
                    },
                  ];

                  const color = accentColors[index % accentColors.length];

                  return (
                    <article
                      key={project.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        if (!project.created_at) {
                          toast.info(
                            "Project is initializing, please wait a moment",
                          );

                          return;
                        }

                        navigate(`/projects/${project.id}/folders`);
                      }}
                      className="
                          group
                          relative
                          overflow-hidden
                          rounded-3xl
                          border
                          border-slate-200
                          bg-white
                          shadow-sm
                          transition-all
                          duration-300
                          hover:-translate-y-1
                          hover:shadow-2xl
                          cursor-pointer
                        "
                    >
                      {/* Accent */}
                      <div
                        className={`h-1 w-full bg-gradient-to-r ${color.bar}`}
                      />

                      <div className="p-6">
                        <div className="flex items-start gap-4">
                          {/* Icon */}
                          <div
                            className={`
                                flex
                                h-16
                                w-16
                                flex-shrink-0
                                items-center
                                justify-center
                                rounded-2xl
                                bg-gradient-to-br
                                ${color.icon}
                                shadow-xl
                                transition-transform
                                duration-300
                                group-hover:scale-105
                              `}
                          >
                            <Folder className="h-8 w-8 text-white group-hover:hidden" />

                            <FolderOpen className="hidden h-8 w-8 text-white group-hover:block" />
                          </div>

                          {/* Content */}
                          <div className="min-w-0 flex-1">
                            <h3
                              className="
                                  truncate
                                  text-2xl
                                  font-bold
                                  tracking-tight
                                  text-slate-900
                                  transition-colors
                                  duration-300
                                  group-hover:text-indigo-600
                                "
                              title={project.name}
                            >
                              {project.name}
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                              Customer Project
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              {project.created_at ? (
                                <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                                  <Calendar className="h-3.5 w-3.5 text-slate-400" />

                                  {new Date(
                                    project.created_at,
                                  ).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  })}
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  Initializing…
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-2">
                            {/* Departments */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();

                                setSelectedProject(project);

                                setManageDeptOpen(true);
                              }}
                              className="
                                  inline-flex
                                  items-center
                                  gap-2
                                  rounded-2xl
                                  border
                                  border-blue-200
                                  bg-blue-50
                                  px-4
                                  py-2.5
                                  text-sm
                                  font-semibold
                                  text-blue-600
                                  transition-all
                                  hover:bg-blue-100
                                "
                            >
                              <Users className="h-4 w-4" />

                              <span className="hidden sm:inline">Depts</span>
                            </button>

                            {/* Menu */}
                            <div className="relative">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();

                                  setOpenMenuProjectId(
                                    openMenuProjectId === project.id
                                      ? null
                                      : project.id,
                                  );
                                }}
                                className="
                                    rounded-2xl
                                    p-2.5
                                    text-slate-400
                                    transition-all
                                    hover:bg-slate-100
                                    hover:text-slate-700
                                  "
                              >
                                <MoreVertical className="h-5 w-5" />
                              </button>

                              {openMenuProjectId === project.id && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="
                                      absolute
                                      right-0
                                      z-30
                                      mt-2
                                      min-w-[220px]
                                      rounded-2xl
                                      border
                                      border-slate-200
                                      bg-white
                                      p-2
                                      shadow-2xl
                                    "
                                >
                                  {/* Rename */}
                                  <button
                                    onClick={() => {
                                      setOpenMenuProjectId(null);

                                      handleRenameProject(
                                        project.id,
                                        project.name,
                                      );
                                    }}
                                    className="
                                        flex
                                        w-full
                                        items-center
                                        gap-3
                                        rounded-xl
                                        px-3
                                        py-3
                                        text-sm
                                        font-semibold
                                        text-slate-700
                                        transition-all
                                        hover:bg-blue-50
                                        hover:text-blue-700
                                      "
                                  >
                                    <div className="rounded-lg bg-blue-100 p-2">
                                      <Pencil className="h-4 w-4 text-blue-600" />
                                    </div>
                                    Rename Project
                                  </button>

                                  <div className="my-2 h-px bg-slate-100" />

                                  {/* Delete */}
                                  <button
                                    onClick={() => {
                                      setOpenMenuProjectId(null);

                                      handleDeleteProject(
                                        project.id,
                                        project.name,
                                      );
                                    }}
                                    className="
                                        flex
                                        w-full
                                        items-center
                                        gap-3
                                        rounded-xl
                                        px-3
                                        py-3
                                        text-sm
                                        font-semibold
                                        text-red-600
                                        transition-all
                                        hover:bg-red-50
                                      "
                                  >
                                    <div className="rounded-lg bg-red-100 p-2">
                                      <Trash2 className="h-4 w-4 text-red-600" />
                                    </div>
                                    Delete Project
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Footer */}
                        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors duration-300 group-hover:text-indigo-600">
                            <FolderOpen className="h-4 w-4" />
                            Open Project
                          </div>

                          <ChevronRight className="h-5 w-5 text-slate-300 transition-all duration-300 group-hover:translate-x-1 group-hover:text-indigo-600" />
                        </div>
                      </div>
                    </article>
                  );
                })}

                {/* No Results */}
                {filteredProjects.length === 0 && projectSearchTerm && (
                  <div className="col-span-full rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <Search className="mx-auto h-10 w-10 text-slate-300" />

                    <p className="mt-4 text-sm font-medium text-slate-500">
                      No projects match{" "}
                      <span className="font-bold text-slate-900">
                        "{projectSearchTerm}"
                      </span>
                    </p>
                  </div>
                )}
              </div>

              {/* Footer */}
              {filteredProjects.length > 0 && (
                <div className="flex justify-center pt-2">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
                    <Sparkles className="h-4 w-4 text-indigo-500" />

                    <span className="text-sm text-slate-500">
                      Showing{" "}
                      <span className="font-semibold text-indigo-600">
                        {filteredProjects.length}
                      </span>{" "}
                      projects
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* ================= MODALS ================= */}

      {selectedProject && (
        <ManageProjectDepartmentsModal
          open={manageDeptOpen}
          project={selectedProject}
          projectId={selectedProject.id}
          onClose={() => {
            setManageDeptOpen(false);

            setSelectedProject(null);
          }}
          onUpdated={async () => {
            try {
              const res = await getCustomer(companyId);

              setData({
                company: res.data.company || null,
                projects: res.data.projects || [],
              });
            } catch (err) {
              toast.error("Failed to refresh projects");
            }
          }}
        />
      )}

      <CreateProjectModal
        open={createOpen}
        customerId={company.id}
        onClose={() => setCreateOpen(false)}
        onCreated={async () => {
          setCreateOpen(false);

          setLoading(true);

          try {
            const res = await getCustomer(company.id);

            const companyData = res.data || {};

            setData({
              company: companyData.company || null,
              projects: companyData.projects || [],
            });
          } catch (err) {
            console.error("Reload after create failed", err);
          } finally {
            setLoading(false);
          }
        }}
      />
    </div>
  );
}
