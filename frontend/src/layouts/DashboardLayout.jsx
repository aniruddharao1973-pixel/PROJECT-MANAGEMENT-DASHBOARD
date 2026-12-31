// src/layouts/DashboardLayout.jsx
import React, { useState, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ScrollToTop from "../components/ScrollToTop";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import ChangePasswordModal from "../components/modals/ChangePasswordModal";
import FolderAccessControlModal from "../components/modals/FolderAccessControlModal";
import DepartmentAccessControlModal from "../components/modals/DepartmentAccessControlModal";
import { BreadcrumbProvider } from "../context/BreadcrumbContext";

const DashboardLayoutInner = ({ children }) => {
  const {
    isAuthenticated,
    user,
    refreshUser,
    loading,
    sidebarContext,
    setSidebarContext,
  } = useAuth();

  const location = useLocation();

  const [showModal, setShowModal] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [folderAccessOpen, setFolderAccessOpen] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [departmentFolderAccessOpen, setDepartmentFolderAccessOpen] =
    useState(false);

  useEffect(() => {
    const path = location.pathname;
    const isTeamsContext =
      path.startsWith("/teams") ||
      path.startsWith("/teams/projects") ||
      path.includes("/departments/");
    setSidebarContext(isTeamsContext ? "teams" : "main");
  }, [location.pathname, setSidebarContext]);

  useEffect(() => {
    const openDepartmentHandler = (e) => {
      const projectId = e.detail?.projectId || null;
      setActiveProjectId(projectId);
      setDepartmentFolderAccessOpen(true);
    };

    window.addEventListener(
      "open-department-folder-access-control",
      openDepartmentHandler,
    );
    return () => {
      window.removeEventListener(
        "open-department-folder-access-control",
        openDepartmentHandler,
      );
    };
  }, []);

  useEffect(() => {
    if (sidebarOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }
    return () => document.body.classList.remove("overflow-hidden");
  }, [sidebarOpen]);

  useEffect(() => {
    const openHandler = (e) => {
      const projectId = e.detail?.projectId || null;
      setActiveProjectId(projectId);
      setFolderAccessOpen(true);
    };
    window.addEventListener("open-folder-access-control", openHandler);
    return () => {
      window.removeEventListener("open-folder-access-control", openHandler);
    };
  }, []);

  if (loading) {
    return (
      <div className="h-[100dvh] w-full flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-indigo-600 animate-pulse" />
          <p className="text-slate-600 text-[15px] font-medium">
            Loading workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="dashboard-viewport bg-slate-50 w-full flex overflow-hidden relative">
      {/* Sidebar */}
      <Sidebar
        sidebarContext={sidebarContext}
        sidebarOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      {/* Main Content Column */}
      <div
        className={`flex-1 flex flex-col min-w-0 h-full transition-all duration-200 ${
          sidebarCollapsed ? "xl:ml-[76px]" : "xl:ml-[288px]"
        }`}
      >
        <Header setSidebarOpen={() => setSidebarOpen(true)} />

        {user?.must_change_password && showModal && (
          <ChangePasswordModal
            open={true}
            onClose={() => {}}
            onChanged={async () => {
              setShowModal(false);
              await refreshUser();
            }}
          />
        )}

        {folderAccessOpen && (
          <FolderAccessControlModal
            open={folderAccessOpen}
            projectId={activeProjectId}
            onClose={() => {
              setFolderAccessOpen(false);
              setActiveProjectId(null);
            }}
          />
        )}

        {departmentFolderAccessOpen && user?.role !== "customer" && (
          <DepartmentAccessControlModal
            open={departmentFolderAccessOpen}
            projectId={activeProjectId}
            onClose={() => {
              setDepartmentFolderAccessOpen(false);
              setActiveProjectId(null);
            }}
          />
        )}

        <ScrollToTop />

        <main
          id="dashboard-scroll-container"
          className="flex-1 overflow-y-auto overflow-x-hidden bg-slate-50"
          style={{ minHeight: 0, WebkitOverflowScrolling: "touch" }}
        >
          <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-8 min-h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

const DashboardLayout = ({ children }) => {
  return (
    <BreadcrumbProvider>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </BreadcrumbProvider>
  );
};

export default DashboardLayout;
