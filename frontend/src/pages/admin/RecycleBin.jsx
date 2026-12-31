// src/pages/admin/RecycleBin.jsx
import React, { useEffect, useState } from "react";
import PageLoader from "../../components/PageLoader";
import { useAutoSync } from "../../socket/AutoRefreshSocket";
import {
  Building2,
  Clock,
  Search,
  Filter,
  FileText,
  AlertCircle,
  Folder,
  RotateCcw,
  Trash2,
  X,
  Archive,
  Loader2,
} from "lucide-react";
import { useDocumentsApi } from "../../api/documentsApi";
import { useFoldersApi } from "../../api/foldersApi";
import ConfirmRestoreModal from "../../components/modals/ConfirmRestoreModal";
import { toast } from "react-toastify";
import { useParams } from "react-router-dom";
import { useBreadcrumb } from "../../context/BreadcrumbContext";

export default function RecycleBin() {
  const { projectId } = useParams();
  const { setBreadcrumb } = useBreadcrumb();
  const { getAdminRecycleBinDocuments, restoreDocument } = useDocumentsApi();
  const { getAllDeletedFolders, restoreFolder } = useFoldersApi();

  const [documents, setDocuments] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCompany, setFilterCompany] = useState("");
  const [restoringIds, setRestoringIds] = useState(new Set());
  const [activeTab, setActiveTab] = useState("documents");

  useEffect(() => {
    setBreadcrumb([
      { label: "Dashboard", to: "/dashboard" },
      { label: "Recycle Bin" },
    ]);
  }, [setBreadcrumb]);

  const loadRecycleBin = async () => {
    try {
      setLoading(true);
      const [res, fRes] = await Promise.all([
        getAdminRecycleBinDocuments(),
        getAllDeletedFolders(),
      ]);
      setDocuments(res.data || []);
      setFolders(fRes.data || []);
    } catch (err) {
      console.error("Failed to load recycle bin:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecycleBin();
  }, [projectId]);

  useAutoSync(["recycle-bin", "documents", "folders"], () => {
    loadRecycleBin();
  });

  const uniqueCompanies = [
    ...new Set(documents.map((doc) => doc.company_name).filter(Boolean)),
  ];

  const filteredDocuments = documents.filter((doc) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (doc.title || "").toLowerCase().includes(q) ||
      (doc.company_name || "").toLowerCase().includes(q) ||
      (doc.project_name || "").toLowerCase().includes(q);
    const matchesCompany = !filterCompany || doc.company_name === filterCompany;
    return matchesSearch && matchesCompany;
  });

  const filteredFolders = folders.filter((folder) =>
    (folder.name || "").toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleConfirmRestore = async () => {
    if (!selectedItem) return;
    const id = selectedItem.data.id;
    setRestoringIds((prev) => new Set(prev).add(id));

    try {
      if (selectedItem.type === "document") {
        await restoreDocument(id);
        toast.success("Document restored successfully");
      }
      if (selectedItem.type === "folder") {
        await restoreFolder(id);
        toast.success("Folder restored successfully");
      }
      setShowConfirm(false);
      setSelectedItem(null);
      await loadRecycleBin();
    } catch (err) {
      console.error("Restore failed:", err);
      toast.error("Restore failed");
    } finally {
      setRestoringIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  if (loading) {
    return <PageLoader variant="table" label="Loading recycle bin..." />;
  }

  const totalItems = documents.length + folders.length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="page-heading">Recycle Bin</h1>
          <p className="text-[15px] text-slate-600 mt-1">
            Review deleted documents and folders, or restore them to their
            original locations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="enterprise-card px-4 py-2.5 flex items-center gap-2.5">
            <FileText className="w-4 h-4 text-slate-400" />
            <span className="text-[14px] text-slate-600">Documents:</span>
            <span className="text-[15px] font-semibold text-slate-900">
              {documents.length}
            </span>
          </div>
          <div className="enterprise-card px-4 py-2.5 flex items-center gap-2.5">
            <Folder className="w-4 h-4 text-slate-400" />
            <span className="text-[14px] text-slate-600">Folders:</span>
            <span className="text-[15px] font-semibold text-slate-900">
              {folders.length}
            </span>
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      {totalItems > 0 && (
        <div className="enterprise-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200 w-fit">
            {[
              { key: "documents", label: `Documents (${documents.length})` },
              { key: "folders", label: `Folders (${folders.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-md text-[14px] font-medium transition-colors ${
                  activeTab === tab.key
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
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

            {activeTab === "documents" && uniqueCompanies.length > 1 && (
              <div className="relative">
                <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select
                  value={filterCompany}
                  onChange={(e) => setFilterCompany(e.target.value)}
                  className="enterprise-input pl-10 pr-8 sm:w-56 cursor-pointer"
                >
                  <option value="">All Companies</option>
                  {uniqueCompanies.map((company) => (
                    <option key={company} value={company}>
                      {company}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      {totalItems === 0 ? (
        <div className="enterprise-card p-16 text-center">
          <div className="h-14 w-14 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <Trash2 className="w-7 h-7" />
          </div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            Recycle Bin is empty
          </h2>
          <p className="text-[15px] text-slate-500 max-w-md mx-auto mt-2">
            Deleted documents and folders will appear here for 30 days before
            permanent removal.
          </p>
        </div>
      ) : activeTab === "documents" ? (
        filteredDocuments.length === 0 ? (
          <div className="enterprise-card p-14 text-center">
            <Archive className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-[16px] font-medium text-slate-700">
              No matching documents
            </p>
            <p className="text-[14px] text-slate-500 mt-1">
              Try adjusting your search query or company filter.
            </p>
          </div>
        ) : (
          <div className="enterprise-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                      Document
                    </th>
                    <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                      Company
                    </th>
                    <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                      Project / Folder
                    </th>
                    <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                      Deleted On
                    </th>
                    <th className="px-6 py-3.5 text-right text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {filteredDocuments.map((doc) => {
                    const isRestoring = restoringIds.has(doc.id);
                    return (
                      <tr
                        key={doc.id}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                              <FileText className="w-4 h-4" />
                            </div>
                            <span className="text-[15px] font-medium text-slate-900">
                              {doc.title}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-[14.5px] text-slate-700">
                          <div className="inline-flex items-center gap-1.5">
                            <Building2 className="w-4 h-4 text-slate-400" />
                            <span>{doc.company_name || "—"}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-[14px] text-slate-600">
                          {doc.project_name || "—"} / {doc.folder_name || "—"}
                        </td>
                        <td className="px-6 py-4 text-[14px] text-slate-600">
                          <div className="inline-flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-slate-400" />
                            <span>
                              {new Date(doc.deleted_at).toLocaleDateString(
                                "en-US",
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                },
                              )}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            disabled={isRestoring}
                            onClick={() => {
                              setSelectedItem({ type: "document", data: doc });
                              setShowConfirm(true);
                            }}
                            className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-[14px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-60 transition-colors"
                          >
                            <RotateCcw className="w-4 h-4" />
                            {isRestoring ? "Restoring..." : "Restore"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : filteredFolders.length === 0 ? (
        <div className="enterprise-card p-14 text-center">
          <Archive className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-[16px] font-medium text-slate-700">
            No matching folders
          </p>
        </div>
      ) : (
        <div className="enterprise-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Folder Name
                  </th>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Deleted On
                  </th>
                  <th className="px-6 py-3.5 text-right text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredFolders.map((folder) => {
                  const isRestoring = restoringIds.has(folder.id);
                  return (
                    <tr
                      key={folder.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                            <Folder className="w-4 h-4" />
                          </div>
                          <span className="text-[15px] font-medium text-slate-900">
                            {folder.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[14px] text-slate-600">
                        {new Date(folder.deleted_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          disabled={isRestoring}
                          onClick={() => {
                            setSelectedItem({ type: "folder", data: folder });
                            setShowConfirm(true);
                          }}
                          className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-[14px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 disabled:opacity-60 transition-colors"
                        >
                          <RotateCcw className="w-4 h-4" />
                          {isRestoring ? "Restoring..." : "Restore"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalItems > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
          <p className="text-[14px] text-amber-900">
            Restored items are returned to their original location. Items left
            in the recycle bin are permanently removed after 30 days.
          </p>
        </div>
      )}

      <ConfirmRestoreModal
        isOpen={showConfirm}
        document={selectedItem?.type === "document" ? selectedItem?.data : null}
        folder={selectedItem?.type === "folder" ? selectedItem?.data : null}
        message={
          !selectedItem
            ? ""
            : selectedItem.type === "folder"
              ? `Are you sure you want to restore "${selectedItem.data.name}"?\nAll subfolders will also be restored.`
              : `Are you sure you want to restore "${selectedItem.data.title}"?\nThe customer will be notified automatically.`
        }
        onConfirm={handleConfirmRestore}
        onCancel={() => {
          setShowConfirm(false);
          setSelectedItem(null);
        }}
      />
    </div>
  );
}
