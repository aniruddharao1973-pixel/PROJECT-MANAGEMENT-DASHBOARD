/* 
   NOTE:
   - Role & signature access enforcement is handled inside signDocument controller
   - Admin / TechSales: unrestricted
   - Customer / Department: controlled via document flags
*/

// routes/documents.js
import express from "express";
import { upload } from "../middleware/uploadMiddleware.js";

import {
  uploadDocument,
  getDocumentsByFolder,
  getDocumentVersions,
  deleteDocument,
  toggleDownload,
  updateSignatureAccess,
  getRecycleBinDocuments,
  getCustomerRecycleBinDocuments,
  restoreDocument,
  requestRestoreItem,
  signDocument,
  approveDocument,
  rejectDocument,
  getSignatureAccess,
} from "../controllers/documentController.js";

import {
  authMiddleware,
  requireAdminOrTechSales,
  requireRole,
} from "../middleware/authMiddleware.js";

import * as commentsController from "../controllers/commentsController.js";
import authorizeResource from "../middleware/authorizeResource.js"; // ⭐ ADD THIS
import { pool } from "../db.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const router = express.Router();

/* ============================================================================
   COUNT DOCUMENTS
============================================================================ */
router.get("/count", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT COUNT(*) FROM documents WHERE deleted_at IS NULL",
    );

    res.json({ count: parseInt(result.rows[0].count) });
  } catch (err) {
    console.error("Document Count Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ============================================================================
   UPLOAD DOCUMENT (always creates new version)
============================================================================ */
router.post(
  "/upload",
  authMiddleware,
  upload.array("files", 20),
  uploadDocument,
);

/* =====================================================================
   UPDATE SIGNATURE ACCESS (ADMIN / TECHSALES)
===================================================================== */
router.patch(
  "/:documentId/signature-access",
  authMiddleware,
  authorizeResource,
  requireAdminOrTechSales,
  (req, res) => {
    req.params.documentId = req.params.documentId.trim();
    updateSignatureAccess(req, res);
  },
);

/* ============================================================================
   TOGGLE DOWNLOAD (ADMIN)
============================================================================ */
router.patch(
  "/:documentId/toggle-download",
  authMiddleware,
  authorizeResource, // ⭐ ADD THIS
  requireRole("admin"),
  (req, res) => {
    req.params.documentId = req.params.documentId.trim();
    toggleDownload(req, res);
  },
);

/* ============================================================================
   GET DOCUMENTS BY FOLDER
============================================================================ */
router.get(
  "/folder/:folderId",
  authMiddleware,
  authorizeResource, // ⭐ ADD THIS
  (req, res) => {
    req.params.folderId = req.params.folderId.trim();
    getDocumentsByFolder(req, res);
  },
);

/* ============================================================================
   VERSION HISTORY
============================================================================ */
router.get(
  "/:documentId/versions",
  authMiddleware,
  authorizeResource, // ⭐ ADD THIS
  (req, res) => {
    req.params.documentId = req.params.documentId.trim();
    getDocumentVersions(req, res);
  },
);

/* ============================================================================
   DELETE DOCUMENT
============================================================================ */
router.delete(
  "/:documentId",
  authMiddleware,
  authorizeResource, // ⭐ ADD THIS
  (req, res) => {
    req.params.documentId = req.params.documentId.trim();
    deleteDocument(req, res);
  },
);

/* ============================================================================
   COMMENTS (DISCUSSION)
============================================================================ */
router.post(
  "/:documentId/comments",
  authMiddleware,
  authorizeResource, // ⭐ ADD THIS
  (req, res) => {
    req.params.documentId = req.params.documentId.trim();
    commentsController.addComment(req, res);
  },
);

router.get(
  "/:documentId/comments",
  authMiddleware,
  authorizeResource, // ⭐ ADD THIS
  (req, res) => {
    req.params.documentId = req.params.documentId.trim();
    commentsController.getComments(req, res);
  },
);

/* ============================================================================
   DOWNLOAD FILE (RESPECT can_download FLAG)
============================================================================ */
// router.get(
//   "/download/:versionId",
//   authMiddleware,
//   authorizeResource,
//   async (req, res) => {
//     const versionId = req.params.versionId.trim();
//     console.log("⬇️ Download request:", {
//       versionId,
//       user: req.user.id,
//       role: req.user.role,
//     });
//     const userRole = req.user.role;

//     try {
//       const q = await pool.query(
//         `
//         SELECT
//           d.can_download,
//           dv.file_path
//         FROM document_versions dv
//         JOIN documents d
//           ON d.id = dv.document_id
//         WHERE dv.id = $1
//           AND d.deleted_at IS NULL
//         `,
//         [versionId],
//       );

//       if (q.rowCount === 0) {
//         return res.status(404).json({ message: "File not found" });
//       }

//       const { can_download, file_path } = q.rows[0];

//       // 🚫 Restrict customer download
//       if (!can_download && userRole === "customer") {
//         return res.status(403).json({ message: "Download disabled by admin" });
//       }

//       const __filename = fileURLToPath(import.meta.url);
//       const __dirname = path.dirname(__filename);

//       const absolutePath = path.join(__dirname, "..", file_path);

//       const originalRes = await pool.query(
//         `SELECT original_filename FROM document_versions WHERE id=$1`,
//         [versionId],
//       );

//       const originalName = originalRes.rows[0]?.original_filename || "file.pdf";

//       res.setHeader(
//         "Content-Disposition",
//         `attachment; filename="${originalName}"`,
//       );

//       return res.download(absolutePath);
//     } catch (err) {
//       console.error("Download Error:", err);
//       res.status(500).json({ message: "Server error" });
//     }
//   },
// );

router.get(
  "/download/:versionId",
  // ============================================
  // SUPPORT HEADER TOKEN + QUERY TOKEN
  // ============================================
  async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;

      // ✅ NORMAL AUTH HEADER
      if (authHeader && authHeader.startsWith("Bearer ")) {
        return authMiddleware(req, res, next);
      }

      // ✅ QUERY TOKEN SUPPORT
      const token = req.query.token;

      if (!token) {
        return res.status(401).json({
          message: "Invalid token",
        });
      }

      const jwt = (await import("jsonwebtoken")).default;

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = decoded;

      next();
    } catch (err) {
      console.error("Download Auth Error:", err);

      return res.status(401).json({
        message: "Invalid token",
      });
    }
  },

  // trim versionId only
  (req, _res, next) => {
    if (req.params.versionId) {
      req.params.versionId = req.params.versionId.trim();
    }
    next();
  },

  async (req, res) => {
    const versionId = req.params.versionId;
    const userRole = req.user.role;

    console.log("⬇️ Download request:", {
      versionId,
      user: req.user.id,
      role: req.user.role,
    });

    try {
      const q = await pool.query(
        `
        SELECT 
          d.can_download,
          dv.file_path,
          f.id AS folder_id,
          f.department_can_download,
          f.department_download_count,
          f.department_max_downloads
        FROM document_versions dv
        JOIN documents d 
          ON d.id = dv.document_id
         AND d.deleted_at IS NULL
        JOIN folders f
          ON f.id = d.folder_id
        WHERE dv.id = $1
          AND f.deleted_at IS NULL
        `,
        [versionId],
      );

      if (q.rowCount === 0) {
        return res.status(404).json({ message: "File not found" });
      }

      const { can_download, file_path, folder_id, department_can_download } =
        q.rows[0];

      const department_download_count =
        q.rows[0].department_download_count ?? 0;

      const department_max_downloads = q.rows[0].department_max_downloads ?? 1;

      console.log("📥 Department Download Debug", {
        department_can_download,
        department_download_count,
        department_max_downloads,
        types: {
          count: typeof department_download_count,
          max: typeof department_max_downloads,
        },
      });

      if (userRole === "department") {
        if (!department_can_download) {
          return res.status(403).json({
            message: "Download disabled by admin",
          });
        }

        if (
          Number(department_download_count) >= Number(department_max_downloads)
        ) {
          return res.status(403).json({
            message: "Download limit reached",
          });
        }
      }

      if (userRole === "customer" && !can_download) {
        return res.status(403).json({
          message: "Download disabled by admin",
        });
      }

      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const absolutePath = path.join(__dirname, "..", file_path);

      const originalRes = await pool.query(
        `SELECT original_filename FROM document_versions WHERE id = $1`,
        [versionId],
      );

      const originalName = originalRes.rows[0]?.original_filename || "file.pdf";

      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${originalName}"`,
      );

      // =====================================================
      // FILE EXISTS CHECK
      // =====================================================
      if (!fs.existsSync(absolutePath)) {
        return res.status(404).json({
          message: "Physical file missing",
        });
      }

      // =====================================================
      // FILE STATS
      // =====================================================
      const stat = fs.statSync(absolutePath);

      // =====================================================
      // RESPONSE HEADERS
      // =====================================================
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${encodeURIComponent(originalName)}"`,
      );

      res.setHeader("Content-Type", "application/octet-stream");

      res.setHeader("Content-Length", stat.size);

      res.setHeader("Accept-Ranges", "bytes");

      // =====================================================
      // TRUE STREAMING (INSTANT DOWNLOAD START)
      // =====================================================
      const stream = fs.createReadStream(absolutePath);

      stream.pipe(res);

      // =====================================================
      // AFTER SUCCESSFUL DOWNLOAD
      // =====================================================
      stream.on("end", async () => {
        try {
          if (userRole === "department") {
            // ============================================
            // INCREMENT DOWNLOAD COUNT
            // ============================================
            await pool.query(
              `
        UPDATE folders
        SET department_download_count =
            department_download_count + 1
        WHERE id = $1
        `,
              [folder_id],
            );

            console.log("📥 Department download count updated", {
              folder_id,
              downloadedBy: req.user.id,
            });

            // ============================================
            // AUTO DISABLE AFTER LIMIT REACHED
            // ============================================
            const latestFolder = await pool.query(
              `
        SELECT
          department_download_count,
          department_max_downloads
        FROM folders
        WHERE id = $1
        `,
              [folder_id],
            );

            const currentCount =
              latestFolder.rows[0]?.department_download_count ?? 0;

            const maxDownloads =
              latestFolder.rows[0]?.department_max_downloads ?? 1;

            if (Number(currentCount) >= Number(maxDownloads)) {
              await pool.query(
                `
          UPDATE folders
          SET department_can_download = false
          WHERE id = $1
          `,
                [folder_id],
              );

              console.log("🔒 Department download auto-disabled", {
                folder_id,
                currentCount,
                maxDownloads,
              });
            }
          }
        } catch (e) {
          console.error("Post-download update failed:", e);
        }
      });

      // =====================================================
      // STREAM ERROR
      // =====================================================
      stream.on("error", (err) => {
        console.error("Download stream error:", err);

        if (!res.headersSent) {
          return res.status(500).json({
            message: "Download failed",
          });
        }

        res.end();
      });
    } catch (err) {
      console.error("Download Error:", err);
      res.status(500).json({ message: "Server error" });
    }
  },
);

