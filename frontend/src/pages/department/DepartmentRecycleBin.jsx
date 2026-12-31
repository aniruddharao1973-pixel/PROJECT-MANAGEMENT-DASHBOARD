// src/pages/department/DepartmentRecycleBin.jsx
import React, { useEffect, useState } from "react";
import PageLoader from "../../components/PageLoader";
import { useAutoSync } from "../../socket/AutoRefreshSocket";
import {
  Trash2,
  RotateCcw,
  FileText,
  Folder,
  Clock,
  AlertCircle,
  Loader2,
  Search,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { useDepartmentsApi } from "../../api/departmentsApi";
import RestoreRequestModal from "../../components/modals/RestoreRequestModal";
import { useBreadcrumb } from "../../context/BreadcrumbContext";

const DepartmentRecycleBin = () => {
  const { setBreadcrumb } = useBreadcrumb();
  const { getDepartmentRecycleBinDocuments, getDepartmentRecycleBinFolders } =
    useDepartmentsApi();

  const [documents, setDocuments] = useState([]);
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("documents");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    setBreadcrumb([
      { label: "Dashboard", to: "/department/dashboard" },
      { label: "Recycle Bin" },
    ]);
  }, [setBreadcrumb]);

  const loadRecycleBin = async () => {
    try {
      setLoading(true);
      const [docsRes, foldersRes] = await Promise.all([
        getDepartmentRecycleBinDocuments(),
        getDepartmentRecycleBinFolders(),
      ]);
      setDocuments(docsRes?.data || []);
      setFolders(foldersRes?.data || []);
    } catch (err) {
      console.error("Recycle bin load error:", err);
      toast.error("Failed to load recycle bin");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecycleBin();
  }, []);

  useAutoSync(["recycle-bin", "documents", "folders"], () => {
    loadRecycleBin();
  });

  const filteredDocuments = documents.filter((d) =>
    (d.title || "").toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredFolders = folders.filter((f) =>
    (f.name || "").toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (loading) {
    return <PageLoader variant="table" label="Loading recycle bin..." />;
  }

  const totalItems = documents.length + folders.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="page-heading">Recycle Bin</h1>
          <p className="text-[15px] text-slate-600 mt-1">
            Review deleted department items or request restoration from an
            administrator.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="enterprise-card px-4 py-2.5 flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-400" />
            <span className="text-[14px] text-slate-600">Documents:</span>
            <span className="text-[15px] font-semibold text-slate-900">
              {documents.length}
            </span>
          </div>
          <div className="enterprise-card px-4 py-2.5 flex items-center gap-2">
            <Folder className="w-4 h-4 text-slate-400" />
            <span className="text-[14px] text-slate-600">Folders:</span>
            <span className="text-[15px] font-semibold text-slate-900">
              {folders.length}
            </span>
          </div>
        </div>
      </div>

      {totalItems > 0 && (
        <div className="enterprise-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search deleted items..."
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
      )}

      {totalItems === 0 ? (
        <div className="enterprise-card p-16 text-center">
          <div className="h-14 w-14 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
            <Trash2 className="w-7 h-7" />
          </div>
          <h2 className="text-[20px] font-semibold text-slate-900">
            Recycle Bin is empty
          </h2>
          <p className="text-[15px] text-slate-500 max-w-md mx-auto mt-2">
            Deleted documents and folders will appear here for 30 days.
          </p>
        </div>
      ) : activeTab === "documents" ? (
        <div className="enterprise-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Document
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
                {filteredDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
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
                    <td className="px-6 py-4 text-[14px] text-slate-600">
                      <div className="inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <span>
                          {new Date(doc.deleted_at).toLocaleDateString()}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedItem({
                            id: doc.id,
                            type: "document",
                            title: doc.title,
                            project_name: doc.project_name,
                          });
                          setShowConfirm(true);
                        }}
                        className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-[14px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Request Restore
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="enterprise-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3.5 text-left text-[12px] font-semibold text-slate-500 uppercase tracking-wider">
                    Folder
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
                {filteredFolders.map((folder) => (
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
                      {new Date(folder.deleted_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedItem({
                            id: folder.id,
                            type: "folder",
                            name: folder.name,
                          });
                          setShowConfirm(true);
                        }}
                        className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg text-[14px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Request Restore
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalItems > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
          <p className="text-[14px] text-amber-900">
            Restore requests require administrator approval. Items are
            permanently deleted after 30 days.
          </p>
        </div>
      )}

      <RestoreRequestModal
        isOpen={showConfirm}
        item={selectedItem}
        onClose={(success) => {
          setShowConfirm(false);
          setSelectedItem(null);
          if (success) {
            toast.success(
              "Restore request sent. You will be notified after approval.",
            );
          }
        }}
      />
    </div>
  );
};

export default DepartmentRecycleBin;
