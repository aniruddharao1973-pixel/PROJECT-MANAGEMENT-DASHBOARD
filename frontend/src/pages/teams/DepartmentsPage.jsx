// // frontend/src/pages/teams/DepartmentsPage.jsx
// import React, { useEffect, useState } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import EditDepartmentModal from "../../components/modals/EditDepartmentModal";
// import AddDepartmentMemberModal from "../../components/modals/AddDepartmentMemberModal";
// import DepartmentMembersModal from "../../components/modals/DepartmentMembersModal";

// import { useBreadcrumb } from "../../context/BreadcrumbContext";
// import { Trash2 } from "lucide-react";
// import Swal from "sweetalert2";

// import {
//   Building2,
//   Mail,
//   Plus,
//   Users,
//   Sparkles,
//   Loader2,
//   Clock,
//   MoreVertical,
//   Shield,
//   Activity,
//   Zap,
//   Star,
//   FolderOpen,
//   Hash,
//   Calendar,
// } from "lucide-react";
// import CreateDepartmentModal from "../../components/modals/CreateDepartmentModal";
// import { useDepartmentsApi } from "../../api/departmentsApi";

// export default function DepartmentsPage() {
//   const { getDepartments, deleteDepartment } = useDepartmentsApi();

//   const navigate = useNavigate();
//   const location = useLocation();

//   const { setBreadcrumb } = useBreadcrumb();

//   const [departments, setDepartments] = useState([]);

//   const [loading, setLoading] = useState(true);
//   const [createOpen, setCreateOpen] = useState(false);
//   const [editOpen, setEditOpen] = useState(false);
//   const [selectedDepartment, setSelectedDepartment] = useState(null);
//   const [openMenuId, setOpenMenuId] = useState(null);

//   const [addMemberOpen, setAddMemberOpen] = useState(false);
//   const [addMemberDepartment, setAddMemberDepartment] = useState(null);

//   const [membersOpen, setMembersOpen] = useState(false);
//   const [membersDepartment, setMembersDepartment] = useState(null);

//   const loadDepartments = async () => {
//     try {
//       setLoading(true);

//       // console.log("🔄 Reloading departments from API...");

//       const res = await getDepartments();

//       // console.log("📥 Fresh departments response:", res.data);

//       // Force new reference
//       setDepartments(() => [...res.data]);
//     } catch (err) {
//       console.error("Departments load error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadDepartments();
//   }, []);

//   // ==============================
//   // SET GLOBAL BREADCRUMB
//   // ==============================
//   useEffect(() => {
//     setBreadcrumb([{ label: "Teams", to: "/teams" }, { label: "Departments" }]);
//   }, [location.pathname]);

//   useEffect(() => {
//     const handleClickOutside = () => setOpenMenuId(null);
//     window.addEventListener("click", handleClickOutside);
//     return () => window.removeEventListener("click", handleClickOutside);
//   }, []);

//   // Skeleton Loader Component
//   const SkeletonCard = () => (
//     <div className="relative bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-slate-200/60 animate-pulse overflow-hidden">
//       <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-shimmer" />
//       <div className="space-y-3 sm:space-y-4">
//         <div className="flex justify-between items-start">
//           <div className="w-12 h-12 sm:w-14 sm:h-14 bg-slate-200 rounded-xl sm:rounded-2xl" />
//           <div className="w-7 h-7 sm:w-8 sm:h-8 bg-slate-100 rounded-full" />
//         </div>
//         <div className="space-y-2 sm:space-y-3">
//           <div className="h-4 sm:h-5 bg-slate-200 rounded-lg w-3/4" />
//           <div className="h-3 sm:h-4 bg-slate-100 rounded-lg w-1/2" />
//         </div>
//         <div className="pt-3 sm:pt-4 border-t border-slate-100">
//           <div className="flex justify-between items-center">
//             <div className="h-3 bg-slate-100 rounded w-14 sm:w-16" />
//             <div className="flex -space-x-2">
//               {[1, 2, 3].map((i) => (
//                 <div
//                   key={i}
//                   className="w-5 h-5 sm:w-6 sm:h-6 bg-slate-200 rounded-full"
//                 />
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );

