// // src/pages/teams/DepartmentProjectsPage.jsx
// import React, { useEffect, useState } from "react";
// import { useParams, useLocation } from "react-router-dom";
// import { useProjectsApi } from "../../api/projectsApi";
// import { useAuth } from "../../hooks/useAuth";
// import ProjectCard from "../../components/ProjectCard";
// import { Building2, Loader2 } from "lucide-react";
// import { useBreadcrumb } from "../../context/BreadcrumbContext";

// export default function DepartmentProjectsPage() {
//   // ✅ DECLARE FIRST (NO EARLY USAGE)
//   const { departmentId } = useParams();

//   const location = useLocation();
//   const { setBreadcrumb } = useBreadcrumb();
//   const { getDepartmentProjects } = useProjectsApi();
//   const { user } = useAuth();

//   const [projects, setProjects] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // ⛔ HARD STOP — never fetch without departmentId
//   useEffect(() => {
//     // ✅ EXIT CLEANLY FOR UNASSIGNED / INVALID ROUTE
//     if (!departmentId) {
//       setProjects([]);
//       setLoading(false);
//       return;
//     }

//     let mounted = true;

//     const loadProjects = async () => {
//       try {
//         const res = await getDepartmentProjects(departmentId);

//         if (mounted) {
//           setProjects(Array.isArray(res.data) ? res.data : []);
//         }
//       } catch (err) {
//         if (mounted) setProjects([]);
//       } finally {
//         if (mounted) setLoading(false);
//       }
//     };

//     loadProjects();

//     return () => {
//       mounted = false;
//     };
//   }, [departmentId, getDepartmentProjects]);

//   useEffect(() => {
//     setBreadcrumb([
//       { label: "Teams", to: "/teams" },
//       { label: "Departments", to: "/teams/departments" },
//       { label: "Department Projects" },
//     ]);
//   }, [location.pathname]);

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
//               Loading Projects
//             </h2>
//             <p className="text-xs sm:text-sm lg:text-base text-gray-500">
//               Please wait we are about to Fetch company Projects...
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
//     <div className="relative w-full min-h-[calc(100vh-60px)] sm:min-h-[calc(100vh-70px)] lg:min-h-[calc(100vh-80px)] overflow-x-hidden">
//       {/* Background design */}
//       <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-violet-50/30">
//         <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_transparent,_white_50%)]"></div>
//         <div className="absolute top-0 right-0 w-48 h-48 sm:w-64 sm:h-64 md:w-80 md:h-80 lg:w-96 lg:h-96 bg-gradient-to-br from-purple-100/40 to-indigo-100/40 rounded-full blur-2xl sm:blur-3xl"></div>
//         <div className="absolute bottom-0 left-0 w-48 h-48 sm:w-64 sm:h-64 md:w-80 md:h-80 lg:w-96 lg:h-96 bg-gradient-to-tr from-blue-100/40 to-purple-100/40 rounded-full blur-2xl sm:blur-3xl"></div>
//       </div>

//       {/* Content container */}
//       <div className="relative w-full">
//         <style>{`
//           div::-webkit-scrollbar {
//             width: 6px;
//             height: 6px;
//           }
//           @media (min-width: 640px) {
//             div::-webkit-scrollbar {
//               width: 8px;
//               height: 8px;
//             }
//           }
//           div::-webkit-scrollbar-track {
//             background: rgba(241, 245, 249, 0.5);
//             border-radius: 10px;
//           }
//           div::-webkit-scrollbar-thumb {
//             background: linear-gradient(to bottom, #8b5cf6, #6366f1);
//             border-radius: 10px;
//             border: 2px solid transparent;
//             background-clip: padding-box;
//           }
//           div::-webkit-scrollbar-thumb:hover {
//             background: linear-gradient(to bottom, #7c3aed, #4f46e5);
//             background-clip: padding-box;
//           }
//         `}</style>

//         <div className="relative z-10 px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 max-w-7xl mx-auto">
//           <div className="space-y-8 sm:space-y-10 md:space-y-12">
//             {/* Enhanced Header */}
//             <div className="mb-5 sm:mb-6 md:mb-8 lg:mb-10">
//               <div className="relative rounded-2xl sm:rounded-3xl bg-white backdrop-blur-xl border border-gray-200/60 shadow-xl shadow-gray-200/40 overflow-hidden">
//                 {/* LEFT GRADIENT BORDER ACCENT */}
//                 <div className="absolute left-0 top-0 h-full w-1.5 bg-gradient-to-b from-blue-400 to-indigo-500 rounded-l-2xl"></div>

//                 {/* INNER CONTENT */}
//                 <div className="px-6 sm:px-7 md:px-8 py-6 sm:py-7 md:py-9 min-h-[120px] sm:min-h-[130px] md:min-h-[140px] flex items-center justify-between gap-4">
//                   {/* LEFT SIDE */}
//                   <div className="flex items-start sm:items-center gap-4">
//                     {/* ICON */}
//                     <div className="p-4 sm:p-5 bg-gradient-to-br from-blue-500 via-indigo-500 to-indigo-600 rounded-xl sm:rounded-2xl shadow-lg shadow-indigo-500/30">
//                       <Building2 className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
//                     </div>

//                     {/* TEXT */}
//                     <div>
//                       <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight text-gray-900">
//                         Department Projects
//                       </h1>

