// // src/components/Sidebar.jsx
// import React from "react";
// import { NavLink, useParams, useLocation } from "react-router-dom";

// import { useAuth } from "../hooks/useAuth";
// import { toast } from "react-toastify";

// const Sidebar = ({ sidebarContext, sidebarOpen, onClose }) => {
//   const { user, isAdminLike, setSidebarContext } = useAuth();
//   const { projectId: paramProjectId } = useParams();
//   const location = useLocation();

//   const resolvedProjectId =
//     paramProjectId || location.pathname.match(/projects\/([^/]+)/)?.[1] || null;

//   // Used for link clicks and close button: do NOT prevent default so routing works.
//   const handleClose = () => {
//     if (sidebarOpen && typeof onClose === "function") {
//       onClose();
//     }
//   };

//   // Overlay click handler
//   const handleOverlayClick = (evt) => {
//     if (evt) {
//       evt.preventDefault();
//       evt.stopPropagation();
//     }
//     if (sidebarOpen && typeof onClose === "function") {
//       onClose();
//     }
//   };

//   const adminMenu = [
//     {
//       name: "Dashboard",
//       path: "/dashboard",
//       icon: "📊",
//       color: "from-blue-500 to-blue-600",
//       dotColor: "bg-blue-400",
//     },

//     {
//       name: "Projects",
//       path: "/projects",
//       icon: "📁",
//       color: "from-cyan-500 to-teal-500",
//       dotColor: "bg-cyan-400",
//     },

//     {
//       name: "Departments",
//       path: "/teams/departments",
//       icon: "👥",
//       color: "from-indigo-500 to-purple-500",
//       dotColor: "bg-indigo-400",
//     },

//     {
//       name: "Department Access",
//       path: "#",
//       icon: "🔐",
//       color: "from-emerald-500 to-teal-600",
//       dotColor: "bg-emerald-400",
//       action: "open-department-folder-access",
//     },

//     {
//       name: "Recycle Bin",
//       path: "/recycle-bin",
//       icon: "♻️",
//       color: "from-red-500 to-rose-600",
//       dotColor: "bg-red-400",
//     },
//   ];

//   const departmentMenu = [
//     {
//       name: "Dashboard",
//       path: "/department/dashboard",
//       icon: "📊",
//       color: "from-blue-500 to-blue-600",
//       dotColor: "bg-blue-400",
//     },
//     {
//       name: "Projects",
//       path: "/projects",
//       icon: "📁",
//       color: "from-cyan-500 to-teal-500",
//       dotColor: "bg-cyan-400",
//     },
//     {
//       name: "Recycle Bin",
//       path: "/department/recycle-bin",
//       icon: "♻️",
//       color: "from-red-500 to-rose-600",
//       dotColor: "bg-red-400",
//     },
//   ];

//   let menu;

//   if (user?.role === "department") {
//     menu = departmentMenu;
//   } else {
//     menu = adminMenu;
//   }

//   return (
//     <>
//       {/* Overlay for mobile/tablet only */}
//       {sidebarOpen && (
//         <div
//           onClick={handleOverlayClick}
//           className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 xl:hidden transition-opacity duration-300"
//           aria-hidden="true"
//         />
//       )}

//       <aside
//         className={`
//           fixed top-0 left-0 h-full
//           w-56 sm:w-60 md:w-64 xl:w-64
//           p-4 sm:p-5 md:p-6
//           flex flex-col overflow-y-auto
//           bg-gradient-to-b from-[#3b82f6] via-[#4f46e5] to-[#4338ca]
//           border-r border-white/10 shadow-2xl
//           z-50
//           transition-transform duration-300 ease-in-out
//           ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
//           xl:translate-x-0 xl:relative xl:flex
//         `}
//         style={{
//           boxShadow:
//             "0 25px 50px -12px rgba(99, 102, 241, 0.4), 0 0 80px rgba(79, 70, 229, 0.35)",
//         }}
//         aria-label="Sidebar"
//       >
//         {/* Animated background patterns */}
//         <div className="absolute inset-0 overflow-hidden pointer-events-none">
//           <div className="absolute top-0 left-0 w-full h-full opacity-30">
//             <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse"></div>
//             <div
//               className="absolute top-1/3 right-5 w-16 h-16 bg-indigo-300/10 rounded-full blur-xl animate-pulse"
//               style={{ animationDelay: "1s" }}
//             ></div>
//             <div
//               className="absolute bottom-1/4 left-8 w-24 h-24 bg-indigo-300/15 rounded-full blur-2xl animate-pulse"
//               style={{ animationDelay: "2s" }}
//             ></div>
//           </div>
//           {/* Mesh gradient overlay */}
//           <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-black/10"></div>
//         </div>