//   const handleDeleteDepartment = async (dept) => {
//     // const result = await Swal.fire({
//     //   title: "Delete department?",
//     //   text: `This will remove permanently "${dept.name}" from departments.`,
//     //   icon: "warning",
//     //   showCancelButton: true,
//     //   confirmButtonColor: "#dc2626",
//     //   cancelButtonColor: "#64748b",
//     //   confirmButtonText: "Yes, delete",
//     //   cancelButtonText: "Cancel",
//     // });

//     const result = await Swal.fire({
//       title: "Delete department?",
//       html: `
//     <p>This action will <b>permanently delete:</b></p>
//     <div style="
//       margin-top:10px;
//       padding:12px;
//       border-radius:10px;
//       background:#fef2f2;
//       color:#b91c1c;
//       font-weight:500;
//     ">
//       "${dept.name}"
//     </div>
//     <p style="margin-top:10px;font-size:13px;color:#6b7280;">
//       You won't be able to recover this later.
//     </p>
//   `,
//       icon: "warning",
//       iconColor: "#dc2626",

//       showCancelButton: true,
//       reverseButtons: true,

//       confirmButtonText: "🗑 Yes, delete it",
//       cancelButtonText: "Cancel",

//       buttonsStyling: false, // important for custom styles

//       customClass: {
//         popup: "rounded-xl shadow-xl p-6",
//         actions: "flex gap-3 justify-center mt-4",

//         confirmButton: `
//       bg-red-600 hover:bg-red-700
//       text-white font-medium
//       px-5 py-2 rounded-lg
//       transition
//     `,
//         cancelButton: `
//       bg-gray-100 hover:bg-gray-200
//       text-gray-700 font-medium
//       px-5 py-2 rounded-lg
//       transition
//     `,
//       },
//     });

//     if (!result.isConfirmed) return;

//     try {
//       await deleteDepartment(dept.id);
//       Swal.fire("Deleted!", "Department has been deleted.", "success");
//       loadDepartments();
//     } catch (err) {
//       Swal.fire(
//         "Error",
//         err?.response?.data?.message || "Failed to delete department",
//         "error",
//       );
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
//               Loading Departments
//             </h2>
//             <p className="text-xs sm:text-sm lg:text-base text-gray-500">
//               Please wait we are about to Fetch Department details and
//               projects...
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
//     <div className="w-full min-h-[calc(100vh-60px)] sm:min-h-[calc(100vh-70px)] lg:min-h-[calc(100vh-80px)] bg-gradient-to-br from-slate-50 via-white to-purple-50/30 relative overflow-hidden">
//       {/* Decorative background elements */}
//       <div className="absolute inset-0 overflow-hidden pointer-events-none">
//         <div className="absolute -top-20 -right-20 sm:-top-40 sm:-right-40 w-40 h-40 sm:w-60 sm:h-60 lg:w-80 lg:h-80 bg-blue-400 rounded-full opacity-5 blur-2xl sm:blur-3xl"></div>
//         <div className="absolute -bottom-20 -left-20 sm:-bottom-40 sm:-left-40 w-40 h-40 sm:w-60 sm:h-60 lg:w-80 lg:h-80 bg-purple-400 rounded-full opacity-5 blur-2xl sm:blur-3xl"></div>
//         <div className="absolute top-1/3 left-1/3 w-48 h-48 sm:w-72 sm:h-72 lg:w-96 lg:h-96 bg-gradient-to-r from-indigo-300 to-violet-300 rounded-full opacity-5 blur-2xl sm:blur-3xl"></div>
//       </div>

//       {/* Scrollable Content Area */}
//       <div className="relative overflow-visible overflow-x-hidden">
//         <div className="px-3 py-4 sm:px-4 sm:py-6 md:px-6 lg:px-8 xl:px-12 2xl:px-16">
//           <div className="max-w-7xl mx-auto">
//             {/* Header Section */}
//             <div className="mb-6 sm:mb-8 space-y-4 sm:space-y-6">
//               {/* Badges */}
//               <div className="flex flex-wrap items-center gap-2 sm:gap-3 animate-fadeIn">
//                 {/* Department Management */}
//                 <div
//                   className="group inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2
//     bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50
//     border border-blue-200/60
//     rounded-full
//     shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300"
//                 >
//                   <div className="relative">
//                     <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 group-hover:rotate-12 transition-transform duration-300" />
//                     <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 sm:w-2 sm:h-2 bg-blue-500 rounded-full animate-pulse"></div>
//                   </div>

