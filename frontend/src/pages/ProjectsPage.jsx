// // frontend/src/pages/ProjectsPage.jsx
// import React, { useEffect, useState } from "react";
// import { useProjectsApi } from "../api/projectsApi";
// import { useAuth } from "../hooks/useAuth";
// import ProjectCard from "../components/ProjectCard";
// import { useBreadcrumb } from "../context/BreadcrumbContext";
// import { Building2, Grid3x3, List, Sparkles, Loader2 } from "lucide-react";

// const getFinancialYears = (projects = []) => {
//   const fyMap = new Map();

//   projects.forEach((p) => {
//     const date = new Date(p.created_at);
//     if (isNaN(date)) return;

//     const year = date.getFullYear();
//     const month = date.getMonth(); // 0-11

//     // Financial year logic (April start)
//     const fyStartYear = month >= 3 ? year : year - 1;

//     const label = `April ${fyStartYear} - March ${fyStartYear + 1}`;

//     if (!fyMap.has(label)) {
//       fyMap.set(label, {
//         label,
//         start: new Date(fyStartYear, 3, 1),
//         end: new Date(fyStartYear + 1, 2, 31),
//       });
//     }
//   });

//   // Convert to array
//   let fyList = Array.from(fyMap.values());

//   // Sort latest first
//   fyList.sort((a, b) => b.start - a.start);

//   // OPTIONAL: Add previous FY if not present
//   const today = new Date();
//   const currentFYStartYear =
//     today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;

//   const prevLabel = `April ${currentFYStartYear - 1} - March ${currentFYStartYear}`;

//   if (!fyList.find((fy) => fy.label === prevLabel)) {
//     fyList.push({
//       label: prevLabel,
//       start: new Date(currentFYStartYear - 1, 3, 1),
//       end: new Date(currentFYStartYear, 2, 31),
//     });
//   }

//   return fyList;
// };

// const getProjectCountByFY = (projects, fy) => {
//   return projects.filter((p) => {
//     const created = new Date(p.created_at);
//     if (isNaN(created)) return false;

//     return created >= fy.start && created <= fy.end;
//   }).length;
// };

// const ProjectsPage = () => {
//   const { getAllProjects } = useProjectsApi();
//   const { user } = useAuth();
//   const { setBreadcrumb } = useBreadcrumb();
//   const [selectedFY, setSelectedFY] = useState(null);

//   const [projects, setProjects] = useState([]); // ✅ define first

//   const financialYears = getFinancialYears(projects); // ✅ now safe
//   const [loading, setLoading] = useState(true);
//   const [view, setView] = useState("grid");

//   const filteredProjects = selectedFY
//     ? projects.filter((p) => {
//         const created = new Date(p.created_at);
//         return created >= selectedFY.start && created <= selectedFY.end;
//       })
//     : projects;

//   const loadProjects = async () => {
//     try {
//       const res = await getAllProjects();
//       setProjects(
//         res.data.map((p) => ({
//           ...p,
//           customer_name: p.company_name, // ✅ normalize backend → frontend
//         })),
//       );
//     } catch (err) {
//       console.error("Failed to load projects:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadProjects();
//     setBreadcrumb([{ label: "Projects", to: "/projects" }]);
//   }, [setBreadcrumb]);

//   useEffect(() => {
//     // console.log("PROJECTS DATA:", projects);
//   }, [projects]);

//   // useEffect(() => {
//   //   if (projects.length) {
//   //     const fyList = getFinancialYears(projects);
//   //     const today = new Date();

//   //     const currentFY = fyList.find(
//   //       (fy) => today >= fy.start && today <= fy.end,
//   //     );

//   //     setSelectedFY(currentFY || null);
//   //   }
//   // }, [projects]);
//   // ---------------- LOADING ----------------
//   if (loading) {
//     return (
//       <div className="w-full min-h-screen bg-gray-50 flex items-center justify-center p-6">
//         <div className="text-center space-y-6">
//           {/* Animated loader */}
//           <div className="relative inline-flex items-center justify-center">
//             {/* Outer ring */}
//             <div className="absolute w-32 h-32 rounded-full border-4 border-violet-200 animate-ping" />

//             {/* Middle ring */}
//             <div className="absolute w-24 h-24 rounded-full border-4 border-indigo-300 animate-pulse" />

//             {/* Inner circle with icon */}
//             <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 flex items-center justify-center shadow-2xl">
//               <Building2
//                 className="w-10 h-10 text-white animate-bounce"
//                 strokeWidth={2.5}
//               />
//             </div>

//             {/* Orbiting dot */}
//             <div
//               className="absolute w-32 h-32 animate-spin"
//               style={{ animationDuration: "3s" }}
//             >
//               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-violet-500 rounded-full shadow-lg" />
//             </div>
//           </div>