//         {/* Mobile close button */}
//         <button
//           onClick={handleClose}
//           className="xl:hidden absolute top-3 right-3 sm:top-4 sm:right-4 bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg backdrop-blur-sm border border-white/20 active:scale-95 transition-all z-[60] hover:rotate-90 hover:shadow-lg hover:shadow-white/20 duration-300"
//           aria-label="Close sidebar"
//         >
//           <svg
//             className="w-5 h-5"
//             fill="none"
//             stroke="currentColor"
//             viewBox="0 0 24 24"
//           >
//             <path
//               strokeLinecap="round"
//               strokeLinejoin="round"
//               strokeWidth={2}
//               d="M6 18L18 6M6 6l12 12"
//             />
//           </svg>
//         </button>

//         {/* Ambient glow */}
//         <div className="absolute top-0 left-0 w-24 sm:w-28 md:w-32 h-24 sm:h-28 md:h-32 bg-white/5 blur-3xl rounded-full pointer-events-none"></div>
//         <div className="absolute bottom-16 sm:bottom-20 right-0 w-32 sm:w-36 md:w-40 h-32 sm:h-36 md:h-40 bg-purple-300/10 blur-3xl rounded-full pointer-events-none"></div>

//         {/* Logo */}
//         <div className="flex items-center gap-2 sm:gap-3 mb-6 sm:mb-8 md:mb-10 relative z-20 group">
//           <div
//             className="h-10 w-10 sm:h-11 sm:w-11 md:h-12 md:w-12 rounded-xl sm:rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white font-bold shadow-lg ring-1 ring-white/20 group-hover:ring-white/40 transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-xl group-hover:shadow-white/20"
//             style={{
//               background:
//                 "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 100%)",
//             }}
//           >
//             <span className="text-base sm:text-lg md:text-xl drop-shadow-lg bg-gradient-to-br from-white to-white/80 bg-clip-text">
//               P
//             </span>
//           </div>
//           <div className="transition-transform duration-300 group-hover:translate-x-1">
//             <h2 className="text-sm sm:text-base md:text-lg font-semibold text-white tracking-tight drop-shadow-md">
//               PM Dashboard
//             </h2>
//             <p className="text-[10px] sm:text-xs text-white/70 font-medium tracking-wide">
//               Project Manager
//             </p>
//           </div>
//           {/* Decorative line */}
//           <div className="absolute -bottom-3 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
//         </div>

//         {/* Section Label */}
//         <div className="relative z-20 mb-3 px-1">
//           <span className="text-[10px] sm:text-xs uppercase tracking-widest text-white/50 font-semibold">
//             Navigation
//           </span>
//         </div>

//         {/* Navigation */}
//         <nav className="flex flex-col gap-1.5 sm:gap-2 relative z-20">
//           {menu.map((item, index) =>
//             item.action?.startsWith("open-") ? (
//               <button
//                 key={item.name}
//                 onClick={(e) => {
//                   e.preventDefault();
//                   e.stopPropagation();

//                   // if (!resolvedProjectId) {
//                   //   toast.error("Open a project first");
//                   //   return;
//                   // }
//                   const eventName = "open-department-folder-access-control";

//                   window.dispatchEvent(
//                     new CustomEvent(eventName, {
//                       detail: { projectId: resolvedProjectId },
//                     }),
//                   );

