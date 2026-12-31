// src/components/Sidebar.jsx
import React from "react";
import BrandLogo from "./BrandLogo";
import { NavLink, useParams, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Activity,
  FolderKanban,
  Users,
  ShieldCheck,
  Trash2,
  Building2,
  X,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

const Sidebar = ({
  sidebarContext,
  sidebarOpen,
  onClose,
  collapsed = false,
  onToggleCollapse,
}) => {
  const { user, isAdminLike, setSidebarContext } = useAuth();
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
      group: "Workspace",
      items: [
        {
          name: "Overview",
          path: "/dashboard",
          icon: LayoutDashboard,
        },
        {
          name: "Customer Projects",
          path: "/admin/projects/customers",
          icon: FolderKanban,
        },
        {
          name: "Customer Directory",
          path: "/admin/customers",
          icon: Users,
        },
      ],
    },
    {
      group: "Access & Recovery",
      items: [
        {
          name: "Folder Permissions",
          path: "#",
          icon: ShieldCheck,
          action: "open-folder-access",
        },
        {
          name: "Activity Log",
          path: "/admin/activity-log",
          icon: Activity,
        },
        {
          name: "Recycle Bin",
          path: "/recycle-bin",
          icon: Trash2,
        },
      ],
    },
  ];

  const customerMenu = [
    {
      group: "Workspace",
      items: [
        {
          name: "Overview",
          path: "/customer/dashboard",
          icon: LayoutDashboard,
        },
        {
          name: "My Projects",
          path: "/projects",
          icon: FolderKanban,
        },
        {
          name: "Recycle Bin",
          path: "/customer/recycle-bin",
          icon: Trash2,
        },
      ],
    },
  ];

  const teamsMenu = [
    {
      group: "Internal Teams",
      items: [
        {
          name: "Teams Overview",
          path: "/teams",
          icon: Building2,
        },
        {
          name: "Departments",
          path: "/teams/departments",
          icon: Users,
        },
      ],
    },
    {
      group: "Access & Recovery",
      items: [
        {
          name: "Department Permissions",
          path: "#",
          icon: ShieldCheck,
          action: "open-department-folder-access",
        },
        {
          name: "Activity Log",
          path: "/admin/activity-log",
          icon: Activity,
        },
        {
          name: "Recycle Bin",
          path: "/recycle-bin",
          icon: Trash2,
        },
      ],
    },
  ];

  const departmentMenu = [
    {
      group: "Workspace",
      items: [
        {
          name: "Overview",
          path: "/department/dashboard",
          icon: LayoutDashboard,
        },
        {
          name: "Assigned Projects",
          path: "/projects",
          icon: FolderKanban,
        },
        {
          name: "Recycle Bin",
          path: "/department/recycle-bin",
          icon: Trash2,
        },
      ],
    },
  ];

  let menuGroups;
  if (user?.role === "department") {
    menuGroups = departmentMenu;
  } else if (sidebarContext === "teams" && isAdminLike) {
    menuGroups = teamsMenu;
  } else if (user?.role === "customer" || user?.role === "collaborator") {
    menuGroups = customerMenu;
  } else {
    menuGroups = adminMenu;
  }

  const roleLabel =
    user?.role === "admin"
      ? "Administrator"
      : user?.role === "techsales"
        ? "Tech Sales"
        : user?.role === "customer"
          ? "Customer"
          : user?.role === "collaborator"
            ? "Collaborator"
            : user?.role === "department"
              ? "Department"
              : "Member";

  return (
    <>
      {sidebarOpen && (
        <div
          onClick={handleOverlayClick}
          className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px] z-40 xl:hidden transition-opacity duration-200"
          aria-hidden="true"
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full
          ${collapsed ? "xl:w-[76px]" : "xl:w-[288px]"}
          w-[288px]
          bg-white border-r border-slate-200
          flex flex-col z-50
          transition-all duration-200 ease-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          xl:translate-x-0
        `}
        aria-label="Sidebar Navigation"
      >
        {/* Brand Header */}
        <div
          className={`h-[68px] px-4 border-b border-slate-200 flex items-center ${
            collapsed ? "xl:justify-center" : "justify-between"
          } shrink-0`}
        >
          <div className="flex items-center gap-3 min-w-0 group">
            <BrandLogo
              size={36}
              className="shadow-sm transition-transform duration-200 group-hover:scale-105"
            />
            {!collapsed && (
              <div className="min-w-0">
                <h2 className="text-[16px] font-semibold text-slate-900 tracking-tight truncate leading-tight">
                  KestrelHub
                </h2>
                <p className="text-[12px] text-slate-500 font-medium truncate">
                  Project Hub
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="xl:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>

          {!collapsed && typeof onToggleCollapse === "function" && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="hidden xl:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Expand button when collapsed on desktop */}
        {collapsed && typeof onToggleCollapse === "function" && (
          <div className="hidden xl:flex justify-center py-3 border-b border-slate-100">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Workspace Context Switcher (Client Portal / Internal Teams) */}
        {isAdminLike &&
          user?.role !== "department" &&
          user?.role !== "collaborator" &&
          !collapsed && (
            <div className="px-4 pt-4 pb-2">
              <div
                role="tablist"
                aria-label="Workspace context"
                className="p-1 rounded-xl bg-slate-100 border border-slate-200/80 grid grid-cols-2 gap-1"
              >
                {[
                  { key: "main", label: "Clients" },
                  { key: "teams", label: "Teams" },
                ].map((seg) => {
                  const active = sidebarContext === seg.key;
                  return (
                    <button
                      key={seg.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSidebarContext(seg.key)}
                      className={`py-2 rounded-lg text-[13.5px] font-medium transition-all duration-200 ${
                        active
                          ? "bg-white text-indigo-700 font-semibold shadow-sm border border-slate-200/70"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {seg.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {menuGroups.map((section) => (
            <div key={section.group}>
              {!collapsed && (
                <div className="px-3 mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {section.group}
                  </span>
                </div>
              )}

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  if (item.action?.startsWith("open-")) {
                    return (
                      <button
                        key={item.name}
                        type="button"
                        title={collapsed ? item.name : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();

                          const eventName =
                            sidebarContext === "teams"
                              ? "open-department-folder-access-control"
                              : "open-folder-access-control";

                          window.dispatchEvent(
                            new CustomEvent(eventName, {
                              detail: { projectId: resolvedProjectId },
                            }),
                          );

                          handleClose();
                        }}
                        className={`group w-full flex items-center ${
                          collapsed ? "xl:justify-center px-2" : "gap-3 px-3"
                        } py-2.5 rounded-lg text-[15px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100/90 transition-all duration-150`}
                      >
                        <Icon className="w-[19px] h-[19px] text-slate-400 group-hover:text-indigo-600 transition-colors shrink-0" />
                        {!collapsed && (
                          <span className="leading-snug text-left group-hover:translate-x-0.5 transition-transform duration-150">
                            {item.name}
                          </span>
                        )}
                      </button>
                    );
                  }

                  return (
                    <NavLink
                      key={item.name}
                      to={item.path}
                      end={item.path === "/teams"}
                      title={collapsed ? item.name : undefined}
                      onClick={handleClose}
                      className={({ isActive }) =>
                        `group relative flex items-center ${
                          collapsed ? "xl:justify-center px-2" : "gap-3 px-3"
                        } py-2.5 rounded-lg text-[15px] transition-all duration-150 ${
                          isActive
                            ? "bg-indigo-50 text-indigo-700 font-semibold"
                            : "text-slate-600 font-medium hover:text-slate-900 hover:bg-slate-100/90"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && !collapsed && (
                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-indigo-600" />
                          )}
                          <Icon
                            className={`w-[19px] h-[19px] shrink-0 transition-colors duration-150 ${
                              isActive
                                ? "text-indigo-600"
                                : "text-slate-400 group-hover:text-indigo-600"
                            }`}
                          />
                          {!collapsed && (
                            <span
                              className={`leading-snug text-left transition-transform duration-150 ${
                                isActive ? "" : "group-hover:translate-x-0.5"
                              }`}
                            >
                              {item.name}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom User Account Summary */}
        <div className="p-3 border-t border-slate-200 bg-slate-50/70 shrink-0">
          <div
            className={`flex items-center ${
              collapsed ? "xl:justify-center" : "gap-3"
            } p-2 rounded-lg`}
          >
            <div className="relative shrink-0">
              <div className="h-9 w-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-semibold text-sm">
                {user?.name ? user.name[0]?.toUpperCase() : "U"}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-slate-900 truncate leading-tight">
                  {user?.name || "User"}
                </p>
                <p className="text-[12px] text-slate-500 truncate mt-0.5">
                  {roleLabel}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
