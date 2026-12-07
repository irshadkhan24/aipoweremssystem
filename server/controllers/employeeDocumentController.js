
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import mongoose from "mongoose";

import EmployeeDocument from "../models/EmployeeDocument.js";
import Employee from "../models/Employee.js";

// Private document storage directory
const uploadDirectory = path.resolve(
  "private_uploads",
  "employee_documents"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

// Allowed file types
const allowedTypes = {
  "application/pdf": [".pdf"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
    ".docx",
  ],
};

// Allowed document categories
const allowedDocumentTypes = [
  "Resume",
  "Aadhaar",
  "PAN",
  "Education Certificate",
  "Experience Letter",
  "Other",
];

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    cb(null, `${crypto.randomUUID()}${extension}`);
  },
});

// Multer upload configuration
const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const extensions = allowedTypes[file.mimetype];

    if (!extensions || !extensions.includes(extension)) {
      return cb(new Error("Invalid file type or extension"));
    }

    cb(null, true);
  },
});

// Validate actual file signature
const validateFileContent = (filePath, mimeType) => {
  const buffer = Buffer.alloc(8);

  const fd = fs.openSync(filePath, "r");

  try {
    fs.readSync(fd, buffer, 0, 8, 0);
  } finally {
    fs.closeSync(fd);
  }

  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 5).toString() === "%PDF-";
  }

  if (mimeType === "image/jpeg") {
    return (
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    );
  }

  if (
    mimeType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    );
  }

  return false;
};

// Validate private file path
const getSafeFilePath = (filePath) => {
  const safePath = path.resolve(filePath);
  const relativePath = path.relative(uploadDirectory, safePath);

  if (
    !relativePath ||
    relativePath.startsWith("..") ||
    path.isAbsolute(relativePath)
  ) {
    return null;
  }

  return safePath;
};


// ==========================================
// 1. UPLOAD EMPLOYEE DOCUMENT
// ==========================================

const uploadEmployeeDocument = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "Only admin can upload employee documents",
      });
    }

    const { employeeId, documentName, documentType } = req.body;

    if (
      !employeeId ||
      !documentName?.trim() ||
      !documentType ||
      !req.file
    ) {
      return res.status(400).json({
        success: false,
        error: "All fields and document file are required",
      });
    }

    if (!mongoose.isValidObjectId(employeeId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid employee ID",
      });
    }

    if (!allowedDocumentTypes.includes(documentType)) {
      return res.status(400).json({
        success: false,
        error: "Invalid document type",
      });
    }

    if (!validateFileContent(req.file.path, req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        error: "File content does not match its file type",
      });
    }

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: "Employee not found",
      });
    }

    const document = new EmployeeDocument({
      employeeId,
      documentName: documentName.trim(),
      documentType,
      fileName: req.file.filename,
      filePath: req.file.path,
      uploadedBy: req.user._id,
    });

    await document.save();

    return res.status(201).json({
      success: true,
      message: "Employee document uploaded successfully",

      document: {
        _id: document._id,
        documentName: document.documentName,
        documentType: document.documentType,
        fileName: document.fileName,
        createdAt: document.createdAt,
      },
    });
  } catch (error) {
    console.error("Document upload error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Document upload failed",
    });
  } finally {
    // Delete file if database save failed
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        const saved = await EmployeeDocument.exists({
          fileName: req.file.filename,
        });

        if (!saved) {
          await fs.promises.unlink(req.file.path);
        }
      } catch (cleanupError) {
        console.error("File cleanup error:", cleanupError.message);
      }
    }
  }
};


// ==========================================
// 2. GET EMPLOYEE DOCUMENTS
// ==========================================

const getEmployeeDocuments = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "Admin access required",
      });
    }

    const { employeeId } = req.params;

    if (!mongoose.isValidObjectId(employeeId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid employee ID",
      });
    }

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: "Employee not found",
      });
    }

    const documents = await EmployeeDocument.find({ employeeId })
      .select("-filePath")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    console.error("Get documents error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Failed to fetch employee documents",
    });
  }
};


// ==========================================
// 3. DOWNLOAD EMPLOYEE DOCUMENT
// ==========================================

const downloadEmployeeDocument = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "Admin access required",
      });
    }

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid document ID",
      });
    }

    const document = await EmployeeDocument.findById(id).select(
      "+filePath"
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found",
      });
    }

    const safePath = getSafeFilePath(document.filePath);

    if (!safePath) {
      return res.status(403).json({
        success: false,
        error: "Invalid document path",
      });
    }

    if (!fs.existsSync(safePath)) {
      return res.status(404).json({
        success: false,
        error: "Document file not found",
      });
    }

    return res.download(
      safePath,
      path.basename(document.fileName),
      (error) => {
        if (error && !res.headersSent) {
          console.error("Download error:", error.message);

          res.status(500).json({
            success: false,
            error: "Document download failed",
          });
        }
      }
    );
  } catch (error) {
    console.error("Download document error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Failed to download document",
    });
  }
};


// ==========================================
// 4. DELETE EMPLOYEE DOCUMENT
// ==========================================

const deleteEmployeeDocument = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "Admin access required",
      });
    }

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid document ID",
      });
    }

    const document = await EmployeeDocument.findById(id).select(
      "+filePath"
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found",
      });
    }

    const safePath = getSafeFilePath(document.filePath);

    if (!safePath) {
      return res.status(403).json({
        success: false,
        error: "Invalid document path",
      });
    }

    // Delete physical file
    if (fs.existsSync(safePath)) {
      await fs.promises.unlink(safePath);
    }

    // Delete MongoDB record
    await document.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Employee document deleted successfully",
    });
  } catch (error) {
    console.error("Delete document error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Failed to delete employee document",
    });
  }
};


// ==========================================
// EXPORT CONTROLLERS
// ==========================================

export {
  upload,
  uploadEmployeeDocument,
  getEmployeeDocuments,
  downloadEmployeeDocument,
  deleteEmployeeDocument,
};
