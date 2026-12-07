
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  getAttendance,
  markAttendance,
  updateAttendance,
  getMonthlyAttendanceReport,
} from "../controllers/attendanceController.js";

const router = express.Router();

// Only Admin can access attendance management
const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      error: "Access denied. Admin only.",
    });
  }

  next();
};

// Mark new attendance
router.post("/mark", authMiddleware, adminOnly, markAttendance);

// Get attendance records
router.get("/", authMiddleware, adminOnly, getAttendance);

// Update existing attendance
router.put("/:id", authMiddleware, adminOnly, updateAttendance);
// Get Monthly Attendance Report
router.get(
  "/monthly-report",
  authMiddleware,
  adminOnly,
  getMonthlyAttendanceReport
);

export default router;
