// C:\Users\hp\Desktop\project_management\backend\server.js

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import http from "http";
import { Server } from "socket.io";
import { pool } from "./db.js";
import cookieParser from "cookie-parser";
import { registerSocketHandlers } from "./socketHandlers.js";
import "./jobs/recycleCleanup.js";
import fs from "fs";

dotenv.config();

/* ============================================================
   DATABASE CONNECTION LOG
============================================================ */
pool.query("SELECT current_database()", (err, result) => {
  if (err) {
    console.error("❌ DB connection error:", err);
  } else {
    console.log("✅ Connected to DB:", result?.rows[0]?.current_database);
  }
});

/* ============================================================
   EXPRESS APP
============================================================ */
const app = express();

/* ============================================================
   COOKIE PARSER (REQUIRED FOR AUTH)
============================================================ */
app.use(cookieParser());

/* ============================================================
   HTTP SERVER (IIS / AZURE SAFE)
============================================================ */
const server = http.createServer(app);

// 🔒 Prevent Azure / IIS idle disconnects
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;
server.maxConnections = 1000;

// 🔥 Azure IIS upload safe timeouts
server.requestTimeout = 10 * 60 * 1000; // 10 minutes
server.timeout = 10 * 60 * 1000;

/* ============================================================
   CORS (MUST COME BEFORE SOCKET + ROUTES)
============================================================ */
app.use(
  cors({
    origin: true, // IIS / Azure reverse proxy safe
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);

// /* ============================================================
//    BODY PARSER
// ============================================================ */
// app.use(express.json({ limit: "30mb" }));
// app.use(express.urlencoded({ extended: true }));

/* ============================================================
   BODY PARSER (UPLOAD-SAFE)
============================================================ */
app.use(express.json({ limit: "30mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

/* ============================================================
   SOCKET.IO (WEB SOCKET ONLY — IIS SAFE)
============================================================ */
export const io = new Server(server, {
  cors: {
    origin: true,
    credentials: true,
  },
  transports: ["websocket"], // 🚨 Disable polling (IIS breaks it)
  allowEIO3: true,
});

// Register all socket listeners
registerSocketHandlers(io);

/* ============================================================
   STATIC FILES (UPLOADS)
============================================================ */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsPath = path.join(__dirname, "uploads");

// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---------- Add after uploadsPath declaration ----------
// HEAD (content-length) and tail endpoints to help client-side buffering
app.head("/uploads/:dateFolder/:filename", (req, res) => {
  const { dateFolder, filename } = req.params;
  const filePath = path.join(uploadsPath, dateFolder, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).end();
  }

  try {
    const stat = fs.statSync(filePath);
    res.setHeader("Content-Length", stat.size);
    // tell clients we support ranges
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Cache-Control", "public, max-age=3600");
    return res.status(200).end();
  } catch (err) {
    console.error("HEAD error:", err);
    return res.status(500).end();
  }
});

/**
 * Return the last `len` bytes of the file.
 * Useful for the client to probe for 'moov' placement or to
 * warm caches quickly.
 * Query param: ?len=2000000 (2MB default)
 */
app.get("/uploads/:dateFolder/:filename/tail", (req, res) => {
  const { dateFolder, filename } = req.params;
  const len = parseInt(req.query.len || "2000000", 10); // default 2MB
  const filePath = path.join(uploadsPath, dateFolder, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).send("File not found");
  }

  try {
    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const start = Math.max(0, fileSize - len);
    const end = fileSize - 1;

    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${fileSize}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
    });

    const stream = fs.createReadStream(filePath, { start, end });
    stream.pipe(res);
  } catch (err) {
    console.error("tail endpoint error:", err);
    res.status(500).send("Server error");
  }
});

// ================= MAIN VIDEO STREAM ROUTE =================
// app.get("/uploads/:dateFolder/:filename", (req, res) => {
//   const { dateFolder, filename } = req.params;
//   const filePath = path.join(uploadsPath, dateFolder, filename);

//   if (!fs.existsSync(filePath)) {
//     return res.status(404).send("File not found");
//   }

//   const stat = fs.statSync(filePath);
//   const fileSize = stat.size;
//   const range = req.headers.range;

//   const ext = path.extname(filename).toLowerCase();
//   const mimeTypes = {
//     ".mp4": "video/mp4",
//     ".webm": "video/webm",
//     ".ogg": "video/ogg",
//     ".mov": "video/mp4",
//   };

//   const contentType = mimeTypes[ext] || "application/octet-stream";

//   // 🔥 IMPORTANT HEADERS FOR SMOOTH STREAMING
//   res.setHeader("Accept-Ranges", "bytes");
//   res.setHeader("Cache-Control", "public, max-age=86400");
//   res.setHeader("Connection", "keep-alive");

//   if (!range) {
//     res.writeHead(200, {
//       "Content-Length": fileSize,
//       "Content-Type": contentType,
//     });

//     return fs
//       .createReadStream(filePath, {
//         // highWaterMark: 1024 * 1024 * 8, // 8MB buffer
//         highWaterMark: 1024 * 256, // 256KB safer for Azure VM
//       })
//       .pipe(res);
//   }

//   const parts = range.replace(/bytes=/, "").split("-");
//   const start = parseInt(parts[0], 10);
//   const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

//   const chunkSize = end - start + 1;

//   res.writeHead(206, {
//     "Content-Range": `bytes ${start}-${end}/${fileSize}`,
//     "Content-Length": chunkSize,
//     "Content-Type": contentType,
//   });

//   fs.createReadStream(filePath, {
//     start,
//     end,
//     // highWaterMark: 1024 * 1024 * 8, // 8MB streaming chunk
//     highWaterMark: 1024 * 256, // 256KB safer for Azure VM
//   }).pipe(res);
// });

app.get("/uploads/:dateFolder/:filename", (req, res) => {
  const { dateFolder, filename } = req.params;
  const filePath = path.join(uploadsPath, dateFolder, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).send("File not found");
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  const ext = path.extname(filename).toLowerCase();

  const videoTypes = [".mp4", ".webm", ".ogg", ".mov"];

  // --------------------------------------------------
  // NON-VIDEO FILE → NORMAL DOWNLOAD (CSV / PDF / XLSX)
  // --------------------------------------------------
  if (!videoTypes.includes(ext)) {
    res.writeHead(200, {
      "Content-Length": fileSize,
      "Content-Type": "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
    });

    return fs.createReadStream(filePath).pipe(res);
  }

  // --------------------------------------------------
  // VIDEO FILE → STREAMING MODE
  // --------------------------------------------------

  const mimeTypes = {
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".ogg": "video/ogg",
    ".mov": "video/mp4",
  };

  const contentType = mimeTypes[ext] || "video/mp4";

  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Cache-Control", "public, max-age=86400");

  if (!range) {
    res.writeHead(200, {
      "Content-Length": fileSize,
      "Content-Type": contentType,
    });

    return fs.createReadStream(filePath).pipe(res);
  }

  const parts = range.replace(/bytes=/, "").split("-");
  const start = parseInt(parts[0], 10);
  const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
  const chunkSize = end - start + 1;

  res.writeHead(206, {
    "Content-Range": `bytes ${start}-${end}/${fileSize}`,
    "Content-Length": chunkSize,
    "Content-Type": contentType,
  });

  fs.createReadStream(filePath, { start, end }).pipe(res);
});

/* ============================================================
   ROUTES
============================================================ */
import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import documentRoutes from "./routes/documents.js";
import projectRoutes from "./routes/projects.js";
import folderRoutes from "./routes/folders.js";
import dashboardRoutes from "./routes/dashboard.js";
import departmentRoutes from "./routes/departments.js";
import notificationRoutes from "./routes/notifications.js";
import aiChatRoutes from "./routes/aiChat.js";
import aiMetaRoutes from "./routes/aiMetaRoutes.js";
import activityLogRoutes from "./routes/activityLogs.js";
import jwt from "jsonwebtoken";

/* ============================================================
   REAL-TIME AUTO-SYNC BROADCAST (ON ALL MUTATIONS)
============================================================ */
app.use("/api", (req, res, next) => {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    return next();
  }

  res.on("finish", () => {
    if (res.statusCode < 200 || res.statusCode >= 400) return;

    const url = req.originalUrl || "";
    const scopes = new Set();

    if (url.includes("/documents")) {
      scopes.add("documents");
      scopes.add("folders");
      scopes.add("recycle-bin");
    }
    if (url.includes("/folders")) {
      scopes.add("folders");
      scopes.add("documents");
      scopes.add("recycle-bin");
    }
    if (url.includes("/projects")) {
      scopes.add("projects");
      scopes.add("customers");
      scopes.add("departments");
    }
    if (
      url.includes("/admin/create-customer") ||
      url.includes("/admin/company") ||
      url.includes("/admin/customer") ||
      url.includes("/customers")
    ) {
      scopes.add("customers");
      scopes.add("projects");
    }
    if (url.includes("/departments") || url.includes("/admin/create-department")) {
      scopes.add("departments");
      scopes.add("projects");
    }
    if (url.includes("recycle") || url.includes("restore")) {
      scopes.add("recycle-bin");
      scopes.add("documents");
      scopes.add("folders");
    }

    if (scopes.size > 0) {
      scopes.add("activity-logs");
      io.emit("data-sync", {
        scopes: Array.from(scopes),
        method: req.method,
        path: url,
        timestamp: Date.now(),
      });
    }

    // Record business-friendly user activity log with accurate IP (non-blocking)
    (async () => {
      try {
        const cleanPath = url.split("?")[0];

        // Skip background/technical endpoints that are not business events
        if (
          cleanPath.includes("/auth/refresh") ||
          cleanPath.includes("/auth/check-email") ||
          cleanPath.includes("/notifications") ||
          cleanPath.includes("/ai")
        ) {
          return;
        }

        // Extract accurate client IP
        const forwarded = req.headers["x-forwarded-for"];
        let clientIp =
          (typeof forwarded === "string" ? forwarded.split(",")[0].trim() : null) ||
          req.headers["x-real-ip"] ||
          req.socket?.remoteAddress ||
          req.ip ||
          "Unknown";
        if (clientIp === "::1") clientIp = "127.0.0.1";
        if (clientIp.startsWith("::ffff:")) clientIp = clientIp.slice(7);

        // Short browser/OS summary
        const ua = req.headers["user-agent"] || "";
        const browser = ua.includes("Edg")
          ? "Edge"
          : ua.includes("Chrome")
            ? "Chrome"
            : ua.includes("Firefox")
              ? "Firefox"
              : ua.includes("Safari")
                ? "Safari"
                : "Browser";
        const os = ua.includes("Windows")
          ? "Windows"
          : ua.includes("Mac")
            ? "macOS"
            : ua.includes("Linux")
              ? "Linux"
              : ua.includes("Android")
                ? "Android"
                : ua.includes("iPhone") || ua.includes("iPad")
                  ? "iOS"
                  : "";
        const deviceInfo = os ? `${browser} on ${os}` : browser;

        let actor = req.user;
        if (!actor && req.headers.authorization?.startsWith("Bearer ")) {
          const token = req.headers.authorization.split(" ")[1];
          actor = jwt.decode(token);
        }

        // For login / setup-password, resolve actor by email from DB
        if (
          !actor?.id &&
          (cleanPath.includes("/auth/login") ||
            cleanPath.includes("/auth/setup-password")) &&
          req.body?.email
        ) {
          const uRes = await pool.query(
            "SELECT id, name, email, role FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1",
            [req.body.email.trim()],
          );
          if (uRes.rowCount > 0) actor = uRes.rows[0];
        }

        if (!actor?.id) return;

        let entityType = null;
        let actionLabel = null;
        let details = deviceInfo;
        let entityName =
          req.body?.title ||
          req.body?.name ||
          req.body?.companyName ||
          req.body?.email ||
          req.file?.originalname ||
          null;

        if (cleanPath.includes("/documents/upload")) {
          entityType = "document";
          actionLabel = "Uploaded a document";
          details = req.body?.comment || `Uploaded via ${deviceInfo}`;
        } else if (cleanPath.includes("/approve")) {
          entityType = "document";
          actionLabel = "Approved a document";
          details = req.body?.comment || "Published for customer visibility";
        } else if (cleanPath.includes("/reject")) {
          entityType = "document";
          actionLabel = "Rejected a document";
          details = req.body?.comment || "Returned to department";
        } else if (
          cleanPath.includes("/sign") &&
          !cleanPath.includes("signature-access")
        ) {
          entityType = "document";
          actionLabel = "Signed a document";
          const count = Array.isArray(req.body?.signatures)
            ? req.body.signatures.length
            : 1;
          details = `Applied ${count} digital signature(s)`;
        } else if (cleanPath.includes("/signature-access")) {
          entityType = "document";
          actionLabel = "Updated document signature permissions";
        } else if (
          cleanPath.includes("/documents") &&
          cleanPath.includes("/restore")
        ) {
          entityType = "document";
          actionLabel = "Restored a document from Recycle Bin";
        } else if (cleanPath.includes("/documents") && req.method === "DELETE") {
          entityType = "document";
          actionLabel = "Deleted a document";
        } else if (
          cleanPath.includes("/documents") &&
          cleanPath.includes("/comments")
        ) {
          entityType = "document";
          actionLabel = "Commented on a document";
          details = req.body?.message
            ? `"${String(req.body.message).slice(0, 80)}"`
            : deviceInfo;
        } else if (
          cleanPath.includes("/folders") &&
          cleanPath.includes("/permissions")
        ) {
          entityType = "folder";
          actionLabel = "Updated folder access permissions";
        } else if (
          cleanPath.includes("/folders") &&
          cleanPath.includes("/restore")
        ) {
          entityType = "folder";
          actionLabel = "Restored a folder from Recycle Bin";
        } else if (cleanPath.includes("/folders") && req.method === "POST") {
          entityType = "folder";
          actionLabel = "Created a new folder";
        } else if (cleanPath.includes("/folders") && req.method === "DELETE") {
          entityType = "folder";
          actionLabel = "Deleted a folder";
        } else if (
          cleanPath.includes("/projects") &&
          cleanPath.includes("/rename")
        ) {
          entityType = "project";
          actionLabel = "Renamed a project";
        } else if (
          cleanPath.includes("/projects") &&
          cleanPath.includes("/departments")
        ) {
          entityType = "project";
          actionLabel = "Updated project department assignments";
        } else if (cleanPath.includes("/projects") && req.method === "POST") {
          entityType = "project";
          actionLabel = "Created a new project";
        } else if (cleanPath.includes("/projects") && req.method === "DELETE") {
          entityType = "project";
          actionLabel = "Deleted a project";
        } else if (cleanPath.includes("/create-customer")) {
          entityType = "customer";
          actionLabel = "Created a new customer organization";
        } else if (cleanPath.includes("/admin/company") && req.method === "PUT") {
          entityType = "customer";
          actionLabel = "Updated customer organization";
        } else if (
          cleanPath.includes("/admin/company") &&
          req.method === "DELETE"
        ) {
          entityType = "customer";
          actionLabel = "Deleted customer organization";
        } else if (cleanPath.includes("/create-department")) {
          entityType = "department";
          actionLabel = "Created a new department";
        } else if (cleanPath.includes("/departments") && req.method === "PUT") {
          entityType = "department";
          actionLabel = "Updated department details";
        } else if (
          cleanPath.includes("/departments") &&
          req.method === "DELETE"
        ) {
          entityType = "department";
          actionLabel = "Deleted a department";
        } else if (cleanPath.includes("/auth/login")) {
          entityType = "auth";
          actionLabel = "Signed in to workspace";
          entityName = "KestrelHub Workspace";
          details = `Signed in via ${deviceInfo}`;
        } else if (cleanPath.includes("/auth/setup-password")) {
          entityType = "auth";
          actionLabel = "Activated account & set password";
          entityName = "KestrelHub Workspace";
          details = `Activated via ${deviceInfo}`;
        }

        if (entityType && actionLabel) {
          await pool.query(
            `INSERT INTO activity_logs (user_id, user_name, user_role, action, entity_type, entity_name, details, ip_address, method, path)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [
              actor.id,
              actor.name || actor.email || "User",
              actor.role || "user",
              actionLabel,
              entityType,
              entityName,
              details,
              clientIp,
              req.method,
              cleanPath,
            ],
          );
          io.emit("data-sync", {
            scopes: ["activity-logs"],
            timestamp: Date.now(),
          });
        }
      } catch {
        // never block response
      }
    })();
  });

  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/folders", folderRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/activity-logs", activityLogRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/ai", aiChatRoutes);
app.use("/api/ai/meta", aiMetaRoutes);

/* ============================================================
   HEALTH CHECK
============================================================ */
app.get("/", (req, res) => {
  res.send("Project Management Backend Running with Real-Time Features...");
});

/* ============================================================
   START SERVER
============================================================ */
const PORT = process.env.PORT || 5000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Backend running on port ${PORT} (Azure VM + IIS ready)`);
  // Keep terminal clean — show only errors after startup
  console.log = () => {};
  console.info = () => {};
  console.debug = () => {};
  console.warn = () => {};

  // Auto-delete activity logs older than 2 months (runs on startup + every 24 hours)
  const purgeOldActivityLogs = () => {
    pool
      .query(
        "DELETE FROM activity_logs WHERE created_at < NOW() - INTERVAL '2 months'",
      )
      .catch((err) => console.error("Activity log cleanup error:", err));
  };
  purgeOldActivityLogs();
  setInterval(purgeOldActivityLogs, 24 * 60 * 60 * 1000);
});