//                   <span className="text-xs font-semibold text-blue-700">
//                     Department Management
//                   </span>
//                 </div>

//                 {/* Department Count */}
//                 {departments.length > 0 && (
//                   <div
//                     className="group inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2
//       bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50
//       border border-blue-200/60
//       rounded-full
//       text-xs font-semibold
//       text-blue-700
//       shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300"
//                   >
//                     <span className="p-0.5 sm:p-1 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 group-hover:rotate-180 transition-transform duration-500">
//                       <Hash className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
//                     </span>

//                     <span>
//                       {departments.length}{" "}
//                       {departments.length === 1 ? "Department" : "Departments"}
//                     </span>
//                   </div>
//                 )}

//                 {/* Date */}
//                 <div
//                   className="hidden sm:inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2
//     bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50
//     border border-blue-200/60
//     rounded-full
//     text-xs font-semibold
//     text-blue-700
//     shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300"
//                 >
//                   <span className="p-0.5 sm:p-1 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 group-hover:rotate-12 transition-transform duration-300">
//                     <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
//                   </span>

//                   <span>
//                     {new Date().toLocaleDateString("en-US", {
//                       month: "short",
//                       day: "numeric",
//                       year: "numeric",
//                     })}
//                   </span>
//                 </div>
//               </div>

//               {/* Title and Action */}
//               <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
//                 <div className="space-y-1.5 sm:space-y-2">
//                   <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
//                     <span className="text-gray-900">Departments</span>
//                   </h1>
//                   <p className="text-slate-600 text-sm sm:text-base md:text-lg max-w-2xl">
//                     Manage internal teams and their projects across the
//                     organization
//                   </p>
//                 </div>

//                 <button
//                   onClick={() => setCreateOpen(true)}
//                   className="group relative inline-flex items-center justify-center
//              px-4 py-2.5 sm:px-5 sm:py-2.5 md:px-6 md:py-3
//              bg-gradient-to-r from-blue-600 to-indigo-600
//              hover:from-blue-700 hover:to-indigo-700
//              text-white font-semibold text-sm sm:text-base
//              rounded-lg sm:rounded-xl
//              shadow-lg shadow-indigo-500/25
//              transition-all duration-300
//              hover:shadow-xl hover:shadow-indigo-500/30
//              hover:-translate-y-0.5 active:translate-y-0
//              w-full sm:w-auto"
//                 >
//                   <Plus className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5 sm:mr-2 transition-transform duration-300 group-hover:rotate-90" />
//                   <span>Create Department</span>
//                   <Sparkles className="absolute -top-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 text-yellow-300 animate-pulse" />
//                 </button>
//               </div>
//             </div>

//             {/* Statistics Cards */}
//             {!loading && departments.length > 0 && (
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
//                 {/* ================= TOTAL DEPARTMENTS ================= */}
//                 <div className="group relative bg-white/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-slate-200/60 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
//                   {/* Background */}
//                   <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

//                   <div className="relative flex items-center justify-between">
//                     {/* TEXT */}
//                     <div>
//                       <p className="text-xs font-medium text-slate-500 mb-1 group-hover:text-blue-600 transition-colors">
//                         Total Departments
//                       </p>

//                       <p className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-500 via-indigo-500 to-indigo-600 bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300 inline-block">
//                         {departments.length}
//                       </p>
//                     </div>

//                     {/* ICON */}
//                     <div className="relative">
//                       <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-indigo-500 to-indigo-600 rounded-lg sm:rounded-xl blur-lg opacity-0 group-hover:opacity-60 transition-opacity duration-300"></div>

//                       <div className="relative p-2.5 sm:p-3 bg-gradient-to-br from-blue-100 via-indigo-100 to-indigo-100 rounded-lg sm:rounded-xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-md shadow-indigo-500/20">
//                         <Building2 className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-600" />
//                       </div>
//                     </div>
//                   </div>

