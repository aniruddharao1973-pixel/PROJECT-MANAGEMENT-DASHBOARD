// // src/components/FileCard.jsx
// import React, { useEffect, useRef, useState } from "react";
// import { getFileIcon } from "../utils/fileIcons";
// import { formatDate } from "../utils/formatDate";
// import { toast } from "react-toastify";
// import {
//   User,
//   Calendar,
//   Trash2,
//   History,
//   ChevronRight,
//   Shield,
//   Download,
// } from "lucide-react";

// const FileCard = ({
//   document,
//   user,
//   onView,
//   onDelete,
//   onVersions,
//   canView,
//   canDelete,
//   canDownload,
// }) => {
//   const fileType = document.filename
//     ? document.filename.split(".").pop().toUpperCase()
//     : "UNKNOWN";

//   const Icon = getFileIcon(fileType);
//   const uploadedBy = document.uploaded_by_name || "Unknown User";

//   const titleRef = useRef(null);
//   const [isOverflowing, setIsOverflowing] = useState(false);

//   const handleDownload = async (e) => {
//     e.stopPropagation();

//     if (!canDownload) return;

//     try {
//       const token = localStorage.getItem("token");

//       // ==========================================
//       // GET LATEST VERSION
//       // ==========================================
//       const versionsRes = await fetch(
//         `${import.meta.env.VITE_API_URL}/api/documents/${document.id}/versions`,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         },
//       );

//       if (!versionsRes.ok) {
//         throw new Error("Failed to fetch versions");
//       }

//       const versions = await versionsRes.json();

//       const latest = versions?.[0];

//       if (!latest) {
//         throw new Error("No file version found");
//       }

//       // ==========================================
//       // DIRECT BROWSER DOWNLOAD
//       // ==========================================

//       // ==========================================
//       // DIRECT BROWSER DOWNLOAD (NO NEW TAB)
//       // ==========================================

//       const link = window.document.createElement("a");
//       link.href = `${import.meta.env.VITE_API_URL}/api/documents/download/${latest.id}?token=${encodeURIComponent(token)}`;
//       link.setAttribute(
//         "download",
//         latest.original_filename || latest.filename || "download",
//       );
//       link.style.display = "none";

//       window.document.body.appendChild(link);
//       link.click();
//       link.remove();
//     } catch (err) {
//       console.error(err);

//       toast.error(err.message || "Download failed");
//     }
//   };

//   useEffect(() => {
//     const el = titleRef.current;
//     if (el) {
//       setIsOverflowing(el.scrollWidth > el.clientWidth);
//     }
//   }, [document.original_filename, document.filename, document.title]);

//   return (
//     <div
//       className="
//     group relative
//     bg-white border border-gray-200 rounded-2xl p-5
//     hover:shadow-lg hover:shadow-indigo-500/10
//     hover:border-indigo-200
//     transition-all duration-300
//   "
//     >
//       {/* gradient */}
//       <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-50/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />

//       {/* Delete */}
//       {canDelete && (
//         <button
//           onClick={(e) => {
//             e.stopPropagation();
//             onDelete();
//           }}
//           className="
//             absolute top-3 right-3 z-10
//             opacity-0 group-hover:opacity-100
//             p-2 rounded-lg
//             text-gray-400 hover:text-red-600 hover:bg-red-50
//             transition
//           "
//         >
//           <Trash2 className="w-4 h-4" />
//         </button>
//       )}

//       <div className="relative z-10 flex gap-4">
//         {/* Icon */}
//         <div
//           className="
//             h-14 w-14 flex items-center justify-center
//             rounded-xl
//             bg-gradient-to-br from-blue-500 to-indigo-600
//             text-white shadow-md
//             group-hover:scale-105
//             transition
//           "
//         >
//           {Icon && <div className="w-6 h-6">{Icon}</div>}
//         </div>

