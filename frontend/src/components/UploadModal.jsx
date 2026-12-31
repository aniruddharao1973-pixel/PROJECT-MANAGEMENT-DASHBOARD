// src/components/UploadModal.jsx
import React, { useState, useRef, useEffect } from "react";
import BaseModal from "./modals/BaseModal";
import { useDocumentsApi } from "../api/documentsApi";
import { toast } from "react-toastify";
import {
  UploadCloud,
  FileText,
  X,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react";

const MAX_VIDEO_SIZE = 250 * 1024 * 1024; // 250 MB
const MAX_OTHER_SIZE = 100 * 1024 * 1024; // 100 MB
const MAX_FILES = 20;

const humanFileSize = (bytes) => {
  if (bytes === 0) return "0 B";
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  return `${(bytes / Math.pow(1024, i)).toFixed(i ? 1 : 0)} ${sizes[i]}`;
};

const UploadModal = ({ open, onClose, folderId, projectId, onUploaded }) => {
  const { uploadDocument } = useDocumentsApi();

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [reviewRequested, setReviewRequested] = useState(false);
  const [progressMap, setProgressMap] = useState({});
  const [speedMap, setSpeedMap] = useState({});
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);
  const lastProgressRef = useRef({});

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isDepartment = user?.role === "department";
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  useEffect(() => {
    if (!open) {
      setFiles([]);
      setGlobalError("");
      setProgressMap({});
      setSpeedMap({});
      lastProgressRef.current = {};
      setReviewRequested(false);
      setLoading(false);
      setIsDragging(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [open]);

  if (!open) return null;

  const addFiles = (incomingFiles) => {
    if (!incomingFiles || incomingFiles.length === 0) return;
    setGlobalError("");

    setFiles((prev) => {
      const arr = Array.from(incomingFiles).slice(0, MAX_FILES);
      const existingKeys = new Set(
        prev.map((f) => `${f.file.name}|${f.file.size}|${f.file.lastModified}`),
      );

      const newItems = arr
        .map((file) => {
          const key = `${file.name}|${file.size}|${file.lastModified}`;
          const isVideo = file.type.startsWith("video/");
          const tooLarge = isVideo
            ? file.size > MAX_VIDEO_SIZE
            : file.size > MAX_OTHER_SIZE;

          return {
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
            file,
            key,
            error: tooLarge
              ? isVideo
                ? `Video exceeds ${humanFileSize(MAX_VIDEO_SIZE)}`
                : `File exceeds ${humanFileSize(MAX_OTHER_SIZE)}`
              : null,
          };
        })
        .filter((it) => !existingKeys.has(it.key));

      return [...prev, ...newItems].slice(0, MAX_FILES);
    });
  };

  const handleFileInput = (e) => {
    const selected = e.target.files;
    if (!selected || selected.length === 0) return;
    addFiles(selected);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const removeFile = (id) => {
    if (loading) return;
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setProgressMap((p) => {
      const copy = { ...p };
      delete copy[id];
      return copy;
    });
  };

  const handleUpload = async () => {
    if (loading) return;
    setGlobalError("");

    if (files.length === 0) {
      setGlobalError("Please select at least one file.");
      return;
    }

    if (files.some((f) => f.error)) {
      setGlobalError("Please remove files with errors before uploading.");
      return;
    }

    if (!folderId || !projectId) {
      setGlobalError("Missing folder or project ID.");
      return;
    }

    setLoading(true);
    setProgressMap({});

    try {
      const isSlowNetwork =
        navigator.connection &&
        (navigator.connection.effectiveType === "2g" ||
          navigator.connection.effectiveType === "3g");

      const MAX_PARALLEL_UPLOADS = isMobile || isSlowNetwork ? 1 : 2;
      const queue = [...files];
      const active = new Set();

      const uploadOne = async (item) => {
        const formData = new FormData();
        formData.append("files", item.file);
        formData.append("folderId", folderId);
        formData.append("projectId", projectId);
        formData.append("title", "");
        formData.append("reviewRequested", reviewRequested ? "true" : "false");

        await uploadDocument(formData, {
          onUploadProgress: (progressEvent) => {
            if (!progressEvent.total) return;
            const now = Date.now();
            const prev = lastProgressRef.current[item.id] || {
              time: now,
              loaded: 0,
            };
            const timeDiff = (now - prev.time) / 1000;
            const bytesDiff = progressEvent.loaded - prev.loaded;
            const speedKbps =
              timeDiff > 0 && bytesDiff > 0
                ? Math.round(bytesDiff / 1024 / timeDiff)
                : 0;

            lastProgressRef.current[item.id] = {
              time: now,
              loaded: progressEvent.loaded,
            };

            const pct = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total,
            );
            setProgressMap((prevMap) => ({ ...prevMap, [item.id]: pct }));
            setSpeedMap((prevMap) => ({ ...prevMap, [item.id]: speedKbps }));
          },
        });
      };

      while (queue.length > 0 || active.size > 0) {
        while (queue.length > 0 && active.size < MAX_PARALLEL_UPLOADS) {
          const item = queue.shift();
          const task = uploadOne(item).finally(() => active.delete(task));
          active.add(task);
        }
        if (active.size > 0) {
          await Promise.race(active);
        }
      }

      toast.success(
        `${files.length} ${files.length === 1 ? "file" : "files"} uploaded successfully`,
      );
      onUploaded?.();
      onClose();
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Upload failed. Please try again.";
      setGlobalError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BaseModal
      open={open}
      onClose={() => !loading && onClose()}
      title="Upload Documents"
      subtitle="Add one or multiple files to this project folder."
      maxWidth="sm:max-w-xl"
    >
      <div className="space-y-5">
        {/* Dropzone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => !loading && fileInputRef.current?.click()}
          className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors cursor-pointer ${
            isDragging
              ? "border-indigo-500 bg-indigo-50/60"
              : "border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileInput}
            className="hidden"
            disabled={loading}
          />

          <div className="h-12 w-12 rounded-xl bg-white border border-slate-200 text-indigo-600 shadow-sm flex items-center justify-center mx-auto mb-3">
            <UploadCloud className="w-6 h-6" />
          </div>

          <p className="text-[15px] font-semibold text-slate-900">
            Click to browse or drag and drop files here
          </p>
          <p className="text-[13.5px] text-slate-500 mt-1">
            Videos up to 250 MB · Other files up to 100 MB (max {MAX_FILES}{" "}
            files)
          </p>
        </div>

        {/* Global Error */}
        {globalError && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-[14px] font-medium text-rose-700">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{globalError}</span>
          </div>
        )}

        {/* Selected Files List */}
        {files.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-semibold text-slate-700">
                Selected Files ({files.length})
              </span>
              {!loading && (
                <button
                  type="button"
                  onClick={() => setFiles([])}
                  className="text-[13px] font-medium text-slate-500 hover:text-rose-600 transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1">
              {files.map((item) => {
                const pct = progressMap[item.id] ?? 0;
                const speed = speedMap[item.id] ?? 0;
                const isDone = pct === 100;

                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border ${
                      item.error
                        ? "border-rose-200 bg-rose-50/50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <FileText className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[14px] font-medium text-slate-900 truncate">
                            {item.file.name}
                          </p>
                          <p className="text-[12.5px] text-slate-500">
                            {humanFileSize(item.file.size)}
                            {loading && pct > 0 && pct < 100 && (
                              <span className="ml-2 text-indigo-600 font-medium">
                                {pct}%{speed > 0 ? ` · ${speed} KB/s` : ""}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      {!loading && (
                        <button
                          type="button"
                          onClick={() => removeFile(item.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                          aria-label="Remove file"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {item.error && (
                      <p className="mt-1.5 text-[12.5px] font-medium text-rose-600">
                        {item.error}
                      </p>
                    )}

                    {loading && pct > 0 && (
                      <div className="mt-2.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all duration-150"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Department Review Option */}
        {isDepartment && (
          <label className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={reviewRequested}
              onChange={(e) => setReviewRequested(e.target.checked)}
              disabled={loading}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-[14px] font-medium text-slate-700">
              Submit for administrator review upon upload
            </span>
          </label>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200">
          <span className="text-[13.5px] text-slate-500">
            {files.length === 0
              ? "No files selected"
              : `${files.length} ${files.length === 1 ? "file" : "files"} ready`}
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpload}
              disabled={
                loading || files.length === 0 || files.some((f) => f.error)
              }
              className="btn-primary"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  Upload Document
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </BaseModal>
  );
};

export default UploadModal;