//           {/* Text */}
//           <div className="space-y-2">
//             <h2 className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
//               Loading Projects
//             </h2>
//             <div className="flex items-center justify-center gap-1">
//               <Loader2 className="w-4 h-4 text-violet-500 animate-spin" />
//               <p className="text-sm text-gray-500">Please wait...</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="w-full min-h-screen bg-gray-50 px-2 sm:px-4 lg:px-6">
//       <div className="relative z-10 py-8 max-w-7xl mx-auto">
//         {/* HEADER */}
//         <div className="mb-8">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//             {/* Title Section */}
//             <div className="space-y-2">
//               <div className="flex items-center gap-3">
//                 <div className="p-2.5 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-xl shadow-lg">
//                   <Building2 className="w-6 h-6 text-white" strokeWidth={2.5} />
//                 </div>
//                 <h1 className="text-3xl sm:text-4xl font-black leading-tight pl-[2px] bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
//                   Projects
//                 </h1>
//                 {/* <Sparkles className="w-6 h-6 text-violet-500 animate-pulse" /> */}
//               </div>

//               <p className="text-sm sm:text-base text-gray-600 font-medium ml-14">
//                 {user?.role === "department"
//                   ? "Projects assigned to your department"
//                   : user?.role === "customer"
//                     ? "Projects under your organization"
//                     : "Explore and manage all projects"}
//               </p>
//             </div>

//             {/* Controls */}
//             <div className="flex items-center gap-3">
//               {/* View Toggle */}
//               <div className="flex bg-white border-2 border-gray-200 rounded-xl p-1 shadow-lg backdrop-blur-sm">
//                 <button
//                   onClick={() => setView("grid")}
//                   className={`px-4 py-2 text-sm font-bold rounded-lg transition-all duration-300 flex items-center gap-2 ${
//                     view === "grid"
//                       ? "bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-md"
//                       : "text-gray-600 hover:bg-gray-100"
//                   }`}
//                 >
//                   <Grid3x3 className="w-4 h-4" strokeWidth={2.5} />
//                   Grid
//                 </button>
//                 <button
//                   onClick={() => setView("list")}
//                   className={`px-4 py-2 text-sm font-bold rounded-lg transition-all duration-300 flex items-center gap-2 ${
//                     view === "list"
//                       ? "bg-gradient-to-r from-violet-500 to-indigo-600 text-white shadow-md"
//                       : "text-gray-600 hover:bg-gray-100"
//                   }`}
//                 >
//                   <List className="w-4 h-4" strokeWidth={2.5} />
//                   List
//                 </button>
//               </div>

//               {/* Count Badge */}
//               <div>
//                 <select
//                   value={selectedFY?.label || ""}
//                   onChange={(e) => {
//                     const fy = financialYears.find(
//                       (f) => f.label === e.target.value,
//                     );
//                     setSelectedFY(fy || null);
//                   }}
//                   className="px-4 py-2 bg-white border-2 border-violet-200 rounded-xl shadow-lg text-sm font-semibold text-gray-700 focus:outline-none"
//                 >
//                   <option value="">All Years</option>
//                   {financialYears.map((fy) => {
//                     const count = getProjectCountByFY(projects, fy);

//                     return (
//                       <option key={fy.label} value={fy.label}>
//                         {fy.label} ({count})
//                       </option>
//                     );
//                   })}
//                 </select>
//               </div>
//             </div>
//           </div>

//           {/* Decorative divider */}
//           <div className="mt-6 h-1 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 rounded-full shadow-lg" />
//         </div>

//         {/* EMPTY STATE */}
//         {filteredProjects.length === 0 ? (
//           <div className="flex flex-col items-center justify-center py-24 px-4">
//             <div className="relative">
//               <div className="absolute inset-0 bg-violet-300/30 rounded-full blur-2xl animate-pulse" />
//               <div className="relative p-6 bg-gradient-to-br from-violet-100 to-indigo-100 rounded-3xl shadow-xl">
//                 <Building2
//                   className="w-16 h-16 text-violet-600"
//                   strokeWidth={2}
//                 />
//               </div>
//             </div>
//             <h3 className="mt-6 text-xl font-bold text-gray-700">
//               No projects found
//             </h3>
//             <p className="mt-2 text-gray-500">
//               Start by creating your first project
//             </p>
//           </div>
//         ) : view === "grid" ? (
//           // ================= GRID =================
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
//             {filteredProjects.map((project, index) => (
//               <div
//                 key={project.id}
//                 className="animate-fade-in-up"
//                 style={{
//                   animationDelay: `${index * 75}ms`,
//                   animationFillMode: "both",
//                 }}
//               >
//                 <ProjectCard project={project} />
//               </div>
//             ))}
//           </div>
//         ) : (
//           // ================= LIST =================
//           <div className="flex flex-col gap-4">
//             {filteredProjects.map((project, index) => (
//               <div
//                 key={project.id}
//                 className="animate-fade-in-up"
//                 style={{
//                   animationDelay: `${index * 50}ms`,
//                   animationFillMode: "both",
//                 }}
//               >
//                 <ProjectCard project={project} view="list" />
//               </div>
//             ))}
//           </div>
//         )}

//         <div className="h-16" />
//       </div>

//       {/* Add this to your global CSS for the animation */}
//       <style>{`
//         @keyframes fade-in-up {
//           from {
//             opacity: 0;
//             transform: translateY(20px);
//           }
//           to {
//             opacity: 1;
//             transform: translateY(0);
//           }
//         }
//         .animate-fade-in-up {
//           animation: fade-in-up 0.6s ease-out;
//         }
//       `}</style>
//     </div>
//   );
// };

