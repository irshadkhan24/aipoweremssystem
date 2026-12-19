import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

export const extractResumeText = async (req, res) => {
  try {
    // Check uploaded file
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "Please upload a resume PDF.",
      });
    }

    // Extract text from PDF buffer
    const pdfData = await pdf(req.file.buffer);

    const extractedText = (pdfData.text || "")
      .replace(/\s+/g, " ")
      .trim();

    // Check whether PDF contains readable text
    if (!extractedText) {
      return res.status(400).json({
        success: false,
        error:
          "No readable text found. Please upload a text-based PDF.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Resume text extracted successfully.",
      resumeFileName: req.file.originalname,
      totalPages: pdfData.numpages,
      extractedText,
    });
  } catch (error) {
    console.error("Resume PDF Extraction Error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to read this PDF. Please upload a valid PDF.",
    });
  }
};
