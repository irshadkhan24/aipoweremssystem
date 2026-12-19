
import express from "express";
import multer from "multer";

import authMiddleware from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

import {
  extractResumeText,
  analyzeResume,
  getResumeAnalysisHistory,
} from "../controllers/resumeAnalysisController.js";

const router = express.Router();

// Store uploaded PDF in memory
const storage = multer.memoryStorage();

// Validate PDF file and size
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (req, file, callback) => {
    const isPDF =
      file.mimetype === "application/pdf" &&
      file.originalname.toLowerCase().endsWith(".pdf");

    if (!isPDF) {
      return callback(
        new Error("Only PDF files are allowed.")
      );
    }

    callback(null, true);
  },
});

// Admin-only resume PDF extraction
router.post(
  "/extract",
  authMiddleware,
  adminOnly,
  upload.single("resume"),
  extractResumeText
);

// Admin-only Gemini AI resume analysis
router.post(
  "/analyze",
  authMiddleware,
  adminOnly,
  analyzeResume
);

// Admin-only resume analysis history
router.get(
  "/history",
  authMiddleware,
  adminOnly,
  getResumeAnalysisHistory
);

export default router;
