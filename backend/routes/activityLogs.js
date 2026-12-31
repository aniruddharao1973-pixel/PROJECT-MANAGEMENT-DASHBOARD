// backend/routes/activityLogs.js
import express from "express";
import { pool } from "../db.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * GET /api/activity-logs
 * Admin / Techsales: all activity logs (filterable by action, role, search)
 * Other roles: their own activity logs
 */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const { action, role, search, limit = 150 } = req.query;
    const isAdminLike = ["admin", "techsales"].includes(req.user.role);

    const conditions = [];
    const params = [];

    if (!isAdminLike) {
      params.push(req.user.id);
      conditions.push(`user_id = $${params.length}`);
    }

    if (action && action !== "all") {
      params.push(action);
      conditions.push(`entity_type = $${params.length}`);
    }

    if (role && role !== "all") {
      params.push(role);
      conditions.push(`user_role = $${params.length}`);
    }

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(
        `(user_name ILIKE $${params.length} OR action ILIKE $${params.length} OR entity_name ILIKE $${params.length})`,
      );
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 150, 1), 500);
    params.push(safeLimit);

    const result = await pool.query(
      `
      SELECT id, user_id, user_name, user_role, action, entity_type, entity_name, details, ip_address, method, path, created_at
      FROM activity_logs
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${params.length}
      `,
      params,
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Get Activity Logs Error:", err);
    res.status(500).json({ message: "Failed to load activity logs" });
  }
});

export default router;
