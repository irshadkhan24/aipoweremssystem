
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import {
  Building2,
  FileText,
  ArrowLeft,
  Save,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const EditDepartment = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [department, setDepartment] = useState({
    dep_name: "",
    description: "",
  });

  const [depLoading, setDepLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDepartment = async () => {
      setDepLoading(true);
      setError("");

      try {
        const response = await axios.get(
          `http://localhost:5000/api/department/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success) {
          const data = response.data.department;

          setDepartment({
            dep_name: data?.dep_name || "",
            description: data?.description || "",
          });
        } else {
          setError(response.data.error || "Unable to load department.");
        }
      } catch (err) {
        setError(
          err.response?.data?.error ||
            "Unable to connect to the server. Please try again."
        );
      } finally {
        setDepLoading(false);
      }
    };

    fetchDepartment();
  }, [id]);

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

    setSaving(true);

    try {
      const response = await axios.put(
        `http://localhost:5000/api/department/${id}`,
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
        setError(response.data.error || "Unable to update department.");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSaving(false);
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
            <span className="font-medium text-blue-600">
              Edit Department
            </span>
          </div>

          <h1 className="text-2xl font-bold text-[#14213D] sm:text-3xl">
            Edit Department
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Update the department information and save your changes.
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
              Modify the existing department details.
            </p>
          </div>
        </div>

        {/* LOADING */}
        {depLoading ? (
          <div className="space-y-5 p-8">
            <div className="h-5 w-48 animate-pulse rounded bg-gray-200" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-gray-100" />
            <div className="h-5 w-40 animate-pulse rounded bg-gray-200" />
            <div className="h-32 w-full animate-pulse rounded-xl bg-gray-100" />
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8">

            {/* ERROR */}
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
                  placeholder="Enter department name"
                  maxLength={100}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>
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
                  placeholder="Enter department description..."
                  rows={5}
                  maxLength={500}
                  className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>

              <div className="mt-2 flex justify-end text-xs text-gray-400">
                {department.description.length}/500
              </div>
            </div>

            {/* ACTIONS */}
            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate("/admin-dashboard/departments")}
                disabled={saving}
                className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Update Department
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default EditDepartment;