//                   handleClose();
//                 }}
//                 style={{
//                   animationDelay: `${index * 50}ms`,
//                 }}
//                 className="
//                   group flex items-center justify-between
//                   px-3 sm:px-3.5 md:px-4
//                   py-2.5 sm:py-3 md:py-3.5
//                   rounded-lg sm:rounded-xl
//                   transition-all duration-300 ease-out
//                   relative overflow-hidden
//                   bg-white/5 text-white
//                   border border-white/10
//                   hover:bg-white/15 hover:border-white/25
//                   backdrop-blur-md
//                   hover:shadow-lg hover:shadow-black/20
//                   hover:-translate-y-0.5 hover:translate-x-1
//                   active:scale-[0.98]
//                   animate-fade-in
//                 "
//               >
//                 {/* Shimmer effect */}
//                 <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-all duration-700 ease-out pointer-events-none"></div>

//                 {/* Glow effect on hover */}
//                 <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-white/5 via-white/10 to-white/5 blur-sm"></div>

//                 <div className="flex items-center gap-2 sm:gap-2.5 md:gap-3 relative z-30">
//                   <span className="text-sm sm:text-base md:text-lg opacity-90 group-hover:scale-125 group-hover:rotate-12 transition-all duration-300 drop-shadow-md">
//                     {item.icon}
//                   </span>
//                   <span className="font-medium text-xs sm:text-sm tracking-wide group-hover:tracking-wider transition-all duration-300">
//                     {item.name}
//                   </span>
//                 </div>

//                 <div
//                   className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full ${item.dotColor} opacity-80 group-hover:scale-150 group-hover:opacity-100 transition-all duration-300 shadow-lg group-hover:shadow-current animate-pulse`}
//                 />
//               </button>
//             ) : (
//               <NavLink
//                 key={item.name}
//                 to={item.path}
//                 end={item.path === "/teams"} // 👈 ADD THIS
//                 onClick={handleClose}
//                 style={{
//                   animationDelay: `${index * 50}ms`,
//                 }}
//                 className={({ isActive }) =>
//                   `group flex items-center justify-between
//                    px-3 sm:px-3.5 md:px-4
//                    py-2.5 sm:py-3 md:py-3.5
//                    rounded-lg sm:rounded-xl
//                    transition-all duration-300 ease-out
//                    relative overflow-hidden
//                    hover:-translate-y-0.5 hover:translate-x-1
//                    active:scale-[0.98]
//                    ${
//                      isActive
//                        ? `bg-gradient-to-r ${item.color} text-white shadow-xl ring-2 ring-white/40 scale-[1.02]`
//                        : "bg-white/5 text-white border border-white/10 hover:bg-white/15 hover:border-white/25 backdrop-blur-md hover:shadow-lg hover:shadow-black/20"
//                    }`
//                 }
//               >
//                 {({ isActive }) => (
//                   <>
//                     {/* Active state glow */}
//                     {isActive && (
//                       <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-white/20 animate-pulse"></div>
//                     )}

//                     {/* Shimmer effect */}
//                     <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-all duration-700 ease-out pointer-events-none"></div>

//                     {/* Left accent bar for active state */}
//                     {isActive && (
//                       <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-3/4 bg-white/50 rounded-r-full shadow-lg shadow-white/50"></div>
//                     )}

//                     {/* Glow effect on hover */}
//                     <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-white/5 via-white/10 to-white/5 blur-sm"></div>

//                     <div className="flex items-center gap-2 sm:gap-2.5 md:gap-3 relative z-30">
//                       <span
//                         className={`text-sm sm:text-base md:text-lg transition-all duration-300 drop-shadow-md
//                           ${
//                             isActive
//                               ? "scale-110 rotate-6"
//                               : "opacity-90 group-hover:scale-125 group-hover:rotate-12"
//                           }`}
//                       >
//                         {item.icon}
//                       </span>
//                       <span
//                         className={`font-medium text-xs sm:text-sm tracking-wide transition-all duration-300
//                         ${
//                           isActive
//                             ? "font-semibold tracking-wider"
//                             : "group-hover:tracking-wider"
//                         }`}
//                       >
//                         {item.name}
//                       </span>
//                     </div>

