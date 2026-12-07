
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  upload,
  uploadEmployeeDocument,
  getEmployeeDocuments,
  downloadEmployeeDocument,
  deleteEmployeeDocument,
} from "../controllers/employeeDocumentController.js";

const router = express.Router();

// Admin access middleware
const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      error: "Admin access required",
    });
  }

  next();
};

// Upload Employee Document
router.post(
  "/upload",
  authMiddleware,
  adminOnly,
  upload.single("document"),
  uploadEmployeeDocument
);

// Get All Documents of an Employee
router.get(
  "/employee/:employeeId",
  authMiddleware,
  adminOnly,
  getEmployeeDocuments
);

// Download Employee Document
router.get(
  "/download/:id",
  authMiddleware,
  adminOnly,
  downloadEmployeeDocument
);

// Delete Employee Document
router.delete(
  "/:id",
  authMiddleware,
  adminOnly,
  deleteEmployeeDocument
);

export default router;
