// backend/routes/admin.js
import express from "express";

import {
  // ---------------- Companies / Projects ----------------
  createCustomer,
  createProject,
  getCustomers,
  getCompanyProfile,
  updateCustomerProfile,
  deleteCompany,
  deleteProject,
  getProjects,
  validateDuplicate,

  // ---------------- Departments ----------------
  createDepartment,
  getDeletedDepartments,
  restoreDepartment,
  updateDepartment,
  addDepartmentMember,
  getDepartmentMembers,
  deleteDepartmentMember,
  createAdminAccessUser,
  getAdminAccessUsers,
  toggleAdminAccessUser,
  updateAdminAccessUser,
} from "../controllers/adminController.js";

import { assignProjectToDepartment } from "../controllers/projectController.js";

import {
  authMiddleware,
  requireAdminOrTechSales,
} from "../middleware/authMiddleware.js";

const router = express.Router();

/* ===================================================
   CUSTOMERS
=================================================== */

/* 1️⃣ Create Customer */
router.post(
  "/create-customer",
  authMiddleware,
  requireAdminOrTechSales,
  createCustomer,
);

/* 2️⃣ Get All Customers */
router.get("/customers", authMiddleware, requireAdminOrTechSales, getCustomers);

/* 3️⃣ Get Customer + Company + Projects */

/* 4️⃣ Get Company Profile */
router.get(
  "/company/:companyId",
  authMiddleware,
  requireAdminOrTechSales,
  getCompanyProfile,
);

/* 5️⃣ Update Company Profile */
router.put(
  "/company/:companyId",
  authMiddleware,
  requireAdminOrTechSales,
  updateCustomerProfile,
);

/* 6️⃣ Delete Entire Company */
router.delete(
  "/company/:companyId",
  authMiddleware,
  requireAdminOrTechSales,
  deleteCompany,
);

/* ===================================================
   PROJECTS
=================================================== */

/* 7️⃣ Create Project */
router.post(
  "/create-project",
  authMiddleware,
  requireAdminOrTechSales,
  createProject,
);

/* 8️⃣ Get All Projects */
router.get("/projects", authMiddleware, requireAdminOrTechSales, getProjects);

/* 9️⃣ Delete Single Project */
router.delete(
  "/project/:projectId",
  authMiddleware,
  requireAdminOrTechSales,
  deleteProject,
);

/* ===================================================
   DEPARTMENTS
=================================================== */

/* 🔹 Create Department */
router.post(
  "/departments",
  authMiddleware,
  requireAdminOrTechSales,
  createDepartment,
);

router.put(
  "/projects/:projectId/assign-department",
  authMiddleware,
  requireAdminOrTechSales,
  assignProjectToDepartment,
);

/* 🔹 Get Deleted Departments (Recycle Bin) */
router.get(
  "/departments-recycle-bin",
  authMiddleware,
  requireAdminOrTechSales,
  getDeletedDepartments,
);

/* 🔹 Restore Department */
router.put(
  "/departments/:departmentId/restore",
  authMiddleware,
  requireAdminOrTechSales,
  restoreDepartment,
);

/* 🔹 Add Member to Existing Department */
router.post(
  "/departments/members",
  authMiddleware,
  requireAdminOrTechSales,
  addDepartmentMember,
);

/* 🔹 Get Department Members */
router.get(
  "/departments/:departmentId/members",
  authMiddleware,
  requireAdminOrTechSales,
  getDepartmentMembers,
);

/* 🔹 Delete Department Member (Permanent) */
router.delete(
  "/departments/members/:memberId",
  authMiddleware,
  requireAdminOrTechSales,
  deleteDepartmentMember,
);

router.post(
  "/admin-access",
  authMiddleware,
  requireAdminOrTechSales,
  createAdminAccessUser,
);

router.get(
  "/admin-access",
  authMiddleware,
  requireAdminOrTechSales,
  getAdminAccessUsers,
);

router.patch(
  "/admin-access/:userId/toggle",
  authMiddleware,
  requireAdminOrTechSales,
  toggleAdminAccessUser,
);

router.put(
  "/admin-access/:userId",
  authMiddleware,
  requireAdminOrTechSales,
  updateAdminAccessUser,
);

/* 🔍 Validate Duplicate (LIVE CHECK) */
router.post(
  "/validate-duplicate",
  authMiddleware,
  requireAdminOrTechSales,
  validateDuplicate,
);

/* 🔹 Update Department (Name / Email) */
router.put(
  "/departments/:departmentId",
  authMiddleware,
  requireAdminOrTechSales,
  updateDepartment,
);

export default router;