//                   {/* Progress */}
//                   <div className="relative mt-3 sm:mt-4 h-1 bg-slate-100 rounded-full overflow-hidden">
//                     <div
//                       className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-1000 ease-out group-hover:w-full"
//                       style={{ width: "70%" }}
//                     ></div>
//                   </div>
//                 </div>

//                 {/* ================= ADD MEMBERS ================= */}
//                 <div
//                   onClick={() => {
//                     setAddMemberDepartment(null);
//                     setAddMemberOpen(true);
//                   }}
//                   className="group cursor-pointer relative overflow-hidden rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-indigo-200/40 bg-gradient-to-br from-white/70 via-blue-50/40 to-indigo-50/30 backdrop-blur-sm shadow-sm transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-indigo-300 sm:col-span-2 lg:col-span-1"
//                 >
//                   {/* Shine */}
//                   <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>

//                   {/* Hover overlay */}
//                   <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 to-indigo-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

//                   <div className="relative flex items-center justify-between">
//                     {/* TEXT */}
//                     <div className="space-y-0.5 sm:space-y-1">
//                       <p className="text-xs font-semibold tracking-wide text-indigo-700 group-hover:text-indigo-800 transition-colors">
//                         Add Members
//                       </p>
//                       <p className="text-[10px] sm:text-[11px] text-slate-500 group-hover:text-slate-600 transition-colors">
//                         Invite Members to departments
//                       </p>
//                     </div>

//                     {/* ICON */}
//                     <div className="relative p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md shadow-indigo-500/20 transition-all duration-300 group-hover:scale-110 group-hover:rotate-12">
//                       <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
//                       <div className="absolute -top-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-400 rounded-full border-2 border-white animate-pulse"></div>
//                     </div>
//                   </div>

//                   {/* Progress */}
//                   <div className="relative mt-3 sm:mt-4 flex items-center gap-1.5 sm:gap-2">
//                     <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
//                       <div
//                         className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full group-hover:animate-pulse"
//                         style={{ width: "60%" }}
//                       ></div>
//                     </div>

//                     <span className="text-[9px] sm:text-[10px] font-medium text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
//                       Click to add
//                     </span>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* Main Content Grid */}
//             {departments.length === 0 ? (
//               /* Empty State */
//               <div className="flex flex-col items-center justify-center py-16 sm:py-20 md:py-24 px-4">
//                 <div className="relative">
//                   <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur-xl sm:blur-2xl opacity-20 animate-pulse"></div>
//                   <div className="relative inline-flex p-4 sm:p-5 md:p-6 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full shadow-inner">
//                     <Building2 className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-indigo-600" />
//                   </div>
//                 </div>

//                 <h3 className="mt-4 sm:mt-6 text-xl sm:text-2xl font-bold text-slate-900">
//                   No departments yet
//                 </h3>
//                 <p className="mt-2 text-sm sm:text-base text-slate-600 text-center max-w-xs sm:max-w-md px-4">
//                   Get started by creating your first department to organize your
//                   teams and projects
//                 </p>

