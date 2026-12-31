// src/components/FolderCard.jsx
import React from "react";
import { Trash2, Folder, Calendar } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

const FolderCard = ({ folder, onClick, onDelete }) => {
  const { user } = useAuth();
  const isAdminLike = user?.role === "admin" || user?.role === "techsales";

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div
      onClick={onClick}
      className="group relative cursor-pointer enterprise-card-hover p-5 flex flex-col justify-between gap-4"
    >
      {isAdminLike && !folder.is_default && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(folder.id);
          }}
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          title="Move folder to recycle bin"
          aria-label="Delete folder"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}

      <div className="h-11 w-11 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center">
        <Folder className="h-5 w-5" />
      </div>

      <div>
        <h3 className="text-[16px] font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate pr-8">
          {folder.name}
        </h3>
        <div className="flex items-center gap-1.5 text-slate-500 text-[13px] mt-1.5">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>Created {formatDate(folder.created_at)}</span>
        </div>
      </div>
    </div>
  );
};

export default FolderCard;
