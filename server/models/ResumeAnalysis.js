
import mongoose from "mongoose";

const resumeAnalysisSchema = new mongoose.Schema(
  {
    candidateName: {
      type: String,
      default: "Unknown Candidate",
    },

    resumeFileName: {
      type: String,
      required: true,
    },

    jobDescription: {
      type: String,
      required: true,
    },

    resumeScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    skills: {
      type: [String],
      default: [],
    },

    matchingSkills: {
      type: [String],
      default: [],
    },

    missingSkills: {
      type: [String],
      default: [],
    },

    experience: {
      type: String,
      default: "",
    },

    education: {
      type: [String],
      default: [],
    },

    strengths: {
      type: [String],
      default: [],
    },

    weaknesses: {
      type: [String],
      default: [],
    },

    suggestions: {
      type: [String],
      default: [],
    },

    analyzedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

const ResumeAnalysis = mongoose.model(
  "ResumeAnalysis",
  resumeAnalysisSchema
);

export default ResumeAnalysis;
