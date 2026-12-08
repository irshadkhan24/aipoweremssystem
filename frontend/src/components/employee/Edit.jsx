
import React, { useEffect, useState } from "react";
import { fetchDepartments } from "../../utils/EmployeeHelper";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { API } from "../../utils/api";

import {
  FaUserEdit,
  FaUser,
  FaHeart,
  FaBriefcase,
  FaMoneyBillWave,
  FaBuilding,
  FaArrowLeft,
  FaSave,
} from "react-icons/fa";

const Edit = () => {
  const [employee, setEmployee] = useState({
    name: "",
    maritalStatus: "",
    designation: "",
    salary: 0,
    department: "",
  });

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");

      try {
        const [departmentData, employeeResponse] = await Promise.all([
          fetchDepartments(),
          axios.get(`${API}/employee/${id}`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }),
        ]);

        setDepartments(departmentData || []);

        if (employeeResponse.data.success) {
          const data = employeeResponse.data.employee;

          setEmployee({
            name: data.userId?.name || "",
            maritalStatus: data.maritalStatus || "",
            designation: data.designation || "",
            salary: data.salary ?? 0,
            department:
              typeof data.department === "object"
                ? data.department?._id || ""
                : data.department || "",
          });
        } else {
          setError("Unable to load employee details.");
        }
      } catch (err) {
        setError(
          err.response?.data?.error ||
            "Unable to load employee details. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setEmployee((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await axios.put(
        `${API}/employee/${id}`,
        employee,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        navigate("/admin-dashboard/employees");
      } else {
        setError(response.data.error || "Unable to update employee.");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Something went wrong while updating employee."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  const selectClass =
    "mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse space-y-6">
        <div className="h-8 w-64 rounded-lg bg-slate-200" />
        <div className="h-64 rounded-2xl bg-white" />
        <div className="h-64 rounded-2xl bg-white" />
      </div>
    );
  }

  if (error && !employee.name && !employee.designation) {
    return (
      <div className="mx-auto max-w-4xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
          <FaUserEdit size={24} />
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Unable to Load Employee
        </h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>
        <button
          type="button"
          onClick={() => navigate("/admin-dashboard/employees")}
          className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to Employees
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <span>Employees</span>
            <span>/</span>
            <span className="font-medium text-blue-600">Edit Employee</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Edit Employee
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Update employee information and organization details.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/admin-dashboard/employees")}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
        >
          <FaArrowLeft size={12} />
          Back to Employees
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Details */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FaUser size={18} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Personal Information
              </h2>
              <p className="text-xs text-slate-500">
                Update employee personal details
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Employee Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={employee.name}
                onChange={handleChange}
                placeholder="Enter employee name"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Marital Status <span className="text-red-500">*</span>
              </label>
              <select
                name="maritalStatus"
                value={employee.maritalStatus}
                onChange={handleChange}
                className={selectClass}
                required
              >
                <option value="">Select Marital Status</option>
                <option value="single">Single</option>
                <option value="married">Married</option>
              </select>
            </div>
          </div>
        </section>

        {/* Job Details */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FaBriefcase size={18} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Job Information</h2>
              <p className="text-xs text-slate-500">
                Update designation, department and salary
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Designation <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="designation"
                value={employee.designation}
                onChange={handleChange}
                placeholder="Enter designation"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Monthly Salary <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="salary"
                value={employee.salary}
                onChange={handleChange}
                placeholder="Enter salary"
                min="0"
                className={inputClass}
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-semibold text-slate-700">
                Department <span className="text-red-500">*</span>
              </label>
              <select
                name="department"
                value={employee.department}
                onChange={handleChange}
                className={selectClass}
                required
              >
                <option value="">Select Department</option>
                {departments.map((dep) => (
                  <option key={dep._id} value={dep._id}>
                    {dep.dep_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:px-7">
          <button
            type="button"
            onClick={() => navigate("/admin-dashboard/employees")}
            className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaSave />
            {saving ? "Updating Employee..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Edit;
