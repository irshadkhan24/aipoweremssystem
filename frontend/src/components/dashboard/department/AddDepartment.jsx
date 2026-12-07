
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  FileText,
  ArrowLeft,
  Plus,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const AddDepartment = () => {
  const [department, setDepartment] = useState({
    dep_name: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setDepartment((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!department.dep_name.trim()) {
      setError("Please enter department name.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/department/add",
        {
          dep_name: department.dep_name.trim(),
          description: department.description.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        navigate("/admin-dashboard/departments");
      } else {
        setError(response.data.error || "Unable to add department.");
      }
    } catch (error) {
      setError(
        error.response?.data?.error ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl">

      {/* PAGE HEADER */}
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <span>Departments</span>
            <span>/</span>
            <span className="font-medium text-blue-600">Add Department</span>
          </div>

          <h1 className="text-2xl font-bold text-[#14213D] sm:text-3xl">
            Add New Department
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create and organize a new department in your organization.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin-dashboard/departments")}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
        >
          <ArrowLeft size={17} />
          Back to Departments
        </button>
      </div>

      {/* FORM CARD */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* CARD HEADER */}
        <div className="flex items-center gap-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-white px-6 py-5 sm:px-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
            <Building2 size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Department Information
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Enter the basic details of your department.
            </p>
          </div>
        </div>

        {/* FORM BODY */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8">

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {/* DEPARTMENT NAME */}
          <div className="mb-6">
            <label
              htmlFor="dep_name"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Department Name <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <Building2
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                id="dep_name"
                type="text"
                name="dep_name"
                value={department.dep_name}
                onChange={handleChange}
                placeholder="e.g. Information Technology"
                maxLength={100}
                required
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <p className="mt-2 text-xs text-gray-400">
              Enter a clear and recognizable department name.
            </p>
          </div>

          {/* DESCRIPTION */}
          <div className="mb-8">
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-semibold text-gray-700"
            >
              Department Description
              <span className="ml-1 font-normal text-gray-400">
                (Optional)
              </span>
            </label>

            <div className="relative">
              <FileText
                size={19}
                className="absolute left-4 top-4 text-gray-400"
              />

              <textarea
                id="description"
                name="description"
                value={department.description}
                onChange={handleChange}
                placeholder="Write a short description about this department..."
                rows={5}
                maxLength={500}
                className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div className="mt-2 flex justify-between text-xs text-gray-400">
              <span>Provide a brief overview of the department.</span>
              <span>{department.description.length}/500</span>
            </div>
          </div>

          {/* FOOTER ACTIONS */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => navigate("/admin-dashboard/departments")}
              disabled={loading}
              className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                "Creating Department..."
              ) : (
                <>
                  <Plus size={18} />
                  Create Department
                  <CheckCircle2 size={17} />
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default AddDepartment;