//                       <p className="mt-1 text-sm sm:text-base text-gray-600 flex items-center gap-2">
//                         Projects assigned to this department
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             {/* Projects Grid */}
//             {projects.length === 0 ? (
//               <div className="flex flex-col items-center justify-center py-12 sm:py-16 md:py-20 lg:py-24 px-4 sm:px-6 md:px-8">
//                 <div className="relative">
//                   {/* Empty state illustration background */}
//                   <div className="absolute inset-0 w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 bg-gradient-to-br from-purple-200/30 to-indigo-200/30 rounded-full blur-xl sm:blur-2xl"></div>

//                   {/* Icon container */}
//                   <div className="relative w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 bg-gradient-to-br from-white to-gray-50 rounded-2xl sm:rounded-3xl shadow-xl sm:shadow-2xl flex items-center justify-center mb-4 sm:mb-6 transform rotate-3 hover:rotate-0 transition-transform duration-500">
//                     <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-indigo-500/10 rounded-2xl sm:rounded-3xl"></div>
//                     <svg
//                       className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 text-gray-400"
//                       fill="none"
//                       stroke="currentColor"
//                       viewBox="0 0 24 24"
//                     >
//                       <path
//                         strokeLinecap="round"
//                         strokeLinejoin="round"
//                         strokeWidth={1.5}
//                         d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
//                       />
//                     </svg>
//                   </div>
//                 </div>

//                 <div className="text-center space-y-2 sm:space-y-3 max-w-xs sm:max-w-sm md:max-w-md">
//                   <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
//                     No projects assigned to this department
//                   </h3>
//                 </div>
//               </div>
//             ) : (
//               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6 lg:gap-7 xl:gap-8 animate-fadeIn">
//                 {projects.map((project, index) => (
//                   <div
//                     key={project.id}
//                     className="group relative transform transition-all duration-500 hover:scale-[1.01] sm:hover:scale-[1.02] hover:-translate-y-0.5 sm:hover:-translate-y-1"
//                     style={{ animationDelay: `${index * 50}ms` }}
//                   >
//                     {/* Card glow effect on hover */}
//                     <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500/20 to-indigo-500/20 rounded-xl sm:rounded-2xl blur-md sm:blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

//                     <div className="relative bg-white/90 backdrop-blur-sm rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl hover:shadow-xl sm:hover:shadow-2xl transition-shadow duration-500 overflow-hidden">
//                       <ProjectCard project={project} />
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}

//             {/* Bottom spacing */}
//             <div className="h-8 sm:h-12 md:h-16"></div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";

import { useProjectsApi } from "../../api/projectsApi";
import { useAuth } from "../../hooks/useAuth";

import ProjectCard from "../../components/ProjectCard";

import { Building2, Loader2, FolderKanban } from "lucide-react";

import { useBreadcrumb } from "../../context/BreadcrumbContext";

export default function DepartmentProjectsPage() {
  // ================= PARAMS =================
  const { departmentId } = useParams();

  const location = useLocation();

  const { setBreadcrumb } = useBreadcrumb();

  const { getDepartmentProjects } = useProjectsApi();

  const { user } = useAuth();

  // ================= STATE =================
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);

  // ================= LOAD PROJECTS =================
  useEffect(() => {
    if (!departmentId) {
      setProjects([]);

      setLoading(false);

      return;
    }

    let mounted = true;

    const loadProjects = async () => {
      try {
        const res = await getDepartmentProjects(departmentId);

        if (mounted) {
          setProjects(Array.isArray(res.data) ? res.data : []);
        }
      } catch (err) {
        if (mounted) setProjects([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadProjects();

    return () => {
      mounted = false;
    };
  }, [departmentId, getDepartmentProjects]);

  // ================= BREADCRUMB =================
  useEffect(() => {
    setBreadcrumb([
      { label: "Teams", to: "/teams" },
      {
        label: "Departments",
        to: "/teams/departments",
      },
      { label: "Department Projects" },
    ]);
  }, [location.pathname]);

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
              Loading department projects...
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-5 sm:px-6 lg:px-8 xl:px-10">
      <div className="mx-auto flex w-full max-w-[1700px] flex-col gap-6">
        {/* ================= HEADER ================= */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {/* Top Accent */}
          <div className="h-1 w-full bg-gradient-to-r from-blue-600 to-indigo-600" />

          <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between md:p-7">
            {/* Left */}
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg">
                <FolderKanban className="h-7 w-7 text-white" />
              </div>

              <div>
                <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  Department Workspace
                </div>

                <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                  Department Projects
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 md:text-base">
                  Browse and manage projects assigned to this department.
                </p>
              </div>
            </div>

            {/* Right */}
            <div className="flex items-center gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-center">
                <div className="text-2xl font-bold text-slate-900">
                  {projects.length}
                </div>

                <div className="text-xs font-medium text-slate-500">
                  Projects
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= EMPTY ================= */}
        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-24 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-slate-100">
              <FolderKanban className="h-12 w-12 text-slate-400" />
            </div>

            <h3 className="mt-6 text-2xl font-bold text-slate-800">
              No projects assigned
            </h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
              This department currently does not have any assigned projects.
            </p>
          </div>
        ) : (
          <>
            {/* ================= SECTION HEADER ================= */}
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-slate-900">
                  Project Directory
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Active projects under this department
                </p>
              </div>

              <div className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-500 shadow-sm">
                {projects.length} Total Projects
              </div>
            </div>

            {/* ================= GRID ================= */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </>
        )}

        <div className="h-10" />
      </div>
    </div>
  );
}
