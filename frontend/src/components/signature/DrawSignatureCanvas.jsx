// src/components/signature/DrawSignatureCanvas.jsx
import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  PenTool,
  Type,
  Undo2,
  Trash2,
  Check,
  X,
} from "lucide-react";

const INK_COLORS = [
  { label: "Black", value: "#0F172A" },
  { label: "Blue", value: "#1D4ED8" },
  { label: "Green", value: "#15803D" },
  { label: "Red", value: "#B91C1C" },
];

const STROKE_WIDTHS = [
  { label: "Fine", value: 1.8 },
  { label: "Medium", value: 2.8 },
  { label: "Bold", value: 4.2 },
];

const TYPE_STYLES = [
  { label: "Classic", font: "italic 44px Georgia, serif" },
  { label: "Modern", font: "italic 42px 'Brush Script MT', cursive" },
  { label: "Formal", font: "600 38px 'Times New Roman', serif" },
];

/**
 * Crops transparent whitespace around a canvas so the exported signature PNG
 * has a tight bounding box (crucial for accurate PDF placement).
 */
function trimCanvas(sourceCanvas, padding = 12) {
  const ctx = sourceCanvas.getContext("2d");
  const { width, height } = sourceCanvas;
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let found = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 10) {
        found = true;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (!found) return null;

  const cropX = Math.max(0, minX - padding);
  const cropY = Math.max(0, minY - padding);
  const cropW = Math.min(width - cropX, maxX - minX + padding * 2);
  const cropH = Math.min(height - cropY, maxY - minY + padding * 2);

  const trimmed = document.createElement("canvas");
  trimmed.width = cropW;
  trimmed.height = cropH;
  const tCtx = trimmed.getContext("2d");
  tCtx.drawImage(sourceCanvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

  return {
    dataUrl: trimmed.toDataURL("image/png"),
    aspectRatio: cropW / Math.max(1, cropH),
  };
}

const DrawSignatureCanvas = ({ onSave, onCancel }) => {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const currentStrokeRef = useRef([]);

  const [mode, setMode] = useState("draw"); // "draw" | "type"
  const [penColor, setPenColor] = useState("#0F172A");
  const [penSize, setPenSize] = useState(2.8);
  const [strokes, setStrokes] = useState([]); // Array of { color, size, points: [{x, y}] }

  // Typed signature state
  const [typedText, setTypedText] = useState("");
  const [typeStyleIndex, setTypeStyleIndex] = useState(0);

  const redrawAll = useCallback((strokeList) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const ratio = window.devicePixelRatio || 1;
    const displayW = canvas.clientWidth;
    const displayH = canvas.clientHeight;

    if (
      canvas.width !== Math.floor(displayW * ratio) ||
      canvas.height !== Math.floor(displayH * ratio)
    ) {
      canvas.width = Math.floor(displayW * ratio);
      canvas.height = Math.floor(displayH * ratio);
    }

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, displayW, displayH);

    for (const stroke of strokeList) {
      if (!stroke.points.length) continue;
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (stroke.points.length === 1) {
        ctx.beginPath();
        ctx.arc(
          stroke.points[0].x,
          stroke.points[0].y,
          stroke.size / 2,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        continue;
      }

      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length - 1; i++) {
        const midX = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
        const midY = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
        ctx.quadraticCurveTo(
          stroke.points[i].x,
          stroke.points[i].y,
          midX,
          midY,
        );
      }
      const last = stroke.points[stroke.points.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
  }, []);

  useEffect(() => {
    if (mode === "draw") {
      redrawAll(strokes);
    }
  }, [mode, strokes, redrawAll]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    isDrawingRef.current = true;
    currentStrokeRef.current = [pt];

    const liveStrokes = [
      ...strokes,
      { color: penColor, size: penSize, points: [pt] },
    ];
    redrawAll(liveStrokes);
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current) return;
    const pt = getPoint(e);
    const pts = currentStrokeRef.current;
    const prev = pts[pts.length - 1];

    // Skip sub-pixel noise for smoother curves
    if (prev && Math.hypot(pt.x - prev.x, pt.y - prev.y) < 1.2) return;

    pts.push(pt);
    const liveStrokes = [
      ...strokes,
      { color: penColor, size: penSize, points: pts },
    ];
    redrawAll(liveStrokes);
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (currentStrokeRef.current.length > 0) {
      const finished = {
        color: penColor,
        size: penSize,
        points: [...currentStrokeRef.current],
      };
      setStrokes((prev) => [...prev, finished]);
    }
    currentStrokeRef.current = [];
  };

  const handleUndo = () => {
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setStrokes([]);
    setTypedText("");
  };

  const canSave =
    mode === "draw" ? strokes.length > 0 : typedText.trim().length > 0;

  const handleSave = () => {
    if (!canSave) return;

    if (mode === "draw") {
      const canvas = canvasRef.current;
      const result = trimCanvas(canvas, 12);
      if (!result) return;
      if (result.dataUrl.length > 2_000_000) {
        alert("Signature image is too large. Please clear and try again.");
        return;
      }
      onSave?.(result.dataUrl, result.aspectRatio);
      return;
    }

    // Type mode: render onto an offscreen transparent canvas and trim
    const offscreen = document.createElement("canvas");
    offscreen.width = 700;
    offscreen.height = 180;
    const ctx = offscreen.getContext("2d");
    ctx.clearRect(0, 0, offscreen.width, offscreen.height);
    ctx.font = TYPE_STYLES[typeStyleIndex].font;
    ctx.fillStyle = penColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(typedText.trim(), offscreen.width / 2, offscreen.height / 2);

    const result = trimCanvas(offscreen, 14);
    if (!result) return;
    onSave?.(result.dataUrl, result.aspectRatio);
  };

  return (
    <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center">
            <PenTool className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-slate-900">
              Create Signature
            </h3>
            <p className="text-[13px] text-slate-500">
              Draw with your mouse or type, then place it directly on the PDF
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Mode Tabs + Toolbar */}
      <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        {/* Draw / Type toggle */}
        <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5">
          <button
            type="button"
            onClick={() => setMode("draw")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium transition-all ${
              mode === "draw"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <PenTool className="w-3.5 h-3.5" />
            Draw
          </button>
          <button
            type="button"
            onClick={() => setMode("type")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-medium transition-all ${
              mode === "type"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            Type
          </button>
        </div>

        {/* Ink Colors & Stroke Width */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {INK_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                title={c.label}
                onClick={() => setPenColor(c.value)}
                className={`w-6 h-6 rounded-full border-2 transition-transform ${
                  penColor === c.value
                    ? "border-indigo-600 scale-110 ring-2 ring-indigo-200"
                    : "border-white shadow-sm hover:scale-105"
                }`}
                style={{ backgroundColor: c.value }}
              />
            ))}
          </div>

          {mode === "draw" && (
            <div className="flex items-center gap-1 border-l border-slate-200 pl-3">
              {STROKE_WIDTHS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setPenSize(s.value)}
                  className={`px-2 py-1 rounded-md text-[12px] font-medium transition-colors ${
                    penSize === s.value
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                      : "text-slate-600 hover:bg-slate-200/60"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Canvas / Type Area */}
      <div className="p-6 bg-white">
        {mode === "draw" ? (
          <div className="relative rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/40 overflow-hidden hover:border-indigo-300 transition-colors">
            {/* Baseline guide (not baked into canvas) */}
            <div className="pointer-events-none absolute left-8 right-8 bottom-10 border-b border-slate-300/80" />
            <span className="pointer-events-none absolute left-8 bottom-4 text-[11px] font-medium text-slate-400">
              Sign above this line
            </span>

            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-52 cursor-crosshair touch-none block relative z-10"
            />

            {strokes.length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="text-[14px] text-slate-400 font-medium">
                  Draw your signature here
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <input
              type="text"
              value={typedText}
              onChange={(e) => setTypedText(e.target.value)}
              placeholder="Type your full name..."
              className="enterprise-input"
              autoFocus
            />

            <div className="grid grid-cols-3 gap-2">
              {TYPE_STYLES.map((style, idx) => (
                <button
                  key={style.label}
                  type="button"
                  onClick={() => setTypeStyleIndex(idx)}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    typeStyleIndex === idx
                      ? "border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-100"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div
                    className="truncate text-[20px] leading-snug"
                    style={{
                      fontFamily:
                        idx === 0
                          ? "Georgia, serif"
                          : idx === 1
                            ? "'Brush Script MT', cursive"
                            : "'Times New Roman', serif",
                      fontStyle: idx < 2 ? "italic" : "normal",
                      fontWeight: idx === 2 ? 600 : 400,
                      color: penColor,
                    }}
                  >
                    {typedText.trim() || "Signature"}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {style.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {mode === "draw" && (
            <button
              type="button"
              onClick={handleUndo}
              disabled={strokes.length === 0}
              className="btn-secondary inline-flex items-center gap-1.5 text-[13px] py-2 px-3 disabled:opacity-40"
            >
              <Undo2 className="w-4 h-4" />
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={handleClear}
            disabled={!canSave}
            className="btn-secondary inline-flex items-center gap-1.5 text-[13px] py-2 px-3 disabled:opacity-40"
          >
            <Trash2 className="w-4 h-4" />
            Clear
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="btn-primary inline-flex items-center gap-1.5 disabled:opacity-40"
          >
            <Check className="w-4 h-4" />
            Use Signature
          </button>
        </div>
      </div>
    </div>
  );
};

export default DrawSignatureCanvas;