//         {/* Content */}
//         <div className="flex-1 min-w-0">
//           {/* File Name (CLICKABLE) */}
//           <div className="overflow-hidden relative">
//             <button
//               ref={titleRef}
//               onClick={(e) => {
//                 e.stopPropagation();
//                 if (canView) onView();
//               }}
//               disabled={!canView}
//               className={`
//                 text-left w-full text-sm font-semibold
//                 whitespace-nowrap transition
//                 ${
//                   canView
//                     ? "text-gray-900 hover:text-indigo-600 cursor-pointer"
//                     : "text-gray-400 cursor-not-allowed"
//                 }
//                 ${isOverflowing ? "animate-marquee" : "truncate"}
//               `}
//             >
//               {document.original_filename ||
//                 document.filename ||
//                 document.title}
//             </button>
//           </div>

//           {/* Meta */}
//           <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
//             <User className="w-3.5 h-3.5" />
//             <span>{uploadedBy}</span>
//           </div>

//           {/* Actions */}
//           <div className="flex items-center gap-2 mt-4">
//             {/* DOWNLOAD */}
//             <button
//               onClick={handleDownload}
//               disabled={!canDownload}
//               className={`
//                 px-3 py-1.5 text-xs font-medium rounded-md
//                 flex items-center gap-1 transition
//                 ${
//                   canDownload
//                     ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:shadow"
//                     : "bg-gray-100 text-gray-400 cursor-not-allowed"
//                 }
//               `}
//             >
//               <Download className="w-4 h-4" />
//               <span className="hidden sm:inline">Download</span>
//             </button>

//             {/* HISTORY */}
//             <button
//               onClick={(e) => {
//                 e.stopPropagation();
//                 onVersions();
//               }}
//               className="
//                 px-3 py-1.5 text-xs font-medium rounded-md
//                 border border-gray-200 text-gray-700
//                 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600
//                 transition flex items-center gap-1
//               "
//             >
//               <History className="w-4 h-4" />
//               <span className="hidden sm:inline">History</span>
//               <ChevronRight className="w-3 h-3" />
//             </button>
//           </div>

//           {/* Tags */}
//           <div className="flex gap-2 mt-3">
//             <span className="px-2 py-1 text-xs rounded-md bg-gray-100 text-gray-600">
//               {fileType}
//             </span>

//             <span className="px-2 py-1 text-xs rounded-md bg-indigo-50 text-indigo-600 flex items-center gap-1">
//               <Shield className="w-3 h-3" />v{document.current_version}
//             </span>
//           </div>

//           {/* Footer */}
//           <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
//             <Calendar className="w-3.5 h-3.5" />
//             {formatDate(document.created_at)}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default FileCard;

import React, { useEffect, useRef, useState } from "react";

import { getFileIcon } from "../utils/fileIcons";

import { formatDate } from "../utils/formatDate";

import { toast } from "react-toastify";

import {
  User,
  Calendar,
  Trash2,
  History,
  ChevronRight,
  Shield,
  Download,
  Eye,
} from "lucide-react";