// export default ProjectsPage;

import React, { useEffect, useState } from "react";
import { useProjectsApi } from "../api/projectsApi";
import { useAuth } from "../hooks/useAuth";
import ProjectCard from "../components/ProjectCard";
import { useBreadcrumb } from "../context/BreadcrumbContext";
import { Building2, Grid3x3, List, Loader2, FolderKanban } from "lucide-react";

const getFinancialYears = (projects = []) => {
  const fyMap = new Map();

  projects.forEach((p) => {
    const date = new Date(p.created_at);

    if (isNaN(date)) return;

    const year = date.getFullYear();
    const month = date.getMonth();

    const fyStartYear = month >= 3 ? year : year - 1;

    const label = `April ${fyStartYear} - March ${fyStartYear + 1}`;

    if (!fyMap.has(label)) {
      fyMap.set(label, {
        label,
        start: new Date(fyStartYear, 3, 1),
        end: new Date(fyStartYear + 1, 2, 31),
      });
    }
  });

  let fyList = Array.from(fyMap.values());

  fyList.sort((a, b) => b.start - a.start);

  const today = new Date();

  const currentFYStartYear =
    today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;

  const prevLabel = `April ${currentFYStartYear - 1} - March ${currentFYStartYear}`;

  if (!fyList.find((fy) => fy.label === prevLabel)) {
    fyList.push({
      label: prevLabel,
      start: new Date(currentFYStartYear - 1, 3, 1),
      end: new Date(currentFYStartYear, 2, 31),
    });
  }

  return fyList;
};

const getProjectCountByFY = (projects, fy) => {
  return projects.filter((p) => {
    const created = new Date(p.created_at);

    if (isNaN(created)) return false;

    return created >= fy.start && created <= fy.end;
  }).length;
};

const ProjectsPage = () => {
  const { getAllProjects } = useProjectsApi();

  const { user } = useAuth();

  const { setBreadcrumb } = useBreadcrumb();

  const [selectedFY, setSelectedFY] = useState(null);

  const [projects, setProjects] = useState([]);

  const financialYears = getFinancialYears(projects);

  const [loading, setLoading] = useState(true);

  const [view, setView] = useState("grid");

  const filteredProjects = selectedFY
    ? projects.filter((p) => {
        const created = new Date(p.created_at);

        return created >= selectedFY.start && created <= selectedFY.end;
      })
    : projects;

  const loadProjects = async () => {
    try {
      const res = await getAllProjects();

      setProjects(
        res.data.map((p) => ({
          ...p,
          customer_name: p.company_name,
        })),
      );
    } catch (err) {
      console.error("Failed to load projects:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();

    setBreadcrumb([{ label: "Projects", to: "/projects" }]);
  }, [setBreadcrumb]);

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
        <div className="flex flex-col items-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-2xl">
            <Building2 className="h-10 w-10 text-white" />
          </div>

          <div className="mt-6 flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
            <span className="text-sm font-medium text-slate-600">
              Loading projects...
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
          <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            {/* Left */}
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg">
                <FolderKanban className="h-7 w-7 text-white" />
              </div>

              <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
                  Projects
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  {user?.role === "department"
                    ? "Projects assigned to your department"
                    : user?.role === "customer"
                      ? "Projects under your organization"
                      : "Manage and monitor all projects across your workspace"}
                </p>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* View Switch */}
              <div className="flex items-center rounded-2xl border border-slate-200 bg-slate-100 p-1">
                <button
                  onClick={() => setView("grid")}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                    view === "grid"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <Grid3x3 className="h-4 w-4" />
                  Grid
                </button>

                <button
                  onClick={() => setView("list")}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                    view === "list"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <List className="h-4 w-4" />
                  List
                </button>
              </div>

              {/* FY Filter */}
              <select
                value={selectedFY?.label || ""}
                onChange={(e) => {
                  const fy = financialYears.find(
                    (f) => f.label === e.target.value,
                  );

                  setSelectedFY(fy || null);
                }}
                className="
                  h-11
                  rounded-2xl
                  border
                  border-slate-200
                  bg-white
                  px-4
                  text-sm
                  font-medium
                  text-slate-700
                  shadow-sm
                  outline-none
                  transition-all
                  focus:border-violet-400
                  focus:ring-4
                  focus:ring-violet-100
                "
              >
                <option value="">All Years</option>

                {financialYears.map((fy) => {
                  const count = getProjectCountByFY(projects, fy);

                  return (
                    <option key={fy.label} value={fy.label}>
                      {fy.label} ({count})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        </div>

        {/* EMPTY */}
        {filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white py-24 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-slate-100">
              <Building2 className="h-12 w-12 text-slate-400" />
            </div>

            <h3 className="mt-6 text-xl font-bold text-slate-700">
              No projects found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              No projects available for the selected filter.
            </p>
          </div>
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} view="list" />
            ))}
          </div>
        )}

        <div className="h-10" />
      </div>
    </div>
  );
};

export default ProjectsPage;