//                     <div
//                       className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full ${
//                         item.dotColor
//                       } transition-all duration-300 shadow-lg
//                         ${
//                           isActive
//                             ? "scale-150 opacity-100 shadow-current animate-pulse"
//                             : "opacity-80 group-hover:scale-150 group-hover:opacity-100 group-hover:shadow-current"
//                         }`}
//                     />
//                   </>
//                 )}
//               </NavLink>
//             ),
//           )}
//         </nav>

//         <div className="flex-1" />

//         {/* Bottom gradient fade */}
//         <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-indigo-600/50 to-transparent pointer-events-none"></div>
//       </aside>

//       <style>{`
//         @keyframes fade-in {
//           from {
//             opacity: 0;
//             transform: translateX(-10px);
//           }
//           to {
//             opacity: 1;
//             transform: translateX(0);
//           }
//         }
//         .animate-fade-in {
//           animation: fade-in 0.4s ease-out forwards;
//         }
//       `}</style>
//     </>
//   );
// };

// export default Sidebar;

// src/components/Sidebar.jsx
import React from "react";
import { NavLink, useParams, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  Building2,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

const Sidebar = ({ sidebarContext, sidebarOpen, onClose }) => {
  const { user } = useAuth();
  const { projectId: paramProjectId } = useParams();
  const location = useLocation();

  const resolvedProjectId =
    paramProjectId || location.pathname.match(/projects\/([^/]+)/)?.[1] || null;

  const handleClose = () => {
    if (sidebarOpen && typeof onClose === "function") {
      onClose();
    }
  };

  const handleOverlayClick = (evt) => {
    if (evt) {
      evt.preventDefault();
      evt.stopPropagation();
    }

    if (sidebarOpen && typeof onClose === "function") {
      onClose();
    }
  };

  const adminMenu = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },

    {
      name: "Projects",
      path: "/projects",
      icon: FolderKanban,
    },

    {
      name: "Departments",
      path: "/teams/departments",
      icon: Building2,
    },

    {
      name: "Department Access",
      path: "#",
      icon: ShieldCheck,
      action: "open-department-folder-access",
    },

    {
      name: "Manage Admin Access",
      path: "#",
      icon: ShieldCheck,
      action: "open-manage-admin-access",
    },

    {
      name: "Users",
      path: "/admin/users",
      icon: Users,
    },

    {
      name: "Recycle Bin",
      path: "/recycle-bin",
      icon: Trash2,
    },
  ];

  const departmentMenu = [
    {
      name: "Dashboard",
      path: "/department/dashboard",
      icon: LayoutDashboard,
    },

    {
      name: "Projects",
      path: "/projects",
      icon: FolderKanban,
    },

    {
      name: "Recycle Bin",
      path: "/department/recycle-bin",
      icon: Trash2,
    },
  ];

  const menu = user?.role === "department" ? departmentMenu : adminMenu;

  return (
    <>
      {/* Overlay */}
      {sidebarOpen && (
        <div
          onClick={handleOverlayClick}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 xl:hidden"
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-screen
          w-[270px]
          bg-gradient-to-b from-[#2563eb] via-[#4338ca] to-[#312e81]
          border-r border-white/10
          z-50
          flex flex-col
          transition-transform duration-300 ease-out
          shadow-2xl
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          xl:translate-x-0 xl:relative
        `}
      >
        {/* Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-0 w-72 h-72 bg-white/10 blur-3xl rounded-full -translate-x-20 -translate-y-20" />
          <div className="absolute bottom-0 right-0 w-72 h-72 bg-indigo-300/10 blur-3xl rounded-full translate-x-20 translate-y-20" />
        </div>

        {/* Mobile Close */}
        <button
          onClick={handleClose}
          className="xl:hidden absolute top-4 right-4 z-50 h-9 w-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="relative z-10 px-6 pt-7 pb-6 border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-white/15 border border-white/20 backdrop-blur-md flex items-center justify-center shadow-lg">
              <span className="text-white text-lg font-bold">P</span>
            </div>

            <div>
              <h2 className="text-white text-[17px] font-semibold tracking-tight">
                PM Dashboard
              </h2>

              <p className="text-white/65 text-xs mt-0.5 font-medium">
                Project Management
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Label */}
        <div className="relative z-10 px-6 pt-6 pb-3">
          <p className="text-[11px] uppercase tracking-[0.18em] text-white/45 font-semibold">
            Navigation
          </p>
        </div>

        {/* Navigation */}
        <nav className="relative z-10 flex flex-col gap-1 px-4">
          {menu.map((item) => {
            const Icon = item.icon;

            if (item.action?.startsWith("open-")) {
              return (
                <button
                  key={item.name}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    const eventName =
                      item.action === "open-manage-admin-access"
                        ? "open-manage-admin-access"
                        : "open-department-folder-access-control";

                    window.dispatchEvent(
                      new CustomEvent(eventName, {
                        detail: { projectId: resolvedProjectId },
                      }),
                    );

                    handleClose();
                  }}
                  className="
                    group
                    relative
                    flex
                    items-center
                    justify-between
                    px-4
                    py-3
                    rounded-2xl
                    text-white/90
                    hover:text-white
                    hover:bg-white/12
                    border border-transparent
                    hover:border-white/10
                    transition-all duration-200
                  "
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>

                    <span className="text-sm font-medium tracking-wide">
                      {item.name}
                    </span>
                  </div>

                  <div className="h-2 w-2 rounded-full bg-emerald-400 opacity-80" />
                </button>
              );
            }

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/teams"}
                onClick={handleClose}
                className={({ isActive }) =>
                  `
                  group
                  relative
                  flex
                  items-center
                  justify-between
                  px-4
                  py-3
                  rounded-2xl
                  transition-all
                  duration-200
                  border
                  ${
                    isActive
                      ? `
                        bg-white/16
                        border-white/20
                        shadow-lg
                        shadow-black/10
                        text-white
                        backdrop-blur-xl
                      `
                      : `
                        border-transparent
                        text-white/85
                        hover:bg-white/10
                        hover:border-white/10
                        hover:text-white
                      `
                  }
                `
                }
              >
                {({ isActive }) => (
                  <>
                    {/* Active Indicator */}
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 rounded-r-full bg-white" />
                    )}

                    <div className="flex items-center gap-3">
                      <div
                        className={`
                          h-10
                          w-10
                          rounded-xl
                          border
                          flex
                          items-center
                          justify-center
                          transition-all
                          duration-200
                          ${
                            isActive
                              ? "bg-white/15 border-white/20"
                              : "bg-white/8 border-white/10 group-hover:bg-white/12"
                          }
                        `}
                      >
                        <Icon className="w-5 h-5" />
                      </div>

                      <span
                        className={`
                          text-sm
                          tracking-wide
                          transition-all
                          duration-200
                          ${isActive ? "font-semibold" : "font-medium"}
                        `}
                      >
                        {item.name}
                      </span>
                    </div>

                    <div
                      className={`
                        h-2
                        w-2
                        rounded-full
                        transition-all
                        duration-200
                        ${
                          isActive
                            ? "bg-emerald-400"
                            : "bg-white/30 group-hover:bg-white/60"
                        }
                      `}
                    />
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Branding Section */}
        <div className="mt-auto relative z-10 p-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.08] backdrop-blur-xl px-4 py-5">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />

                <span className="text-[11px] uppercase tracking-[0.18em] text-white/45 font-semibold">
                  Crafted with passion
                </span>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-white tracking-wide">
                  FactEyes
                </h4>

                <a
                  href="https://www.facteyes.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
            text-xs
            text-white/65
            hover:text-white
            transition-colors
            duration-200
            break-all
          "
                >
                  www.facteyes.com
                </a>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
