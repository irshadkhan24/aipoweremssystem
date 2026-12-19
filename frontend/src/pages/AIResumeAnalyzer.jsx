
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

import {
  FileText,
  UploadCloud,
  Sparkles,
  Target,
  Award,
  BriefcaseBusiness,
  X,
  FileCheck2,
  BrainCircuit,
  ChartNoAxesCombined,
  ShieldCheck,
  History,
  RefreshCw,
  Eye,
} from "lucide-react";

import { API } from "../utils/api";

const AIResumeAnalyzer = () => {
  const fileInputRef = useRef(null);

  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState("");

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  // Fetch Resume Analysis History
  const fetchHistory = async () => {
    try {
      setHistoryLoading(true);
      setHistoryError("");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again.");
      }

      const response = await axios.get(
        `${API}/resume-analysis/history`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setHistory(response.data.history || []);
      }
    } catch (err) {
      console.error("Resume History Error:", err);

      setHistoryError(
        err.response?.data?.error ||
        err.message ||
        "Unable to load resume history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  // Load history when page opens
  useEffect(() => {
    fetchHistory();
  }, []);

  // PDF File Validation
  const handleFileChange = (file) => {
    if (!file) return;

    setError("");
    setExtractedText("");

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please upload a PDF file only.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      return;
    }

    setResume(file);
  };

  // Format File Size
  const formatFileSize = (bytes) => {
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  // Remove Resume
  const removeResume = () => {
    setResume(null);
    setExtractedText("");
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Extract Resume Text

  const handleAnalyze = async () => {
    if (!resume) {
      setError("Please upload a resume PDF.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter a Job Description.");
      return;
    }

    setIsAnalyzing(true);
    setError("");
    setExtractedText("");
    setAnalysisResult(null);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please login again. Authentication token not found.");
      }

      // STEP 1: Extract PDF text
      const formData = new FormData();
      formData.append("resume", resume);

      const extractResponse = await axios.post(
        `${API}/resume-analysis/extract`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!extractResponse.data.success) {
        throw new Error(
          extractResponse.data.error || "Resume extraction failed."
        );
      }

      const resumeText = extractResponse.data.extractedText;

      setExtractedText(resumeText);

      // STEP 2: Send extracted text to Gemini
      const analysisResponse = await axios.post(
        `${API}/resume-analysis/analyze`,
        {
          resumeText,
          resumeFileName: resume.name,
          jobDescription,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!analysisResponse.data.success) {
        throw new Error(
          analysisResponse.data.error || "AI analysis failed."
        );
      }

      setAnalysisResult(analysisResponse.data.analysis);

      // Refresh history after successful AI analysis
      await fetchHistory();

    } catch (err) {
      console.error("AI Resume Analysis Error:", err);

      setError(
        err.response?.data?.error ||
        err.message ||
        "Resume analysis failed. Please try again."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Analysis Overview Cards
  const analysisCards = [
    {
      title: "Resume Score",
      value: analysisResult
        ? `${analysisResult.resumeScore}/100`
        : "--",
      description: "Overall resume quality",
      icon: Award,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Skills Match",
      value: analysisResult
        ? `${analysisResult.matchingSkills.length +
          analysisResult.missingSkills.length > 0
          ? Math.round(
            (analysisResult.matchingSkills.length /
              (analysisResult.matchingSkills.length +
                analysisResult.missingSkills.length)) *
            100
          )
          : 0
        }%`
        : "--",
      description: "Matching skills percentage",
      icon: Target,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Experience",
      value: analysisResult ? "Evaluated" : "--",
      description: "Relevant experience",
      icon: BriefcaseBusiness,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
  ];
  return (
    <div className="space-y-7 pb-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="rounded-lg bg-blue-100 p-2 text-blue-700">
              <BrainCircuit size={21} />
            </div>

            <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
              AI Powered HR Tools
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
            AI Resume Analyzer
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Analyze candidate resumes, evaluate professional skills and
            identify the best candidates using AI-powered insights.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
          <ShieldCheck size={15} />
          HR Workspace
        </div>
      </div>

      {/* Information Banner */}
      <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#173B72] to-[#2563A6] p-6 text-white shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-3 flex items-center gap-2 text-blue-100">
              <Sparkles size={18} />

              <span className="text-xs font-semibold uppercase tracking-widest">
                Smart Recruitment Assistant
              </span>
            </div>

            <h2 className="text-xl font-bold sm:text-2xl">
              Find the right candidate, faster.
            </h2>

            <p className="mt-2 text-sm leading-6 text-blue-100">
              Upload a resume and provide a job description to evaluate
              candidate qualifications, experience and skill compatibility.
            </p>
          </div>

          <div className="hidden rounded-2xl border border-white/20 bg-white/10 p-5 md:block">
            <BrainCircuit size={55} strokeWidth={1.3} />
          </div>
        </div>
      </div>

      {/* Analysis Overview */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-800">
            Analysis Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Candidate analysis results will appear here.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {analysisCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>

                    <h3 className="mt-2 text-3xl font-bold text-slate-800">
                      {card.value}
                    </h3>
                  </div>

                  <div className={`rounded-xl p-3 ${card.bg} ${card.color}`}>
                    <Icon size={23} />
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Resume Upload */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <FileText size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Upload Candidate Resume
              </h2>

              <p className="text-xs text-slate-500">
                Upload the candidate&apos;s PDF document
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />

          {!resume ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-64 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 px-5 text-center transition hover:border-blue-400 hover:bg-blue-50"
            >
              <div className="mb-4 rounded-2xl bg-white p-4 text-blue-600 shadow-sm">
                <UploadCloud size={34} />
              </div>

              <p className="font-semibold text-slate-700">
                Click to upload resume
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Select a PDF file from your computer
              </p>

              <span className="mt-4 rounded-lg bg-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-700">
                Browse Files
              </span>

              <p className="mt-4 text-xs text-slate-400">
                PDF format · Maximum file size 5 MB
              </p>
            </button>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 text-center">
              <div className="mb-4 rounded-2xl bg-white p-4 text-emerald-600 shadow-sm">
                <FileCheck2 size={34} />
              </div>

              <p className="max-w-full break-all font-semibold text-slate-800">
                {resume.name}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {formatFileSize(resume.size)}
              </p>

              <span className="mt-3 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                PDF Selected
              </span>

              <button
                type="button"
                onClick={removeResume}
                className="mt-5 flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
              >
                <X size={14} />
                Remove Resume
              </button>
            </div>
          )}

          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-emerald-600"
              />

              <p className="text-xs leading-5 text-slate-500">
                Candidate documents are processed through the secured
                admin-only backend endpoint.
              </p>
            </div>
          </div>
        </div>

        {/* Job Description */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-3">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
              <BriefcaseBusiness size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Job Description
              </h2>

              <p className="text-xs text-slate-500">
                Add the job requirements for candidate matching
              </p>
            </div>
          </div>

          <label
            htmlFor="jobDescription"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Enter Job Description
          </label>

          <textarea
            id="jobDescription"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder={`Example:

Job Title: Full Stack Developer

Required Skills:
• React.js
• Node.js
• Express.js
• MongoDB
• JavaScript

Experience: 1-3 years

Responsibilities:
• Develop and maintain web applications.
• Build REST APIs.
• Work with databases and frontend technologies.`}
            className="min-h-64 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
          />

          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-slate-400">
              Include skills, qualifications and experience.
            </p>

            <span className="text-xs font-medium text-slate-500">
              {jobDescription.length} characters
            </span>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={!resume || isAnalyzing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto sm:min-w-56"
            >
              <Sparkles size={18} />

              {isAnalyzing
                ? "Analyzing Resume..."
                : "Analyze Resume with AI"}
            </button>

            <p className="mt-2 text-xs text-slate-400">
              Extract resume content and generate an AI-powered candidate evaluation.
            </p>

            {error && (
              <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Extracted Resume Text */}
      {extractedText && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <FileCheck2 size={22} />
            </div>

            <div>
              <h2 className="font-bold text-emerald-800">
                Resume Text Extracted Successfully
              </h2>

              <p className="text-xs text-slate-500">
                Extracted content from {resume?.name}
              </p>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700">
            {extractedText}
          </div>
        </div>
      )}


      {/* Gemini AI Analysis Results */}
      {analysisResult && (
        <div className="space-y-6">

          {/* Candidate Score */}
          <div className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  {analysisResult.candidateName}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  AI Resume Evaluation Completed
                </p>
              </div>

              <div className="rounded-2xl bg-blue-50 px-6 py-4 text-center">
                <p className="text-xs font-semibold text-blue-600">
                  RESUME SCORE
                </p>
                <p className="mt-1 text-4xl font-bold text-blue-700">
                  {analysisResult.resumeScore}
                  <span className="text-lg">/100</span>
                </p>
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="mb-4 font-bold text-slate-800">
                Matching Skills
              </h3>

              <div className="flex flex-wrap gap-2">
                {analysisResult.matchingSkills.map((skill, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"
                  >
                    {skill}
                  </span>
                ))}
                {analysisResult.matchingSkills.length === 0 && (
                  <p className="text-sm text-slate-400">No matching skills found.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="mb-4 font-bold text-slate-800">
                Missing Skills
              </h3>

              <div className="flex flex-wrap gap-2">
                {analysisResult.missingSkills.map((skill, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700"
                  >
                    {skill}
                  </span>
                ))}
                {analysisResult.missingSkills.length === 0 && (
                  <p className="text-sm text-slate-400">No missing skills identified.</p>
                )}
              </div>
            </div>
          </div>

          {/* Experience and Education */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="mb-3 font-bold text-slate-800">
                Experience Evaluation
              </h3>
              <p className="text-sm leading-7 text-slate-600">
                {analysisResult.experience}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="mb-3 font-bold text-slate-800">
                Education
              </h3>
              <ul className="list-inside list-disc space-y-2 text-sm text-slate-600">
                {analysisResult.education.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Strengths, Weaknesses and Suggestions */}
          {[
            {
              title: "Strengths",
              items: analysisResult.strengths,
              color: "text-emerald-700",
              bg: "bg-emerald-50",
            },
            {
              title: "Weaknesses",
              items: analysisResult.weaknesses,
              color: "text-red-700",
              bg: "bg-red-50",
            },
            {
              title: "Improvement Suggestions",
              items: analysisResult.suggestions,
              color: "text-blue-700",
              bg: "bg-blue-50",
            },
          ].map((section) => (
            <div
              key={section.title}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <h3 className={`mb-4 font-bold ${section.color}`}>
                {section.title}
              </h3>

              <ul className="space-y-3">
                {section.items.map((item, index) => (
                  <li
                    key={index}
                    className={`rounded-lg p-3 text-sm leading-6 text-slate-700 ${section.bg}`}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}



      {/* AI Analysis Report */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
            <ChartNoAxesCombined size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              AI Analysis Report
            </h2>
            <p className="text-xs text-slate-500">
              Detailed candidate evaluation and AI recommendations.
            </p>
          </div>
        </div>

        {!analysisResult ? (
          <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
            Upload a resume and run AI analysis to view the report.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

            {/* Skills Assessment */}
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
              <h3 className="text-sm font-bold text-slate-700">
                Skills Assessment
              </h3>
              <p className="mt-2 text-xs text-slate-500">
                {analysisResult.matchingSkills?.length || 0} matching skills and{" "}
                {analysisResult.missingSkills?.length || 0} missing skills identified.
              </p>
              <p className="mt-4 text-2xl font-bold text-emerald-700">
                {analysisResult.matchingSkills?.length +
                  analysisResult.missingSkills?.length > 0
                  ? Math.round(
                    (analysisResult.matchingSkills.length /
                      (analysisResult.matchingSkills.length +
                        analysisResult.missingSkills.length)) * 100
                  )
                  : 0}%
              </p>
              <p className="text-xs text-slate-400">Skills Match</p>
            </div>

            {/* Experience Evaluation */}
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
              <h3 className="text-sm font-bold text-slate-700">
                Experience Evaluation
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {analysisResult.experience || "No experience evaluation available."}
              </p>
            </div>

            {/* AI Recommendations */}
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-5">
              <h3 className="text-sm font-bold text-slate-700">
                AI Recommendations
              </h3>
              <ul className="mt-3 space-y-2">
                {(analysisResult.suggestions || []).length > 0 ? (
                  analysisResult.suggestions.slice(0, 4).map((item, index) => (
                    <li key={index} className="text-xs leading-5 text-slate-600">
                      • {item}
                    </li>
                  ))
                ) : (
                  <li className="text-xs text-slate-400">
                    No recommendations available.
                  </li>
                )}
              </ul>
            </div>

          </div>

        )}

      </div>

      {/* Resume Analysis History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        {/* History Header */}
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <History size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Resume Analysis History
              </h2>
              <p className="text-xs text-slate-500">
                Previously analyzed candidate resumes.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchHistory}
            disabled={historyLoading}
            className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={historyLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Loading */}
        {historyLoading && (
          <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
            Loading resume history...
          </p>
        )}

        {/* Error */}
        {!historyLoading && historyError && (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {historyError}
          </p>
        )}

        {/* Empty History */}
        {!historyLoading && !historyError && history.length === 0 && (
          <div className="rounded-xl bg-slate-50 p-8 text-center">
            <FileText
              size={30}
              className="mx-auto mb-3 text-slate-400"
            />
            <p className="font-semibold text-slate-600">
              No Resume Analysis History
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Analyzed resumes will appear here.
            </p>
          </div>
        )}

        {/* History List */}
        {!historyLoading && !historyError && history.length > 0 && (
          <div className="space-y-3">
            {history.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-blue-50/30 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-800">
                    {item.candidateName || "Unknown Candidate"}
                  </h3>

                  <p className="mt-1 break-all text-xs text-slate-500">
                    {item.resumeFileName || "Resume PDF"}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    Analyzed on:{" "}
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString("en-IN")
                      : "Date unavailable"}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <p className="text-xs text-slate-400">
                      Resume Score
                    </p>
                    <p className="text-xl font-bold text-blue-700">
                      {item.resumeScore ?? "--"}
                      <span className="text-xs text-slate-400">/100</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setAnalysisResult(item);
                      setJobDescription(item.jobDescription || "");
                      setError("");
                    }}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    <Eye size={15} />
                    View Analysis
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default AIResumeAnalyzer;
