// src/components/RecycleBinFoldersTable.jsx
import React, { useState } from "react";
import {
  Folder,
  RotateCcw,
  Trash2,
  Clock,
  Search,
  FolderOpen,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";

const RecycleBinFoldersTable = ({ folders = [], onRestore }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [restoringIds, setRestoringIds] = useState(new Set());
  const [restoredIds, setRestoredIds] = useState(new Set());

  const filteredFolders = folders.filter((folder) =>
    (folder.name || "").toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleRestore = async (folderId) => {
    setRestoringIds((prev) => new Set(prev).add(folderId));
    try {
      await onRestore(folderId);
      setRestoredIds((prev) => new Set(prev).add(folderId));
      setTimeout(() => {
        setRestoredIds((prev) => {
          const next = new Set(prev);
          next.delete(folderId);
          return next;
        });
      }, 2000);
    } finally {
      setRestoringIds((prev) => {
        const next = new Set(prev);
        next.delete(folderId);
        return next;
      });
    }
  };

  if (!folders.length) {
    return (
      <div className="enterprise-card p-14 text-center">
        <div className="h-14 w-14 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
          <Trash2 className="w-7 h-7" />
        </div>
        <h3 className="text-[20px] font-semibold text-slate-900">
          No deleted folders
        </h3>
        <p className="text-[15px] text-slate-500 max-w-md mx-auto mt-2">
          Deleted folders will appear here and can be restored within 30 days.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="enterprise-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="card-heading">Deleted Folders</h2>
          <p className="text-[14px] text-slate-500 mt-0.5">
            {folders.length} folder{folders.length !== 1 ? "s" : ""} in recycle
            bin
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search folders..."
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

      <div className="enterprise-card overflow-hidden">
        {filteredFolders.length === 0 ? (
          <div className="p-14 text-center">
            <FolderOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-[15px] text-slate-600">
              No folders match your search
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Folder Name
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
                {filteredFolders.map((folder) => {
                  const isRestoring = restoringIds.has(folder.id);
                  const isRestored = restoredIds.has(folder.id);

                  return (
                    <tr
                      key={folder.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                            {isRestored ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Folder className="w-4 h-4" />
                            )}
                          </div>
                          <span className="text-[15px] font-medium text-slate-900">
                            {folder.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-[14px] text-slate-600">
                        <div className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-slate-400" />
                          <span>
                            {new Date(folder.deleted_at).toLocaleString()}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleRestore(folder.id)}
                          disabled={isRestoring || isRestored}
                          className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-[14px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-60 transition-colors"
                        >
                          {isRestored ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              Restored
                            </>
                          ) : (
                            <>
                              <RotateCcw className="w-4 h-4" />
                              {isRestoring ? "Restoring..." : "Restore"}
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-slate-600 mt-0.5 shrink-0" />
        <p className="text-[14px] text-slate-700">
          Folders in the recycle bin are permanently deleted after 30 days.
        </p>
      </div>
    </div>
  );
};

export default RecycleBinFoldersTable;