/* ============================================================================
   RECYCLE BIN — ADMIN / TECHSALES
============================================================================ */
router.get(
  "/recycle-bin",
  authMiddleware,
  requireAdminOrTechSales,
  getRecycleBinDocuments,
);

/* =====================================================================
   RECYCLE BIN — CUSTOMER (own company only)
===================================================================== */
router.get(
  "/recycle-bin/customer",
  authMiddleware,
  getCustomerRecycleBinDocuments,
);

/* ============================================================================
   CUSTOMER — REQUEST RESTORE (EMAIL ONLY)
============================================================================ */
router.post("/request-restore", authMiddleware, requestRestoreItem);

/* ============================================================================
   ADMIN / TECHSALES — RESTORE DOCUMENT
============================================================================ */
router.post(
  "/:documentId/restore",
  authMiddleware,
  requireAdminOrTechSales,
  (req, res) => {
    req.params.documentId = req.params.documentId.trim();
    restoreDocument(req, res);
  },
);

/* ============================================================================
   SIGN DOCUMENT (Drawn Signature → New Version)
============================================================================ */
router.post(
  "/:documentId/sign",
  authMiddleware,
  authorizeResource,
  (req, res) => {
    req.params.documentId = req.params.documentId.trim();
    signDocument(req, res);
  },
);

/* ============================================================================ 
   REVIEW ACTIONS (Admin / TechSales)
============================================================================ */
router.post(
  "/:documentId/approve",
  authMiddleware,
  authorizeResource,
  requireAdminOrTechSales,
  (req, res) => {
    req.params.documentId = req.params.documentId.trim();
    approveDocument(req, res);
  },
);

router.post(
  "/:documentId/reject",
  authMiddleware,
  authorizeResource,
  requireAdminOrTechSales,
  (req, res) => {
    req.params.documentId = req.params.documentId.trim();
    rejectDocument(req, res);
  },
);

/* =====================================================================
   GET SIGNATURE ACCESS (Polling)
===================================================================== */
router.get(
  "/:documentId/signature-access",
  authMiddleware,
  authorizeResource,
  (req, res) => {
    req.params.documentId = req.params.documentId.trim();
    getSignatureAccess(req, res);
  },
);

export default router;
