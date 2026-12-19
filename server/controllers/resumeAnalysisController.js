
import { createRequire } from "module";
import { GoogleGenAI } from "@google/genai";
import ResumeAnalysis from "../models/ResumeAnalysis.js";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

// STEP 1: Extract text from PDF
export const extractResumeText = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: "Please upload a resume PDF.",
            });
        }

        const pdfData = await pdf(req.file.buffer);

        const extractedText = (pdfData.text || "")
            .replace(/\s+/g, " ")
            .trim();

        if (!extractedText) {
            return res.status(400).json({
                success: false,
                error: "No readable text found. Please upload a text-based PDF.",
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

// STEP 2: Analyze resume using Gemini AI
export const analyzeResume = async (req, res) => {
    try {
        const { resumeText, resumeFileName, jobDescription } = req.body;

        if (!resumeText || !resumeText.trim()) {
            return res.status(400).json({
                success: false,
                error: "Resume text is required.",
            });
        }

        if (!jobDescription || !jobDescription.trim()) {
            return res.status(400).json({
                success: false,
                error: "Please provide a Job Description.",
            });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({
                success: false,
                error: "Gemini API key is not configured on the server.",
            });
        }

        const ai = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY,
        });

        const prompt = `
You are an experienced HR recruitment and resume evaluation assistant.

Analyze the following resume against the supplied Job Description.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Return a valid JSON object with exactly these fields:

{
  "candidateName": "Candidate name or Unknown Candidate",
  "resumeScore": 0,
  "skills": ["skill 1", "skill 2"],
  "matchingSkills": ["matching skill 1"],
  "missingSkills": ["missing skill 1"],
  "experience": "Brief experience summary",
  "education": ["education details"],
  "strengths": ["strength 1"],
  "weaknesses": ["weakness 1"],
  "suggestions": ["suggestion 1"]
}

RULES:
- resumeScore must be an integer from 0 to 100.
- Evaluate relevance, skills, experience, education and resume quality.
- Identify only skills actually supported by the resume.
- Compare skills against the Job Description.
- Do not invent qualifications or work experience.
- Keep feedback professional, fair and constructive.
- If information is missing, mention that it is not provided.
- Return JSON only, without Markdown or code fences.
`;

        const response = await ai.models.generateContent({
            model: "gemini-3.8-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
            },
        });

        const result = JSON.parse(response.text);

        // Validate score
        const score = Number(result.resumeScore);

        if (!Number.isFinite(score) || score < 0 || score > 100) {
            throw new Error("Gemini returned an invalid resume score.");
        }

        const analysis = await ResumeAnalysis.create({
            candidateName: result.candidateName || "Unknown Candidate",
            resumeFileName: resumeFileName || "Uploaded Resume.pdf",
            jobDescription,
            resumeScore: Math.round(score),
            skills: Array.isArray(result.skills) ? result.skills : [],
            matchingSkills: Array.isArray(result.matchingSkills)
                ? result.matchingSkills
                : [],
            missingSkills: Array.isArray(result.missingSkills)
                ? result.missingSkills
                : [],
            experience: result.experience || "",
            education: Array.isArray(result.education) ? result.education : [],
            strengths: Array.isArray(result.strengths) ? result.strengths : [],
            weaknesses: Array.isArray(result.weaknesses) ? result.weaknesses : [],
            suggestions: Array.isArray(result.suggestions)
                ? result.suggestions
                : [],
            analyzedBy: req.user._id,
        });

        return res.status(200).json({
            success: true,
            message: "Resume analyzed successfully.",
            analysis,
        });
    } catch (error) {
        console.error("Gemini Resume Analysis Error:", error);

        return res.status(500).json({
            success: false,
            error: "Resume analysis failed. Please try again.",
        });
    }
};


 // STEP 3: Get Resume Analysis History
export const getResumeAnalysisHistory = async (req, res) => {
    try {
        const history = await ResumeAnalysis.find({
            analyzedBy: req.user._id,
        })
            .select("-__v")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: history.length,
            history,
        });
    } catch (error) {
        console.error("Resume Analysis History Error:", error);

        return res.status(500).json({
            success: false,
            error: "Unable to fetch resume analysis history.",
        });
    }
};

