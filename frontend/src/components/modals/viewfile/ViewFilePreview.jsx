// src/components/modals/viewfile/ViewFilePreview.jsx
import React, { useEffect, useState, useRef, useCallback } from "react";
import { diffWords, diffSentences, diffLines } from "diff";
import DrawSignatureCanvas from "../../signature/DrawSignatureCanvas";
import * as pdfjs from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker?url";
import CsvPreview from "../../filepreview/CsvPreview";
import ExcelPreview from "../../filepreview/ExcelPreview";
import {
  FileText,
  PenTool,
  Check,
  X,
  Download,
  Save,
  Move,
  Info,
  Loader2,
} from "lucide-react";

const FALLBACK_FILE_PATH = "/mnt/data/preview.png";

const ViewFilePreview = ({
  file,
  projectId,
  folderId,
  API_BASE,
  pushToast,
  user,
  onSignInsidePdf,
  signing = false,
}) => {
  const isDesktop = window.matchMedia("(min-width: 768px)").matches;
  const isMobile = !isDesktop;

  /* ===== device-friendly file URL builder ===== */
  const filePath = file.file_path || FALLBACK_FILE_PATH;
  const normalizedPath = filePath.replace(/\\/g, "/");

  const resolveHostForDevice = (url) => {
    try {
      const u = new URL(url);
      if (
        (u.hostname === "localhost" || u.hostname === "127.0.0.1") &&
        window.location.hostname !== "localhost" &&
        window.location.hostname !== "127.0.0.1"
      ) {
        u.hostname = window.location.hostname;
        return u.toString();
      }
      return url;
    } catch {
      return url;
    }
  };

  const makeAbsoluteFromBase = (base, path) => {
    const baseClean = base.replace(/\/$/, "");
    const pathClean = path.replace(/^\//, "");
    return `${baseClean}/${pathClean}`;
  };

  const fileUrl = normalizedPath.startsWith("http")
    ? resolveHostForDevice(normalizedPath)
    : makeAbsoluteFromBase(
        resolveHostForDevice(API_BASE.replace(/\/$/, "")),
        normalizedPath.replace(/^\//, ""),
      );

  const filename = file.filename || "file";
  const ext = filename.split(".").pop().toLowerCase();
  const isImage = ["jpg", "jpeg", "png", "gif", "webp"].includes(ext);
  const isPdf = ext === "pdf";
  const isText = ext === "txt";
  const isCsv = ext === "csv";
  const isExcel = ["xlsx", "xls"].includes(ext);
  const isPpt = ["ppt", "pptx"].includes(ext);
  const isVideo = ["mp4", "webm", "ogg", "mov"].includes(ext);

  /* ========================= ROLE GUARD ========================= */
  const canSign =
    user?.role === "admin" ||
    user?.role === "techsales" ||
    (user?.role === "customer" && file.allow_customer_sign === true) ||
    (user?.role === "department" && file.allow_department_sign === true);

  /* ========================= STATE ========================= */
  const [textContent, setTextContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [oldText, setOldText] = useState("");
  const [savingTxt, setSavingTxt] = useState(false);

  // Signature studio & placement state
  const [showDrawModal, setShowDrawModal] = useState(false);
  const [pendingSignature, setPendingSignature] = useState(null); // { dataUrl, aspectRatio }
  const [signatures, setSignatures] = useState([]);
  const [selectedSigId, setSelectedSigId] = useState(null);
  const [ghostPos, setGhostPos] = useState(null); // { x, y } relative to scroll container

  const scrollContainerRef = useRef(null);
  const pdfRef = useRef(null);
  const videoRef = useRef(null);

  // Drag / Resize refs
  const interactionRef = useRef(null);

  /* ========================= LOAD TXT CONTENT ========================= */
  useEffect(() => {
    if (isText) {
      setLoading(true);
      fetch(fileUrl)
        .then((res) => res.text())
        .then((txt) => {
          setTextContent(txt);
          setOldText(txt);
          setLoading(false);
        })
        .catch(() => {
          setTextContent("Failed to load text file");
          setLoading(false);
        });
    }
  }, [fileUrl, isText]);

  /* ========================= SAVE TXT AS NEW VERSION ========================= */
  const handleSaveTxt = async () => {
    if (!projectId || !folderId) {
      pushToast("Missing projectId or folderId", "error");
      return;
    }

    try {
      setSavingTxt(true);

      let changeLog = { changes: [] };
      const wordDiff = diffWords(oldText, textContent);
      const wordChanges = wordDiff.filter((p) => p.added || p.removed);

      if (wordChanges.length > 0) {
        wordChanges.forEach((part) => {
          changeLog.changes.push({
            type: "word",
            old: part.removed ? part.value : "",
            new: part.added ? part.value : "",
          });
        });
      } else {
        const sentenceDiff = diffSentences(oldText, textContent);
        const sentenceChanges = sentenceDiff.filter(
          (p) => p.added || p.removed,
        );

        if (sentenceChanges.length > 0) {
          sentenceChanges.forEach((part) => {
            changeLog.changes.push({
              type: "sentence",
              old: part.removed ? part.value : "",
              new: part.added ? part.value : "",
            });
          });
        } else {
          const paraDiff = diffLines(oldText, textContent);
          paraDiff
            .filter((p) => p.added || p.removed)
            .forEach((part) => {
              changeLog.changes.push({
                type: "paragraph",
                old: part.removed ? part.value : "",
                new: part.added ? part.value : "",
              });
            });
        }
      }

      changeLog.changed_by = {
        id: user.id,
        name: user.name,
        role: user.role,
      };

      const blob = new Blob([textContent], { type: "text/plain" });
      const editedFile = new File([blob], file.filename, {
        type: "text/plain",
      });

      const formData = new FormData();
      formData.append("projectId", projectId);
      formData.append("folderId", folderId);
      formData.append("title", file.title);
      formData.append("comment", "Edited text file");
      formData.append("changeLog", JSON.stringify(changeLog));
      formData.append("file", editedFile);

      const token = localStorage.getItem("token");

      const resp = await fetch(`${API_BASE}/api/documents/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!resp.ok) throw new Error("Upload failed");

      pushToast("Saved as new version", "success");
    } catch (err) {
      console.error(err);
      pushToast("Failed to save file", "error");
    } finally {
      setSavingTxt(false);
    }
  };

  /* ========================= PDF.JS MULTI PAGE RENDER ========================= */
  useEffect(() => {
    if (!isPdf) {
      if (!isText) setLoading(false);
      return;
    }

    const container = pdfRef.current;
    if (!container) return;

    let cancelled = false;

    const renderPdf = async () => {
      setLoading(true);
      try {
        pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

        const loadingTask = pdfjs.getDocument({
          url: fileUrl,
          withCredentials: false,
          rangeChunkSize: 65536,
        });
        const pdf = await loadingTask.promise;
        if (cancelled) return;

        container.innerHTML = "";

        const outputScale = Math.max(window.devicePixelRatio || 1, 1);

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          if (cancelled) break;

          const page = await pdf.getPage(pageNum);
          const availableWidth = Math.max(
            (scrollContainerRef.current?.clientWidth || container.clientWidth || 720) - 48,
            320,
          );
          const unscaledViewport = page.getViewport({ scale: 1 });
          const scale = Math.min(availableWidth / unscaledViewport.width, 1.35);
          const viewport = page.getViewport({ scale });

          const pageWrapper = document.createElement("div");
          pageWrapper.style.position = "relative";
          pageWrapper.style.width = `${viewport.width}px`;
          pageWrapper.style.height = `${viewport.height}px`;
          pageWrapper.style.marginBottom = "20px";
          pageWrapper.style.background = "#ffffff";
          pageWrapper.style.borderRadius = "8px";
          pageWrapper.style.boxShadow = "0 1px 3px rgba(15, 23, 42, 0.08), 0 0 0 1px rgba(15, 23, 42, 0.06)";
          pageWrapper.style.overflow = "hidden";
          pageWrapper.dataset.pageNumber = String(pageNum);

          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          canvas.width = Math.floor(viewport.width * outputScale);
          canvas.height = Math.floor(viewport.height * outputScale);
          canvas.style.width = `${viewport.width}px`;
          canvas.style.height = `${viewport.height}px`;
          canvas.style.display = "block";

          ctx.setTransform(outputScale, 0, 0, outputScale, 0, 0);

          pageWrapper.appendChild(canvas);
          container.appendChild(pageWrapper);

          await page.render({ canvasContext: ctx, viewport }).promise;
        }

        if (!cancelled) setLoading(false);
      } catch (err) {
        if (cancelled) return;
        console.error("PDF RENDER ERROR:", err);
        setLoading(false);
        pushToast(
          `Unable to render PDF preview: ${err?.message || "unknown error"}`,
          "error",
        );
      }
    };

    const raf = requestAnimationFrame(renderPdf);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [fileUrl, isPdf, isText]);

  /* ========================= PLACE SIGNATURE ON CLICK ========================= */
  const handlePdfCanvasClick = (e) => {
    if (!isDesktop || !pendingSignature || !pdfRef.current) return;

    const pages = Array.from(pdfRef.current.children);
    for (const pageEl of pages) {
      const rect = pageEl.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        const aspect = pendingSignature.aspectRatio || 2.6;
        const defaultW = Math.min(180, rect.width * 0.35);
        const defaultH = Math.max(36, Math.min(100, defaultW / aspect));

        // Center signature exactly where the user clicked
        const rawX = e.clientX - rect.left - defaultW / 2;
        const rawY = e.clientY - rect.top - defaultH / 2;

        const clampedX = Math.max(0, Math.min(rawX, rect.width - defaultW));
        const clampedY = Math.max(0, Math.min(rawY, rect.height - defaultH));

        const pageNumber = Number(pageEl.dataset.pageNumber) || 1;
        const id = Date.now() + Math.random();

        setSignatures((prev) => [
          ...prev,
          {
            id,
            page: pageNumber,
            x: clampedX,
            y: clampedY,
            width: defaultW,
            height: defaultH,
            aspectRatio: aspect,
            pdfRenderWidth: rect.width,
            pdfRenderHeight: rect.height,
            signatureData: pendingSignature.dataUrl,
          },
        ]);
        setSelectedSigId(id);
        setPendingSignature(null);
        setGhostPos(null);
        return;
      }
    }
  };

  /* ========================= DRAG & RESIZE HANDLERS ========================= */
  const startDrag = (e, sig) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedSigId(sig.id);
    interactionRef.current = {
      type: "drag",
      id: sig.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: sig.x,
      origY: sig.y,
    };
  };

  const startResize = (e, sig) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedSigId(sig.id);
    interactionRef.current = {
      type: "resize",
      id: sig.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origW: sig.width,
      origH: sig.height,
      aspectRatio: sig.aspectRatio || sig.width / Math.max(1, sig.height),
    };
  };

  useEffect(() => {
    const onPointerMove = (e) => {
      const action = interactionRef.current;
      if (!action || !pdfRef.current) return;

      setSignatures((prev) =>
        prev.map((s) => {
          if (s.id !== action.id) return s;

          const pageEl = pdfRef.current.querySelector(
            `[data-page-number="${s.page}"]`,
          );
          const pageW = pageEl?.clientWidth || s.pdfRenderWidth || 600;
          const pageH = pageEl?.clientHeight || s.pdfRenderHeight || 800;

          if (action.type === "drag") {
            const dx = e.clientX - action.startClientX;
            const dy = e.clientY - action.startClientY;
            const nextX = Math.max(0, Math.min(action.origX + dx, pageW - s.width));
            const nextY = Math.max(0, Math.min(action.origY + dy, pageH - s.height));
            return {
              ...s,
              x: nextX,
              y: nextY,
              pdfRenderWidth: pageW,
              pdfRenderHeight: pageH,
            };
          }

          if (action.type === "resize") {
            const dx = e.clientX - action.startClientX;
            const minW = 60;
            const maxW = pageW - s.x;
            const nextW = Math.max(minW, Math.min(action.origW + dx, maxW));
            const nextH = Math.max(24, nextW / action.aspectRatio);
            const clampedH = Math.min(nextH, pageH - s.y);
            const finalW = clampedH * action.aspectRatio;
            return {
              ...s,
              width: finalW,
              height: clampedH,
              pdfRenderWidth: pageW,
              pdfRenderHeight: pageH,
            };
          }

          return s;
        }),
      );
    };

    const onPointerUp = () => {
      interactionRef.current = null;
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  /* ========================= SAVE ALL SIGNATURES ========================= */
  const handleConfirmSignatures = useCallback(async () => {
    if (!signatures.length || !pdfRef.current) return;

    const payload = signatures.map((s) => {
      const pageEl = pdfRef.current.querySelector(
        `[data-page-number="${s.page}"]`,
      );
      const pageW = pageEl?.clientWidth || s.pdfRenderWidth || 1;
      const pageH = pageEl?.clientHeight || s.pdfRenderHeight || 1;

      return {
        id: s.id,
        page: s.page,
        x: s.x,
        y: s.y,
        width: s.width,
        height: s.height,
        xPercent: s.x / pageW,
        yPercent: s.y / pageH,
        widthPercent: s.width / pageW,
        heightPercent: s.height / pageH,
        pdfRenderWidth: pageW,
        pdfRenderHeight: pageH,
        signatureData: s.signatureData,
      };
    });

    const success = await onSignInsidePdf({ signatures: payload });
    if (success !== false) {
      setSignatures([]);
      setSelectedSigId(null);
      setPendingSignature(null);
      setGhostPos(null);
    }
  }, [signatures, onSignInsidePdf]);

  /* ========================= RENDER ========================= */
  return (
    <div className="relative flex flex-col flex-1 min-w-0 min-h-0 h-full bg-slate-50">
      {/* ===== TOP TOOLBAR ===== */}
      <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-slate-900 truncate">
              {filename}
            </h2>
            <p className="text-[12px] text-slate-500 uppercase tracking-wide font-medium">
              {ext} File
            </p>
          </div>
        </div>

        {/* Desktop PDF Signature Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {isPdf && canSign && (
            <button
              type="button"
              onClick={() => setShowDrawModal(true)}
              className="btn-secondary inline-flex items-center gap-2 text-[13px] py-2 px-3.5"
            >
              <PenTool className="w-4 h-4 text-indigo-600" />
              Add Signature
            </button>
          )}

          {isPdf && signatures.length > 0 && (
            <button
              type="button"
              disabled={signing}
              onClick={handleConfirmSignatures}
              className="btn-primary inline-flex items-center gap-2 text-[13px] py-2 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
            >
              {signing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Applying...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Apply Signature{signatures.length > 1 ? `s (${signatures.length})` : ""}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* ===== PLACEMENT MODE BANNER ===== */}
      {isPdf && pendingSignature && (
        <div className="px-5 py-2.5 bg-indigo-50 border-b border-indigo-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 text-[13px] font-medium text-indigo-900">
            <Move className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              Click anywhere on the document to place your signature. You can scroll to any page, then drag or resize it.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setPendingSignature(null);
              setGhostPos(null);
            }}
            className="text-[12px] font-semibold text-indigo-700 hover:text-indigo-900 px-2.5 py-1 rounded-md hover:bg-indigo-100 transition-colors shrink-0"
          >
            Cancel
          </button>
        </div>
      )}

      {/* ===== GLOBAL LOADER ===== */}
      {loading && (
        <div className="absolute inset-0 top-[64px] z-40 flex items-center justify-center bg-white/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 px-6 py-5 rounded-2xl bg-white shadow-lg border border-slate-200">
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
            <div className="text-[14px] font-semibold text-slate-800">
              Loading Preview...
            </div>
          </div>
        </div>
      )}

      {/* ===== MAIN PREVIEW AREA ===== */}
      <div className="relative flex-1 min-h-0 overflow-hidden">
        {/* ===== PDF VIEWER ===== */}
        {isPdf && (
          <div
            ref={scrollContainerRef}
            className={`relative w-full h-full overflow-auto overscroll-contain p-6 ${
              pendingSignature ? "cursor-crosshair" : ""
            }`}
            onClick={(e) => {
              if (pendingSignature) {
                handlePdfCanvasClick(e);
              } else {
                setSelectedSigId(null);
              }
            }}
            onMouseMove={(e) => {
              if (!pendingSignature || !scrollContainerRef.current) return;
              const rect = scrollContainerRef.current.getBoundingClientRect();
              setGhostPos({
                x: e.clientX - rect.left + scrollContainerRef.current.scrollLeft,
                y: e.clientY - rect.top + scrollContainerRef.current.scrollTop,
              });
            }}
            onMouseLeave={() => setGhostPos(null)}
          >
            <div
              ref={pdfRef}
              className="relative flex flex-col items-center min-h-full"
            />

            {/* PLACED SIGNATURES */}
            {signatures.map((s) => {
              const pageEl = pdfRef.current?.querySelector(
                `[data-page-number="${s.page}"]`,
              );
              if (!pageEl) return null;

              const left = pageEl.offsetLeft + s.x;
              const top = pageEl.offsetTop + s.y;
              const isSelected = selectedSigId === s.id;

              return (
                <div
                  key={s.id}
                  onPointerDown={(e) => startDrag(e, s)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSigId(s.id);
                  }}
                  style={{
                    position: "absolute",
                    left,
                    top,
                    width: s.width,
                    height: s.height,
                    zIndex: isSelected ? 60 : 50,
                    touchAction: "none",
                  }}
                  className={`group select-none cursor-move rounded-md transition-shadow ${
                    isSelected
                      ? "ring-2 ring-indigo-600 bg-indigo-50/15 shadow-md"
                      : "ring-1 ring-indigo-400/70 hover:ring-indigo-600 bg-transparent"
                  }`}
                >
                  <img
                    src={s.signatureData}
                    alt="Signature"
                    draggable={false}
                    className="w-full h-full object-contain pointer-events-none"
                  />

                  {/* Remove button */}
                  <button
                    type="button"
                    title="Remove signature"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSignatures((prev) => prev.filter((item) => item.id !== s.id));
                      if (selectedSigId === s.id) setSelectedSigId(null);
                    }}
                    className="absolute -top-2.5 -right-2.5 w-6 h-6 rounded-full bg-rose-600 text-white shadow-sm flex items-center justify-center hover:bg-rose-700 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  {/* Resize handle */}
                  <div
                    title="Drag to resize"
                    onPointerDown={(e) => startResize(e, s)}
                    className="absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-sm bg-white border-2 border-indigo-600 cursor-nwse-resize shadow-sm"
                  />
                </div>
              );
            })}

            {/* LIVE GHOST PREVIEW UNDER CURSOR */}
            {pendingSignature && ghostPos && (
              <div
                className="pointer-events-none absolute z-[70] ring-2 ring-indigo-500 ring-dashed rounded-md bg-indigo-50/20"
                style={{
                  width: 180,
                  height: Math.max(
                    36,
                    Math.min(100, 180 / (pendingSignature.aspectRatio || 2.6)),
                  ),
                  left: ghostPos.x - 90,
                  top:
                    ghostPos.y -
                    Math.max(
                      36,
                      Math.min(100, 180 / (pendingSignature.aspectRatio || 2.6)),
                    ) /
                      2,
                }}
              >
                <img
                  src={pendingSignature.dataUrl}
                  alt="Signature preview"
                  className="w-full h-full object-contain opacity-85"
                />
              </div>
            )}
          </div>
        )}

        {/* ===== IMAGE PREVIEW ===== */}
        {isImage && (
          <div className="w-full h-full flex items-center justify-center p-6 overflow-auto">
            <img
              src={fileUrl}
              onLoad={() => setLoading(false)}
              alt={filename}
              className="max-h-full max-w-full rounded-xl shadow-sm border border-slate-200 object-contain bg-white"
            />
          </div>
        )}

        {/* ===== VIDEO PREVIEW ===== */}
        {isVideo && (
          <div className="w-full h-full flex items-center justify-center p-6 bg-slate-900/5">
            <video
              ref={videoRef}
              key={fileUrl}
              preload="auto"
              playsInline
              controls
              muted={isMobile}
              className="max-w-full max-h-full rounded-xl shadow-md bg-black"
            >
              <source src={fileUrl} type="video/mp4" />
            </video>
          </div>
        )}

        {/* ===== CSV PREVIEW ===== */}
        {isCsv && (
          <div className="w-full h-full p-4">
            <div className="w-full h-full rounded-xl overflow-hidden bg-white border border-slate-200 shadow-sm">
              <CsvPreview fileUrl={fileUrl} />
            </div>
          </div>
        )}

        {/* ===== EXCEL PREVIEW ===== */}
        {isExcel && (
          <div className="w-full h-full p-4">
            <div className="w-full h-full rounded-xl overflow-hidden bg-white border border-slate-200 shadow-sm">
              <ExcelPreview fileUrl={fileUrl} />
            </div>
          </div>
        )}

        {/* ===== POWERPOINT NOT SUPPORTED ===== */}
        {isPpt && (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-amber-600" />
            </div>
            <h3 className="text-[18px] font-semibold text-slate-900 mb-2">
              PowerPoint Preview Not Available
            </h3>
            <p className="text-[14px] text-slate-500 mb-6 max-w-md">
              PPT/PPTX files cannot be previewed directly in the browser. Download the file to view it in Microsoft PowerPoint.
            </p>
            <a href={fileUrl} download className="btn-primary inline-flex items-center gap-2">
              <Download className="w-4 h-4" />
              Download File
            </a>
          </div>
        )}

        {/* ===== TEXT EDITOR ===== */}
        {isText && (
          <div className="w-full h-full flex flex-col gap-3 p-5">
            <div className="flex-1 rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
              <textarea
                className="w-full h-full p-5 text-[14px] font-mono text-slate-800 bg-transparent resize-none focus:outline-none"
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Start typing..."
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveTxt}
                disabled={savingTxt}
                className="btn-primary inline-flex items-center gap-2"
              >
                {savingTxt ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save New Version
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ===== UNKNOWN FILE TYPE ===== */}
        {!isPdf &&
          !isImage &&
          !isText &&
          !isCsv &&
          !isExcel &&
          !isPpt &&
          !isVideo && (
            <div className="w-full h-full flex flex-col justify-center items-center p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-[16px] font-semibold text-slate-900">
                Preview not supported for this file type
              </p>
              <p className="text-[14px] text-slate-500 mt-1 mb-5">
                Please download the file to view its contents.
              </p>
              <a href={fileUrl} download className="btn-secondary inline-flex items-center gap-2">
                <Download className="w-4 h-4" />
                Download File
              </a>
            </div>
          )}

        {/* ===== MOBILE NOTICE ===== */}
        {isPdf && !isDesktop && (
          <div className="md:hidden absolute bottom-0 left-0 right-0 z-30 bg-amber-50 border-t border-amber-200 px-4 py-2.5 text-center text-[12px] font-medium text-amber-800 flex items-center justify-center gap-1.5">
            <Info className="w-4 h-4" />
            Signing is available on desktop only
          </div>
        )}
      </div>

      {/* ===== CENTERED SIGNATURE STUDIO MODAL ===== */}
      {isPdf && showDrawModal && isDesktop && (
        <div
          className="fixed inset-0 z-[10050] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowDrawModal(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xl">
            <DrawSignatureCanvas
              onSave={(dataUrl, aspectRatio) => {
                setShowDrawModal(false);
                setPendingSignature({ dataUrl, aspectRatio });
                pushToast(
                  "Click anywhere on the PDF to place your signature",
                  "info",
                );
              }}
              onCancel={() => setShowDrawModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewFilePreview;
