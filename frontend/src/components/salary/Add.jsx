
import { API } from "../../utils/api";
import React, { useEffect, useMemo, useState } from "react";
import { getEmployees, fetchDepartments } from "../../utils/EmployeeHelper";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaUser,
  FaWallet,
  FaArrowLeft,
  FaSave,
  FaCalculator,
} from "react-icons/fa";

const Add = () => {
  const [salary, setSalary] = useState({
    employeeId: "",
    basicSalary: "",
    allowances: "0",
    deductions: "0",
    payDate: "",
  });

  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const data = await fetchDepartments();
        setDepartments(data || []);
      } catch {
        setError("Unable to load departments.");
      } finally {
        setLoadingDepartments(false);
      }
    };

    loadDepartments();
  }, []);

  const handleDepartment = async (e) => {
    const departmentId = e.target.value;

    setSalary({
      employeeId: "",
      basicSalary: "",
      allowances: "0",
      deductions: "0",
      payDate: salary.payDate,
    });

    setEmployees([]);
    setError("");

    if (!departmentId) return;

    setLoadingEmployees(true);

    try {
      const data = await getEmployees(departmentId);
      setEmployees(data || []);
    } catch {
      setError("Unable to load employees.");
    } finally {
      setLoadingEmployees(false);
    }
  };

  // Employee select hone par saved salary automatically fill hogi
  const handleEmployee = (e) => {
    const employeeId = e.target.value;

    const selectedEmployee = employees.find(
      (emp) => emp._id === employeeId
    );

    setSalary((prev) => ({
      ...prev,
      employeeId,
      basicSalary: selectedEmployee
        ? String(selectedEmployee.salary ?? "")
        : "",
    }));

    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSalary((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const basic = Number(salary.basicSalary) || 0;
  const allowances = Number(salary.allowances) || 0;
  const deductions = Number(salary.deductions) || 0;

  const netSalary = basic + allowances - deductions;

  const formatCurrency = (amount) =>
    `₹${amount.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  const summary = useMemo(
    () => [
      {
        label: "Basic Salary",
        value: basic,
        color: "text-blue-700",
        bg: "bg-blue-50",
      },
      {
        label: "Allowances",
        value: allowances,
        color: "text-emerald-700",
        bg: "bg-emerald-50",
      },
      {
        label: "Deductions",
        value: deductions,
        color: "text-red-700",
        bg: "bg-red-50",
      },
    ],
    [basic, allowances, deductions]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!salary.employeeId) {
      setError("Please select an employee.");
      return;
    }

    if (basic <= 0) {
      setError("Please enter a valid basic salary.");
      return;
    }

    if (netSalary < 0) {
      setError("Deductions cannot be greater than total earnings.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...salary,
        basicSalary: basic,
        allowances,
        deductions,
      };

      const response = await axios.post(
        `${API}/salary/add`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        navigate("/admin-dashboard/employees");
      } else {
        setError(response.data.error || "Unable to add salary.");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Something went wrong while saving salary."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-2 block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  if (loadingDepartments) {
    return (
      <div className="mx-auto max-w-6xl animate-pulse space-y-5">
        <div className="h-8 w-56 rounded-lg bg-slate-200" />
        <div className="h-72 rounded-2xl bg-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <span>Salary</span>
            <span>/</span>
            <span className="font-medium text-blue-600">Add Salary</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Add Employee Salary
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Configure monthly salary, allowances and deductions.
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
        {/* Employee Information */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FaUser size={18} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Employee Information
              </h2>
              <p className="text-xs text-slate-500">
                Select department and employee
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Department *
              </label>

              <select
                onChange={handleDepartment}
                className={inputClass}
                defaultValue=""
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

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Employee *
              </label>

              <select
                name="employeeId"
                value={salary.employeeId}
                onChange={handleEmployee}
                className={inputClass}
                required
                disabled={loadingEmployees || employees.length === 0}
              >
                <option value="">
                  {loadingEmployees
                    ? "Loading employees..."
                    : employees.length === 0
                      ? "Select a department first"
                      : "Select Employee"}
                </option>

                {employees.map((emp) => (
                  <option key={emp._id} value={emp._id}>
                    {emp.employeeId} - {emp.userId?.name || emp.name || "Employee"}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Salary Structure */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FaWallet size={18} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">Salary Structure</h2>
              <p className="text-xs text-slate-500">
                Basic salary automatically fetched from employee record
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-7">
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Basic Salary (₹) *
              </label>
              <input
                type="number"
                name="basicSalary"
                value={salary.basicSalary}
                onChange={handleChange}
                placeholder="Select employee first"
                min="0"
                step="0.01"
                className={inputClass}
                required
              />
              <p className="mt-2 text-xs text-slate-500">
                Automatically filled from the employee's monthly salary.
              </p>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Allowances (₹)
              </label>
              <input
                type="number"
                name="allowances"
                value={salary.allowances}
                onChange={handleChange}
                min="0"
                step="0.01"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Deductions (₹)
              </label>
              <input
                type="number"
                name="deductions"
                value={salary.deductions}
                onChange={handleChange}
                min="0"
                step="0.01"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-700">
                Pay Date *
              </label>
              <input
                type="date"
                name="payDate"
                value={salary.payDate}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
          </div>
        </section>

        {/* Salary Summary */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FaCalculator size={18} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">Salary Summary</h2>
              <p className="text-xs text-slate-500">
                Automatically calculated salary breakdown
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3 sm:p-7">
            {summary.map((item) => (
              <div
                key={item.label}
                className={`rounded-xl ${item.bg} p-5`}
              >
                <p className={`text-sm font-medium ${item.color}`}>
                  {item.label}
                </p>
                <p className={`mt-2 text-2xl font-bold ${item.color}`}>
                  {formatCurrency(item.value)}
                </p>
              </div>
            ))}
          </div>

          <div className="mx-5 mb-5 flex flex-col justify-between gap-3 rounded-xl bg-[#0B1630] p-5 text-white sm:mx-7 sm:mb-7 sm:flex-row sm:items-center sm:px-7">
            <div>
              <p className="text-sm font-medium text-blue-200">
                Estimated Net Salary
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Basic Salary + Allowances - Deductions
              </p>
            </div>

            <p className="text-3xl font-bold">
              {formatCurrency(netSalary)}
            </p>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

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
            disabled={saving || loadingEmployees || !salary.employeeId}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaSave />
            {saving ? "Saving Salary..." : "Save Salary"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Add;
