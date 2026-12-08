
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  FaUser,
  FaIdCard,
  FaEnvelope,
  FaCalendarAlt,
  FaVenusMars,
  FaHeart,
  FaBuilding,
  FaBriefcase,
  FaMoneyBillWave,
  FaArrowLeft,
  FaUserCircle,
  FaUserTie,
  FaFileAlt,
  FaUpload,
  FaDownload,
  FaTrash,
  FaFilePdf,
  FaFileImage,
} from "react-icons/fa";

import { API, SERVER } from "../../utils/api";

const token = () => localStorage.getItem("token");

const View = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // EMPLOYEE DOCUMENTS
  const [documents, setDocuments] = useState([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [documentError, setDocumentError] = useState("");
  const [documentSuccess, setDocumentSuccess] = useState("");

  const [documentForm, setDocumentForm] = useState({
    documentName: "",
    documentType: "Other",
    document: null,
  });

  const headers = {
    Authorization: `Bearer ${token()}`,
  };

  // FETCH EMPLOYEE DETAILS
  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(`${API}/employee/${id}`, {
          headers,
        });

        if (response.data.success) {
          setEmployee(response.data.employee);
        } else {
          setError("Unable to load employee details.");
        }
      } catch (err) {
        console.error("Employee Details Error:", err);

        setError(
          err.response?.data?.error ||
            "Something went wrong while loading employee details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [id]);

  // FETCH EMPLOYEE DOCUMENTS
  const fetchDocuments = async () => {
    try {
      setDocumentsLoading(true);
      setDocumentError("");

      const response = await axios.get(
        `${API}/employee-documents/employee/${id}`,
        { headers }
      );

      if (response.data.success) {
        setDocuments(response.data.documents || []);
      }
    } catch (err) {
      console.error("Document Fetch Error:", err);

      setDocumentError(
        err.response?.data?.error ||
          "Unable to load employee documents."
      );
    } finally {
      setDocumentsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [id]);

  // DOCUMENT FORM CHANGE
  const handleDocumentChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "document") {
      setDocumentForm((prev) => ({
        ...prev,
        document: files?.[0] || null,
      }));
    } else {
      setDocumentForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  // UPLOAD DOCUMENT
  const handleUpload = async (e) => {
    e.preventDefault();

    setDocumentError("");
    setDocumentSuccess("");

    if (!documentForm.documentName.trim()) {
      setDocumentError("Please enter document name.");
      return;
    }

    if (!documentForm.document) {
      setDocumentError("Please select a document file.");
      return;
    }

    const formData = new FormData();

    formData.append("employeeId", id);
    formData.append(
      "documentName",
      documentForm.documentName.trim()
    );
    formData.append("documentType", documentForm.documentType);
    formData.append("document", documentForm.document);

    try {
      setUploading(true);

      const response = await axios.post(
        `${API}/employee-documents/upload`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token()}`,
          },
        }
      );

      if (response.data.success) {
        setDocumentSuccess("Document uploaded successfully!");

        setDocumentForm({
          documentName: "",
          documentType: "Other",
          document: null,
        });

        const fileInput = document.getElementById("employee-document");

        if (fileInput) {
          fileInput.value = "";
        }

        await fetchDocuments();
      }
    } catch (err) {
      console.error("Document Upload Error:", err);

      setDocumentError(
        err.response?.data?.error ||
          "Document upload failed. Please try again."
      );
    } finally {
      setUploading(false);
    }
  };

  // DOWNLOAD DOCUMENT
  const handleDownload = async (documentId, fileName) => {
    try {
      setDocumentError("");

      const response = await axios.get(
        `${API}/employee-documents/download/${documentId}`,
        {
          headers,
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download = fileName || "employee-document";

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Document Download Error:", err);

      setDocumentError(
        "Unable to download document. Please try again."
      );
    }
  };

  // DELETE DOCUMENT
  const handleDelete = async (documentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    try {
      setDocumentError("");
      setDocumentSuccess("");

      const response = await axios.delete(
        `${API}/employee-documents/${documentId}`,
        { headers }
      );

      if (response.data.success) {
        setDocumentSuccess("Document deleted successfully!");
        await fetchDocuments();
      }
    } catch (err) {
      console.error("Document Delete Error:", err);

      setDocumentError(
        err.response?.data?.error ||
          "Unable to delete document."
      );
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // FORMAT SALARY
  const formatSalary = (salary) => {
    if (salary === undefined || salary === null) {
      return "Not available";
    }

    return `₹${Number(salary).toLocaleString("en-IN")}`;
  };

  // DETAIL ITEM
  const DetailItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-blue-100 hover:bg-blue-50/30">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
        <Icon size={16} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold capitalize text-slate-800">
          {value || "Not available"}
        </p>
      </div>
    </div>
  );

  // LOADING
  if (loading) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse space-y-6">
        <div className="h-8 w-64 rounded-lg bg-slate-200" />
        <div className="h-64 rounded-2xl bg-white" />
        <div className="h-56 rounded-2xl bg-white" />
      </div>
    );
  }

  // ERROR
  if (error || !employee) {
    return (
      <div className="mx-auto max-w-4xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <FaUserCircle className="mx-auto text-5xl text-slate-300" />

        <h2 className="mt-4 text-xl font-bold text-slate-900">
          Employee Not Found
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error || "Employee details are not available."}
        </p>

        <button
          onClick={() => navigate("/admin-dashboard/employees")}
          className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Back to Employees
        </button>
      </div>
    );
  }

  const user = employee.userId || {};
  const department = employee.department || {};

  // PROFILE IMAGE URL
  const imageUrl = user.profileImage
    ? `${SERVER}/${user.profileImage}`
    : null;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <span>Employees</span>
            <span>/</span>

            <span className="font-medium text-blue-600">
              Employee Profile
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Employee Profile
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View complete employee information and details.
          </p>
        </div>

        <button
          onClick={() => navigate("/admin-dashboard/employees")}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
        >
          <FaArrowLeft size={12} />
          Back to Employees
        </button>
      </div>

      {/* EMPLOYEE PROFILE BANNER */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-32 bg-gradient-to-r from-[#0B1630] via-[#173B73] to-blue-600" />

        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-14 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end">

              {/* PROFILE IMAGE */}
              <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-slate-100 shadow-md">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={user.name || "Employee"}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <FaUser className="text-5xl text-slate-300" />
                )}
              </div>

              {/* EMPLOYEE BASIC DETAILS */}
              <div className="min-w-0 pb-1 text-center sm:text-left">
                <h2 className="break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {user.name || "Employee"}
                </h2>

                <p className="mt-1 text-sm font-medium text-slate-500">
                  {employee.designation || "Designation not available"}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    ID: {employee.employeeId || "N/A"}
                  </span>

                  <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {department.dep_name || "Department not available"}
                  </span>
                </div>
              </div>
            </div>

            {/* EDIT BUTTON */}
            <button
              onClick={() =>
                navigate(`/admin-dashboard/employees/edit/${id}`)
              }
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              <FaUserTie size={14} />
              Edit Employee
            </button>
          </div>
        </div>
      </section>

      {/* PERSONAL INFORMATION */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FaUser size={18} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Personal Information
            </h3>

            <p className="text-xs text-slate-500">
              Employee personal details
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-7">
          <DetailItem icon={FaUser} label="Full Name" value={user.name} />

          <DetailItem
            icon={FaIdCard}
            label="Employee ID"
            value={employee.employeeId}
          />

          <DetailItem
            icon={FaCalendarAlt}
            label="Date of Birth"
            value={formatDate(employee.dob)}
          />

          <DetailItem
            icon={FaVenusMars}
            label="Gender"
            value={employee.gender}
          />

          <DetailItem
            icon={FaHeart}
            label="Marital Status"
            value={employee.maritalStatus}
          />

          <DetailItem
            icon={FaEnvelope}
            label="Email Address"
            value={user.email}
          />
        </div>
      </section>

      {/* PROFESSIONAL INFORMATION */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <FaBriefcase size={18} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Professional Information
            </h3>

            <p className="text-xs text-slate-500">
              Employee job and salary details
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-7">
          <DetailItem
            icon={FaBriefcase}
            label="Designation"
            value={employee.designation}
          />

          <DetailItem
            icon={FaBuilding}
            label="Department"
            value={department.dep_name}
          />

          <DetailItem
            icon={FaMoneyBillWave}
            label="Monthly Salary"
            value={formatSalary(employee.salary)}
          />
        </div>
      </section>

      {/* EMPLOYEE DOCUMENTS */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FaFileAlt size={18} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Employee Documents
              </h3>

              <p className="text-xs text-slate-500">
                Upload and manage employee documents
              </p>
            </div>
          </div>

          <span className="w-fit rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            {documents.length} Documents
          </span>
        </div>

        <div className="space-y-6 p-5 sm:p-7">

          {/* UPLOAD FORM */}
          <form
            onSubmit={handleUpload}
            className="rounded-xl border border-dashed border-blue-200 bg-blue-50/40 p-4 sm:p-5"
          >
            <h4 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
              <FaUpload className="text-blue-600" />
              Upload New Document
            </h4>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Document Name *
                </label>

                <input
                  type="text"
                  name="documentName"
                  value={documentForm.documentName}
                  onChange={handleDocumentChange}
                  placeholder="e.g. Aadhaar Card"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Document Type *
                </label>

                <select
                  name="documentType"
                  value={documentForm.documentType}
                  onChange={handleDocumentChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="Resume">Resume</option>
                  <option value="Aadhaar">Aadhaar</option>
                  <option value="PAN">PAN</option>
                  <option value="Education Certificate">
                    Education Certificate
                  </option>
                  <option value="Experience Letter">
                    Experience Letter
                  </option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Select File * (PDF, JPG, PNG, DOCX - Max 5MB)
                </label>

                <input
                  id="employee-document"
                  type="file"
                  name="document"
                  accept=".pdf,.jpg,.jpeg,.png,.docx"
                  onChange={handleDocumentChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-blue-700"
                  required
                />
              </div>
            </div>

            {documentError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {documentError}
              </p>
            )}

            {documentSuccess && (
              <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {documentSuccess}
              </p>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={uploading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FaUpload size={13} />
                {uploading ? "Uploading..." : "Upload Document"}
              </button>
            </div>
          </form>

          {/* DOCUMENT LIST */}
          <div>
            <h4 className="mb-4 font-semibold text-slate-800">
              Uploaded Documents
            </h4>

            {documentsLoading ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Loading documents...
              </p>
            ) : documents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
                <FaFileAlt className="mx-auto text-4xl text-slate-300" />

                <p className="mt-3 text-sm font-semibold text-slate-600">
                  No documents uploaded
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Upload employee documents using the form above.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div
                    key={doc._id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        {doc.fileName?.toLowerCase().endsWith(".pdf") ? (
                          <FaFilePdf size={19} />
                        ) : (
                          <FaFileImage size={19} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold text-slate-800">
                          {doc.documentName}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {doc.documentType} · {formatDate(doc.createdAt)}
                        </p>

                        <p className="mt-1 break-all text-xs text-slate-400">
                          {doc.fileName}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">

                      {/* DOWNLOAD */}
                      <button
                        type="button"
                        onClick={() =>
                          handleDownload(doc._id, doc.fileName)
                        }
                        title="Download document"
                        className="flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-50"
                      >
                        <FaDownload />
                        Download
                      </button>

                      {/* DELETE */}
                      <button
                        type="button"
                        onClick={() => handleDelete(doc._id)}
                        title="Delete document"
                        className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <FaTrash />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default View;