const FileCard = ({
  document,
  user,
  onView,
  onDelete,
  onVersions,
  canView,
  canDelete,
  canDownload,
}) => {
  const fileType = document.filename
    ? document.filename.split(".").pop().toUpperCase()
    : "UNKNOWN";

  const Icon = getFileIcon(fileType);

  const uploadedBy = document.uploaded_by_name || "Unknown User";

  const titleRef = useRef(null);

  const [isOverflowing, setIsOverflowing] = useState(false);

  // ================= DOWNLOAD =================
  const handleDownload = async (e) => {
    e.stopPropagation();

    if (!canDownload) return;

    try {
      const token = localStorage.getItem("token");

      const versionsRes = await fetch(
        `${import.meta.env.VITE_API_URL}/api/documents/${document.id}/versions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!versionsRes.ok) {
        throw new Error("Failed to fetch versions");
      }

      const versions = await versionsRes.json();

      const latest = versions?.[0];

      if (!latest) {
        throw new Error("No file version found");
      }

      const link = window.document.createElement("a");

      link.href = `${import.meta.env.VITE_API_URL}/api/documents/download/${latest.id}?token=${encodeURIComponent(token)}`;

      link.setAttribute(
        "download",
        latest.original_filename || latest.filename || "download",
      );

      link.style.display = "none";

      window.document.body.appendChild(link);

      link.click();

      link.remove();
    } catch (err) {
      console.error(err);

      toast.error(err.message || "Download failed");
    }
  };

  // ================= TITLE OVERFLOW =================
  useEffect(() => {
    const el = titleRef.current;

    if (el) {
      setIsOverflowing(el.scrollWidth > el.clientWidth);
    }
  }, [document.original_filename, document.filename, document.title]);

  return (
    <div
      className="
        group
        relative
        overflow-hidden
        rounded-3xl
        border
        border-slate-200
        bg-white
        p-5
        shadow-sm
        transition-all
        duration-300
        hover:-translate-y-1
        hover:border-indigo-200
        hover:shadow-xl
      "
    >
      {/* Accent */}
      <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-blue-500 to-indigo-600" />

      {/* Delete */}
      {canDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();

            onDelete();
          }}
          className="
            absolute
            right-4
            top-4
            z-10
            rounded-xl
            p-2
            text-slate-400
            opacity-0
            transition-all
            duration-200
            hover:bg-red-50
            hover:text-red-600
            group-hover:opacity-100
          "
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}

      <div className="flex gap-4">
        {/* Icon */}
        <div
          className="
            flex
            h-14
            w-14
            flex-shrink-0
            items-center
            justify-center
            rounded-2xl
            bg-gradient-to-br
            from-blue-500
            to-indigo-600
            text-white
            shadow-lg
            transition-all
            duration-300
            group-hover:scale-105
          "
        >
          {Icon && <div className="h-6 w-6">{Icon}</div>}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          {/* Title */}
          <div className="relative overflow-hidden">
            <button
              ref={titleRef}
              onClick={(e) => {
                e.stopPropagation();

                if (canView) onView();
              }}
              disabled={!canView}
              className={`
                w-full
                text-left
                text-base
                font-semibold
                transition-all
                duration-200
                ${
                  canView
                    ? "cursor-pointer text-slate-900 hover:text-indigo-600"
                    : "cursor-not-allowed text-slate-400"
                }
                ${
                  isOverflowing
                    ? "animate-marquee whitespace-nowrap"
                    : "truncate"
                }
              `}
            >
              {document.original_filename ||
                document.filename ||
                document.title}
            </button>
          </div>

          {/* Uploaded By */}
          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
            <User className="h-4 w-4" />

            <span className="truncate">{uploadedBy}</span>
          </div>

          {/* Tags */}
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {fileType}
            </span>

            <span className="flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
              <Shield className="h-3 w-3" />v{document.current_version}
            </span>
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {/* View */}
            <button
              onClick={(e) => {
                e.stopPropagation();

                if (canView) onView();
              }}
              disabled={!canView}
              className={`
                inline-flex
                items-center
                gap-2
                rounded-xl
                px-3
                py-2
                text-xs
                font-semibold
                transition-all
                duration-200
                ${
                  canView
                    ? "bg-slate-100 text-slate-700 hover:bg-slate-900 hover:text-white"
                    : "cursor-not-allowed bg-slate-100 text-slate-300"
                }
              `}
            >
              <Eye className="h-4 w-4" />

              <span>Preview</span>
            </button>

            {/* Download */}
            <button
              onClick={handleDownload}
              disabled={!canDownload}
              className={`
                inline-flex
                items-center
                gap-2
                rounded-xl
                px-3
                py-2
                text-xs
                font-semibold
                transition-all
                duration-200
                ${
                  canDownload
                    ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md hover:shadow-lg"
                    : "cursor-not-allowed bg-slate-100 text-slate-300"
                }
              `}
            >
              <Download className="h-4 w-4" />

              <span>Download</span>
            </button>

            {/* History */}
            <button
              onClick={(e) => {
                e.stopPropagation();

                onVersions();
              }}
              className="
                inline-flex
                items-center
                gap-2
                rounded-xl
                border
                border-slate-200
                px-3
                py-2
                text-xs
                font-semibold
                text-slate-700
                transition-all
                duration-200
                hover:border-indigo-200
                hover:bg-indigo-50
                hover:text-indigo-600
              "
            >
              <History className="h-4 w-4" />

              <span>History</span>

              <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          {/* Footer */}
          <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />

            {formatDate(document.created_at)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileCard;
