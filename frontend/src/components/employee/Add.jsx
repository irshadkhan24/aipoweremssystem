
import React, { useEffect, useState } from "react";
import { fetchDepartments } from "../../utils/EmployeeHelper";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API } from "../../utils/api";

import {
  FaUserPlus,
  FaUser,
  FaEnvelope,
  FaIdCard,
  FaCalendarAlt,
  FaVenusMars,
  FaHeart,
  FaBriefcase,
  FaBuilding,
  FaMoneyBillWave,
  FaLock,
  FaUserShield,
  FaCamera,
  FaArrowLeft,
  FaSave,
  FaImage,
} from "react-icons/fa";

const Add = () => {
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const getDepartments = async () => {
      const data = await fetchDepartments();
      setDepartments(data || []);
    };

    getDepartments();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "image") {
      const file = files?.[0];

      if (file) {
        setFormData((prevData) => ({
          ...prevData,
          image: file,
        }));

        setImagePreview(URL.createObjectURL(file));
      }
    } else {
      setFormData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formDataObj = new FormData();

    Object.keys(formData).forEach((key) => {
      formDataObj.append(key, formData[key]);
    });

    try {
      const response = await axios.post(
        `${API}/employee/add`,
        formDataObj,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        navigate("/admin-dashboard/employees");
      } else {
        setError(response.data.error || "Unable to add employee.");
      }
    } catch (error) {
      setError(
        error.response?.data?.error ||
          "Something went wrong. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  const selectClass =
    "mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  const fields = [
    {
      title: "Personal Information",
      description: "Basic details and personal information",
      icon: FaUser,
      items: [
        {
          label: "Full Name",
          name: "name",
          type: "text",
          placeholder: "Enter employee full name",
          icon: FaUser,
        },
        {
          label: "Email Address",
          name: "email",
          type: "email",
          placeholder: "employee@example.com",
          icon: FaEnvelope,
        },
        {
          label: "Employee ID",
          name: "employeeId",
          type: "text",
          placeholder: "Enter employee ID",
          icon: FaIdCard,
        },
        {
          label: "Date of Birth",
          name: "dob",
          type: "date",
          icon: FaCalendarAlt,
        },
      ],
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <span>Employees</span>
            <span>/</span>
            <span className="font-medium text-blue-600">Add Employee</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Add New Employee
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create an employee profile and add them to your organization.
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

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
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
                Enter employee personal details
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                onChange={handleChange}
                placeholder="Enter employee full name"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                onChange={handleChange}
                placeholder="employee@example.com"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Employee ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="employeeId"
                onChange={handleChange}
                placeholder="Enter employee ID"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Date of Birth <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="dob"
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Gender <span className="text-red-500">*</span>
              </label>
              <select
                name="gender"
                onChange={handleChange}
                className={selectClass}
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Select Gender
                </option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Marital Status <span className="text-red-500">*</span>
              </label>
              <select
                name="maritalStatus"
                onChange={handleChange}
                className={selectClass}
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Select Marital Status
                </option>
                <option value="single">Single</option>
                <option value="married">Married</option>
              </select>
            </div>
          </div>
        </section>

        {/* Job Information */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FaBriefcase size={18} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Job Information</h2>
              <p className="text-xs text-slate-500">
                Department and employee designation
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
                onChange={handleChange}
                placeholder="e.g. Software Developer"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Department <span className="text-red-500">*</span>
              </label>
              <select
                name="department"
                onChange={handleChange}
                className={selectClass}
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Select Department
                </option>
                {departments.map((dep) => (
                  <option key={dep._id} value={dep._id}>
                    {dep.dep_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Monthly Salary <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="salary"
                onChange={handleChange}
                placeholder="Enter monthly salary"
                min="0"
                className={inputClass}
                required
              />
            </div>
          </div>
        </section>

        {/* Account Information */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <FaUserShield size={18} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Account Information</h2>
              <p className="text-xs text-slate-500">
                Login credentials and account permissions
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                name="password"
                onChange={handleChange}
                placeholder="Create login password"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Role <span className="text-red-500">*</span>
              </label>
              <select
                name="role"
                onChange={handleChange}
                className={selectClass}
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Select Role
                </option>
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
        </section>

        {/* Profile Image */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <FaCamera size={18} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Profile Photo</h2>
              <p className="text-xs text-slate-500">
                Upload an employee profile picture
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-5 p-5 sm:flex-row sm:p-7">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Employee preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="text-center text-slate-400">
                  <FaImage className="mx-auto text-3xl" />
                  <span className="mt-2 block text-xs">No Photo</span>
                </div>
              )}
            </div>

            <div className="w-full">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Upload Employee Image
              </label>
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
                className="block w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-600 file:mr-4 file:cursor-pointer file:border-0 file:bg-blue-50 file:px-4 file:py-3 file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
              />
              <p className="mt-2 text-xs text-slate-400">
                Select an image file for the employee profile. Image upload is
                optional.
              </p>
            </div>
          </div>
        </section>

        {/* Error Message */}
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
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaSave />
            {loading ? "Saving Employee..." : "Save Employee"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Add;
