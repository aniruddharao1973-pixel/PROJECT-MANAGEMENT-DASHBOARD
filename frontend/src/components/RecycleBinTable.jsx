// src/components/RecycleBinTable.jsx
import React, { useState } from "react";
import {
  RotateCcw,
  Mail,
  Trash2,
  FileText,
  FolderOpen,
  Search,
  AlertCircle,
  CheckCircle2,
  X,
  Archive,
  Clock,
  Filter,
} from "lucide-react";
import { formatDate } from "../utils/formatDate";

const RecycleBinTable = ({
  documents = [],
  role,
  onRequestRestore,
  onRestore,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterProject, setFilterProject] = useState("");
  const [processingIds, setProcessingIds] = useState(new Set());
  const [completedIds, setCompletedIds] = useState(new Set());

  const uniqueProjects = [
    ...new Set(documents.map((doc) => doc.project_name).filter(Boolean)),
  ];

  const filteredDocuments = documents.filter((doc) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (doc.title || "").toLowerCase().includes(q) ||
      (doc.project_name || "").toLowerCase().includes(q) ||
      (doc.folder_name || "").toLowerCase().includes(q);
    const matchesProject = !filterProject || doc.project_name === filterProject;
    return matchesSearch && matchesProject;
  });

  const handleAction = async (docId, actionFunction) => {
    setProcessingIds((prev) => new Set(prev).add(docId));
    try {
      await actionFunction(docId);
      setCompletedIds((prev) => new Set(prev).add(docId));
      setTimeout(() => {
        setCompletedIds((prev) => {
          const next = new Set(prev);
          next.delete(docId);
          return next;
        });
      }, 2000);
    } finally {
      setProcessingIds((prev) => {
        const next = new Set(prev);
        next.delete(docId);
        return next;
      });
    }
  };

  if (!documents.length) {
    return (
      <div className="enterprise-card p-14 text-center">
        <div className="h-14 w-14 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
          <Trash2 className="w-7 h-7" />
        </div>
        <h3 className="text-[20px] font-semibold text-slate-900">
          No deleted documents
        </h3>
        <p className="text-[15px] text-slate-500 max-w-md mx-auto mt-2">
          Deleted documents will appear here. You can restore them or request
          restoration within 30 days.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="enterprise-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="card-heading">Deleted Documents</h2>
          <p className="text-[14px] text-slate-500 mt-0.5">
            {documents.length} document{documents.length !== 1 ? "s" : ""} in
            recycle bin
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {uniqueProjects.length > 1 && (
            <div className="relative">
              <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                value={filterProject}
                onChange={(e) => setFilterProject(e.target.value)}
                className="enterprise-input pl-10 pr-8 sm:w-52 cursor-pointer"
              >
                <option value="">All Projects</option>
                {uniqueProjects.map((project) => (
                  <option key={project} value={project}>
                    {project}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="enterprise-input pl-10 pr-9 sm:w-72"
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
        </div>
      </div>

      {/* Table */}
      <div className="enterprise-card overflow-hidden">
        {filteredDocuments.length === 0 ? (
          <div className="p-14 text-center">
            <Archive className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-[16px] font-medium text-slate-700">
              No matching documents
            </p>
            <p className="text-[14px] text-slate-500 mt-1">
              Try adjusting your search or project filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Document
                  </th>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Project
                  </th>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Folder
                  </th>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Deleted
                  </th>
                  <th className="px-6 py-3.5 text-right text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredDocuments.map((doc) => {
                  const isProcessing = processingIds.has(doc.id);
                  const isCompleted = completedIds.has(doc.id);

                  return (
                    <tr
                      key={doc.id}
                      className={`hover:bg-slate-50 transition-colors ${
                        isCompleted ? "bg-emerald-50/40" : ""
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                            {isCompleted ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <FileText className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[15px] font-medium text-slate-900 truncate">
                              {doc.title}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[13px] font-medium bg-slate-100 text-slate-700">
                          {doc.project_name || "—"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-[14.5px] text-slate-600">
                        <div className="inline-flex items-center gap-1.5">
                          <FolderOpen className="w-4 h-4 text-slate-400" />
                          <span>{doc.folder_name || "—"}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-[14px] text-slate-600">
                        <div className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-slate-400" />
                          <span>{formatDate(doc.deleted_at)}</span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        {["customer", "collaborator"].includes(role) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAction(doc.id, onRequestRestore);
                            }}
                            disabled={isProcessing || isCompleted}
                            className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-[14px] font-medium bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 disabled:opacity-60 transition-colors"
                          >
                            {isCompleted ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                Request Sent
                              </>
                            ) : (
                              <>
                                <Mail className="w-4 h-4" />
                                {isProcessing ? "Sending..." : "Request Restore"}
                              </>
                            )}
                          </button>
                        )}

                        {(role === "admin" || role === "techsales") && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAction(doc.id, onRestore);
                            }}
                            disabled={isProcessing || isCompleted}
                            className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-[14px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-60 transition-colors"
                          >
                            {isCompleted ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" />
                                Restored
                              </>
                            ) : (
                              <>
                                <RotateCcw className="w-4 h-4" />
                                {isProcessing ? "Restoring..." : "Restore"}
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Retention Policy Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
        <div className="text-[14px] text-amber-900">
          <span className="font-semibold">Retention policy: </span>
          Documents are permanently deleted after 30 days in the recycle bin.
        </div>
      </div>
    </div>
  );
};

export default RecycleBinTable;