//                 <button
//                   onClick={() => setCreateOpen(true)}
//                   className="mt-6 sm:mt-8 inline-flex items-center px-5 py-2.5 sm:px-6 sm:py-3
//                            bg-gradient-to-r from-indigo-600 to-purple-600
//                            hover:from-indigo-700 hover:to-purple-700
//                            text-white font-semibold text-sm sm:text-base rounded-lg sm:rounded-xl
//                            shadow-lg transition-all duration-300
//                            hover:shadow-xl hover:-translate-y-0.5"
//                 >
//                   <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5 sm:mr-2" />
//                   Create First Department
//                 </button>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4 md:gap-5 lg:gap-6 pb-6 sm:pb-8">
//                 {departments.map((dept, index) => (
//                   <div
//                     key={dept.id}
//                     className="group relative bg-white rounded-xl sm:rounded-2xl p-4 sm:p-5 md:p-6
//     border border-slate-200/60
//     shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 sm:hover:shadow-2xl
//     transition-all duration-300
//     hover:-translate-y-1 sm:hover:-translate-y-2
//     cursor-pointer
//     overflow-hidden"
//                     onClick={(e) => {
//                       if (e.target.closest('[data-action="view-members"]'))
//                         return;
//                       navigate(`/teams/departments/${dept.id}/projects`);
//                     }}
//                     style={{
//                       animationDelay: `${index * 50}ms`,
//                       animation: "slideUp 0.4s ease-out forwards",
//                     }}
//                   >
//                     {/* Border glow */}
//                     <div
//                       className="absolute inset-0 rounded-xl sm:rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
//                       style={{
//                         background:
//                           "linear-gradient(90deg, #2563EB, #4F46E5, #2563EB)",
//                         backgroundSize: "200% 100%",
//                         animation: "gradient 3s ease infinite",
//                         padding: "1px",
//                         WebkitMask:
//                           "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
//                         WebkitMaskComposite: "xor",
//                         maskComposite: "exclude",
//                       }}
//                     ></div>

//                     {/* Overlay */}
//                     <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/40 via-transparent to-blue-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

//                     {/* Ambient glow */}
//                     <div className="pointer-events-none absolute -top-4 -right-4 sm:-top-6 sm:-right-6 w-24 h-24 sm:w-32 sm:h-32 bg-gradient-to-br from-blue-300/20 to-indigo-300/20 rounded-full blur-2xl sm:blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

//                     {/* Content */}
//                     <div className="relative">
//                       {/* HEADER */}
//                       <div className="flex justify-between items-start mb-4 sm:mb-5">
//                         {/* Icon */}
//                         <div className="relative">
//                           <div className="absolute inset-0 rounded-xl sm:rounded-2xl bg-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

//                           <div className="relative p-2.5 sm:p-3 md:p-3.5 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md transition-all duration-300 group-hover:shadow-lg">
//                             <Building2 className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white" />
//                           </div>
//                         </div>

