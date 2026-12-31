// frontend/src/pages/ProjectsPage.jsx
import React, { useEffect, useState } from "react";
import PageLoader from "../components/PageLoader";
import { useAutoSync } from "../socket/AutoRefreshSocket";
import { useProjectsApi } from "../api/projectsApi";
import { useAuth } from "../hooks/useAuth";
import ProjectCard from "../components/ProjectCard";
import { useBreadcrumb } from "../context/BreadcrumbContext";
import {
  FolderKanban,
  LayoutGrid,
  List,
  Loader2,
  Search,
  X,
} from "lucide-react";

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

  const fyList = Array.from(fyMap.values()).sort((a, b) => b.start - a.start);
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

const getProjectCountByFY = (projects, fy) =>
  projects.filter((p) => {
    const created = new Date(p.created_at);
    if (isNaN(created)) return false;
    return created >= fy.start && created <= fy.end;
  }).length;

const ProjectsPage = () => {
  const { getAllProjects } = useProjectsApi();
  const { user } = useAuth();
  const { setBreadcrumb } = useBreadcrumb();

  const [projects, setProjects] = useState([]);
  const [selectedFY, setSelectedFY] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("grid");

  const financialYears = getFinancialYears(projects);

  const filteredProjects = projects.filter((p) => {
    const matchesFY =
      !selectedFY ||
      (new Date(p.created_at) >= selectedFY.start &&
        new Date(p.created_at) <= selectedFY.end);
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      (p.name || "").toLowerCase().includes(q) ||
      (p.customer_name || "").toLowerCase().includes(q);
    return matchesFY && matchesSearch;
  });

  const loadProjects = async () => {
    try {
      const res = await getAllProjects();
      setProjects(
        (res.data || []).map((p) => ({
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

  useAutoSync(["projects", "customers"], () => {
    loadProjects();
  });

  if (loading) {
    return <PageLoader variant="grid" label="Loading projects..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="page-heading">Projects</h1>
          <p className="text-[15px] text-slate-600 mt-1">
            {user?.role === "department"
              ? "Projects assigned to your department"
              : user?.role === "customer"
                ? "Projects under your organization"
                : "Explore and manage all active projects"}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 text-[14px] font-medium text-slate-700 w-fit">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          {filteredProjects.length} Active Project
          {filteredProjects.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Filter & View Toolbar */}
      <div className="enterprise-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects..."
            className="enterprise-input pl-10 pr-9"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedFY?.label || ""}
            onChange={(e) => {
              const fy = financialYears.find((f) => f.label === e.target.value);
              setSelectedFY(fy || null);
            }}
            className="enterprise-input w-auto min-w-[220px] cursor-pointer"
          >
            <option value="">All Financial Years</option>
            {financialYears.map((fy) => {
              const count = getProjectCountByFY(projects, fy);
              return (
                <option key={fy.label} value={fy.label}>
                  {fy.label} ({count})
                </option>
              );
            })}
          </select>

          <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setView("grid")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13.5px] font-medium transition-colors ${
                view === "grid"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13.5px] font-medium transition-colors ${
                view === "list"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <List className="w-4 h-4" />
              List
            </button>
          </div>
        </div>
      </div>

      {/* Projects Grid / List */}
      {filteredProjects.length === 0 ? (
        <div className="enterprise-card p-16 text-center">
          <div className="h-14 w-14 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <FolderKanban className="w-7 h-7" />
          </div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            No projects found
          </h2>
          <p className="text-[15px] text-slate-500 mt-1.5">
            {searchQuery || selectedFY
              ? "Try clearing your search or financial year filter."
              : "Projects assigned to your workspace will appear here."}
          </p>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} view="grid" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} view="list" />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
