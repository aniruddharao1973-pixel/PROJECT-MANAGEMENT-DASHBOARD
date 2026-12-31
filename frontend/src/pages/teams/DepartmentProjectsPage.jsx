// src/pages/teams/DepartmentProjectsPage.jsx
import React, { useEffect, useState } from "react";
import PageLoader from "../../components/PageLoader";
import { useParams, useLocation } from "react-router-dom";
import { useProjectsApi } from "../../api/projectsApi";
import ProjectCard from "../../components/ProjectCard";
import { FolderKanban, Loader2 } from "lucide-react";
import { useBreadcrumb } from "../../context/BreadcrumbContext";

export default function DepartmentProjectsPage() {
  const { departmentId } = useParams();
  const location = useLocation();
  const { setBreadcrumb } = useBreadcrumb();
  const { getDepartmentProjects } = useProjectsApi();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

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
      } catch {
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

  useEffect(() => {
    setBreadcrumb([
      { label: "Teams", to: "/teams" },
      { label: "Departments", to: "/teams/departments" },
      { label: "Department Projects" },
    ]);
  }, [location.pathname, setBreadcrumb]);

  if (loading) {
    return (
      <PageLoader variant="grid" label="Loading department projects..." />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="page-heading">Department Projects</h1>
          <p className="text-[15px] text-slate-600 mt-1">
            Projects currently assigned to this department.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-[14px] font-medium text-slate-700 w-fit">
          {projects.length} Project{projects.length !== 1 ? "s" : ""}
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="enterprise-card p-16 text-center">
          <div className="h-14 w-14 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <FolderKanban className="w-7 h-7" />
          </div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            No projects assigned to this department
          </h2>
          <p className="text-[15px] text-slate-500 mt-1.5">
            Assign projects to this department to see them listed here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