//                         {/* Menu */}
//                         <div className="relative">
//                           <button
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               setOpenMenuId(
//                                 openMenuId === dept.id ? null : dept.id,
//                               );
//                             }}
//                             className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-slate-100/50 hover:bg-gradient-to-br hover:from-blue-100 hover:to-indigo-100
//               text-slate-500 hover:text-indigo-600 transition-all duration-300 hover:scale-110 hover:rotate-90 shadow-sm hover:shadow-md"
//                           >
//                             <MoreVertical className="w-4 h-4 sm:w-5 sm:h-5" />
//                           </button>

//                           {openMenuId === dept.id && (
//                             <div
//                               onClick={(e) => e.stopPropagation()}
//                               className="absolute right-0 mt-2 bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-xl sm:rounded-2xl shadow-2xl shadow-slate-300/50 z-20 p-1.5 sm:p-2 flex items-center justify-center gap-2"
//                             >
//                               <button
//                                 onClick={() => {
//                                   setOpenMenuId(null);
//                                   handleDeleteDepartment(dept);
//                                 }}
//                                 className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-lg sm:rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all duration-300 hover:scale-110"
//                               >
//                                 <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
//                               </button>
//                             </div>
//                           )}
//                         </div>
//                       </div>

//                       {/* TITLE */}
//                       <div className="flex items-start justify-between gap-2 sm:gap-3 mb-2.5 sm:mb-3">
//                         <h3 className="text-base sm:text-lg md:text-xl font-bold text-slate-900 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-indigo-600 group-hover:bg-clip-text transition-all duration-300">
//                           {dept.name}
//                         </h3>

//                         <button
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             setSelectedDepartment(dept);
//                             setEditOpen(true);
//                           }}
//                           className="p-1.5 sm:p-2 rounded-lg bg-gradient-to-br from-slate-100 to-slate-50 hover:from-blue-100 hover:to-indigo-100 text-slate-500 hover:text-indigo-600 transition-all duration-300 hover:scale-110 hover:-rotate-12 shadow-sm hover:shadow-md"
//                         >
//                           <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
//                         </button>
//                       </div>

//                       {/* MEMBERS */}
//                       {dept.email ? (
//                         <div
//                           data-action="view-members"
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             setMembersDepartment(dept);
//                             setMembersOpen(true);
//                           }}
//                           className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium bg-gradient-to-r from-blue-50 to-indigo-50 text-indigo-600 hover:from-blue-100 hover:to-indigo-100 cursor-pointer mb-3 sm:mb-4 transition-all duration-300 hover:scale-105 hover:shadow-md border border-blue-100"
//                         >
//                           <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
//                           <span className="truncate">View Members</span>
//                           <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-green-400 rounded-full animate-pulse"></div>
//                         </div>
//                       ) : (
//                         <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm text-slate-400 bg-slate-50 mb-3 sm:mb-4 border border-slate-100">
//                           <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
//                           <span>No email configured</span>
//                         </div>
//                       )}

//                       {/* FOOTER */}
//                       <div className="pt-3 sm:pt-4 border-t border-slate-100 group-hover:border-indigo-100 transition-colors duration-300">
//                         <div className="flex items-center gap-1.5 sm:gap-2">
//                           <div className="p-1 sm:p-1.5 rounded-lg bg-slate-50 group-hover:bg-gradient-to-br group-hover:from-blue-50 group-hover:to-indigo-50 transition-all duration-300">
//                             <FolderOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 group-hover:text-indigo-500" />
//                           </div>
//                           <span className="text-xs font-medium text-slate-500 group-hover:text-indigo-600">
//                             View Projects
//                           </span>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       <CreateDepartmentModal
//         open={createOpen}
//         onClose={() => setCreateOpen(false)}
//         onSuccess={loadDepartments}
//       />

//       <EditDepartmentModal
//         open={editOpen}
//         department={selectedDepartment}
//         onClose={() => {
//           setEditOpen(false);
//           setSelectedDepartment(null);

//           // EXTRA SAFETY REFRESH
//           loadDepartments();
//         }}
//         onSuccess={() => {
//           loadDepartments();
//         }}
//       />

//       <AddDepartmentMemberModal
//         open={addMemberOpen}
//         onClose={() => {
//           setAddMemberOpen(false);
//           setAddMemberDepartment(null);
//         }}
//         departments={departments}
//         defaultDepartmentId={addMemberDepartment?.id}
//         onSuccess={loadDepartments}
//       />

//       <DepartmentMembersModal
//         open={membersOpen}
//         department={membersDepartment}
//         onClose={() => {
//           setMembersOpen(false);
//           setMembersDepartment(null);
//         }}
//       />

//       {/* Animations */}
//       <style>{`
//   @keyframes slideUp {
//     from {
//       opacity: 0;
//       transform: translateY(20px);
//     }
//     to {
//       opacity: 1;
//       transform: translateY(0);
//     }
//   }

//   @keyframes shimmer {
//     100% {
//       transform: translateX(100%);
//     }
//   }

//   @keyframes gradient {
//     0%, 100% {
//       background-position: 0% 50%;
//     }
//     50% {
//       background-position: 100% 50%;
//     }
//   }

//   @keyframes slideInRight {
//     from {
//       opacity: 0;
//       transform: translateX(10px);
//     }
//     to {
//       opacity: 1;
//       transform: translateX(0);
//     }
//   }

//   @keyframes fadeIn {
//     from {
//       opacity: 0;
//     }
//     to {
//       opacity: 1;
//     }
//   }

//   .animate-shimmer {
//     animation: shimmer 2s infinite;
//   }

//   .animate-fadeIn {
//     animation: fadeIn 0.6s ease-out;
//   }

// `}</style>
//     </div>
//   );
// }

import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import EditDepartmentModal from "../../components/modals/EditDepartmentModal";
import AddDepartmentMemberModal from "../../components/modals/AddDepartmentMemberModal";
import DepartmentMembersModal from "../../components/modals/DepartmentMembersModal";
import CreateDepartmentModal from "../../components/modals/CreateDepartmentModal";

import { useBreadcrumb } from "../../context/BreadcrumbContext";
import { useDepartmentsApi } from "../../api/departmentsApi";

import Swal from "sweetalert2";

import {
  Building2,
  Mail,
  Plus,
  Users,
  Loader2,
  Clock,
  MoreVertical,
  Shield,
  FolderOpen,
  Hash,
  Trash2,
  ArrowRight,
} from "lucide-react";

export default function DepartmentsPage() {
  const { getDepartments, deleteDepartment } = useDepartmentsApi();

  const navigate = useNavigate();

  const location = useLocation();

  const { setBreadcrumb } = useBreadcrumb();

  const [departments, setDepartments] = useState([]);

  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);

  const [editOpen, setEditOpen] = useState(false);

  const [selectedDepartment, setSelectedDepartment] = useState(null);

  const [openMenuId, setOpenMenuId] = useState(null);

  const [addMemberOpen, setAddMemberOpen] = useState(false);

  const [addMemberDepartment, setAddMemberDepartment] = useState(null);

  const [membersOpen, setMembersOpen] = useState(false);

  const [membersDepartment, setMembersDepartment] = useState(null);

  const loadDepartments = async () => {
    try {
      setLoading(true);

      const res = await getDepartments();

      setDepartments(() => [...res.data]);
    } catch (err) {
      console.error("Departments load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  useEffect(() => {
    setBreadcrumb([{ label: "Teams", to: "/teams" }, { label: "Departments" }]);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);

    window.addEventListener("click", handleClickOutside);

    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  const handleDeleteDepartment = async (dept) => {
    const result = await Swal.fire({
      title: "Delete department?",
      html: `
        <div style="margin-top:8px;">
          <div style="
            padding:14px;
            border-radius:14px;
            background:#fef2f2;
            color:#b91c1c;
            font-weight:600;
            font-size:14px;
          ">
            ${dept.name}
          </div>

          <p style="
            margin-top:12px;
            color:#64748b;
            font-size:13px;
          ">
            This action cannot be undone.
          </p>
        </div>
      `,
      icon: "warning",
      iconColor: "#dc2626",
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

    if (!result.isConfirmed) return;

    try {
      await deleteDepartment(dept.id);

      Swal.fire("Deleted!", "Department deleted successfully.", "success");

      loadDepartments();
    } catch (err) {
      Swal.fire(
        "Error",
        err?.response?.data?.message || "Failed to delete department",
        "error",
      );
    }
  };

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
              Loading departments...
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
      <div className="mx-auto flex w-full max-w-[1700px] flex-col gap-6">
        {/* HEADER */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-7">
          {/* Top */}
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            {/* Left */}
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg">
                <Building2 className="h-7 w-7 text-white" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    Department Management
                  </div>

                  <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {departments.length} Departments
                  </div>

                  <div className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 md:flex md:items-center md:gap-1">
                    <Clock className="h-3 w-3" />

                    {new Date().toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </div>
                </div>

                <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                  Departments
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
                  Manage internal teams, department members and project access
                  across the organization.
                </p>
              </div>
            </div>

            {/* Right */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => {
                  setAddMemberDepartment(null);
                  setAddMemberOpen(true);
                }}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  px-5
                  py-3
                  text-sm
                  font-semibold
                  text-slate-700
                  shadow-sm
                  transition-all
                  hover:border-indigo-200
                  hover:bg-indigo-50
                  hover:text-indigo-700
                "
              >
                <Mail className="h-4 w-4" />
                Add Members
              </button>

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
                <Plus className="h-4 w-4" />
                Create Department
              </button>
            </div>
          </div>
        </div>

        {/* STATS */}
        {departments.length > 0 && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {/* Total */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Total Departments
                  </p>

                  <h2 className="mt-2 text-4xl font-bold tracking-tight text-slate-900">
                    {departments.length}
                  </h2>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <Building2 className="h-7 w-7" />
                </div>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-blue-600 to-indigo-600" />
              </div>
            </div>

            {/* Members */}
            <button
              onClick={() => {
                setAddMemberDepartment(null);
                setAddMemberOpen(true);
              }}
              className="
                group
                rounded-3xl
                border
                border-slate-200
                bg-white
                p-5
                text-left
                shadow-sm
                transition-all
                hover:-translate-y-1
                hover:shadow-lg
              "
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Invite Members
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Add department users and collaborators
                  </p>
                </div>

                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-transform duration-300 group-hover:scale-105">
                  <Users className="h-7 w-7" />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                <span className="text-sm font-semibold text-indigo-600">
                  Open Member Management
                </span>

                <ArrowRight className="h-5 w-5 text-indigo-600 transition-transform duration-300 group-hover:translate-x-1" />
              </div>
            </button>
          </div>
        )}

        {/* EMPTY */}
        {departments.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-24 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-slate-100">
              <Building2 className="h-12 w-12 text-slate-400" />
            </div>

            <h3 className="mt-6 text-2xl font-bold text-slate-800">
              No departments yet
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
              Create your first department to organize teams, members and
              projects.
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
              <Plus className="h-4 w-4" />
              Create Department
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {departments.map((dept) => (
              <div
                key={dept.id}
                onClick={(e) => {
                  if (e.target.closest('[data-action="view-members"]')) return;

                  navigate(`/teams/departments/${dept.id}/projects`);
                }}
                className="
                  group
                  relative
                  overflow-hidden
                  rounded-3xl
                  border
                  border-slate-200
                  bg-white
                  p-6
                  shadow-sm
                  transition-all
                  duration-300
                  hover:-translate-y-1.5
                  hover:shadow-xl
                  cursor-pointer
                "
              >
                {/* Top Accent */}
                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-blue-600 to-indigo-600" />

                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg">
                    <Building2 className="h-8 w-8 text-white" />
                  </div>

                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();

                        setOpenMenuId(openMenuId === dept.id ? null : dept.id);
                      }}
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-xl
                        border
                        border-slate-200
                        bg-white
                        text-slate-500
                        transition-all
                        hover:bg-slate-100
                      "
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>

                    {openMenuId === dept.id && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="
                          absolute
                          right-0
                          z-20
                          mt-2
                          flex
                          items-center
                          gap-2
                          rounded-2xl
                          border
                          border-slate-200
                          bg-white
                          p-2
                          shadow-2xl
                        "
                      >
                        <button
                          onClick={() => {
                            setOpenMenuId(null);

                            handleDeleteDepartment(dept);
                          }}
                          className="
                            flex
                            h-11
                            w-11
                            items-center
                            justify-center
                            rounded-xl
                            text-slate-400
                            transition-all
                            hover:bg-red-50
                            hover:text-red-600
                          "
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="mt-6">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-xl font-bold text-slate-900 transition-colors duration-300 group-hover:text-indigo-600">
                      {dept.name}
                    </h3>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();

                        setSelectedDepartment(dept);

                        setEditOpen(true);
                      }}
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-xl
                        bg-slate-100
                        text-slate-500
                        transition-all
                        hover:bg-indigo-50
                        hover:text-indigo-600
                      "
                    >
                      <Shield className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Members */}
                  <div className="mt-5">
                    {dept.email ? (
                      <button
                        data-action="view-members"
                        onClick={(e) => {
                          e.stopPropagation();

                          setMembersDepartment(dept);

                          setMembersOpen(true);
                        }}
                        className="
                          inline-flex
                          items-center
                          gap-2
                          rounded-xl
                          border
                          border-indigo-100
                          bg-indigo-50
                          px-4
                          py-2
                          text-sm
                          font-medium
                          text-indigo-700
                          transition-all
                          hover:bg-indigo-100
                        "
                      >
                        <Users className="h-4 w-4" />
                        View Members
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-400">
                        <Mail className="h-4 w-4" />
                        No email configured
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                  <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <FolderOpen className="h-4 w-4" />
                    View Projects
                  </div>

                  <ArrowRight className="h-5 w-5 text-slate-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-indigo-600" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODALS */}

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

          loadDepartments();
        }}
        onSuccess={() => {
          loadDepartments();
        }}
      />

      <AddDepartmentMemberModal
        open={addMemberOpen}
        onClose={() => {
          setAddMemberOpen(false);

          setAddMemberDepartment(null);
        }}
        departments={departments}
        defaultDepartmentId={addMemberDepartment?.id}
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
    </div>
  );
}
