
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/authContext";
import {
  FaMoneyBillWave,
  FaSearch,
  FaCalendarAlt,
  FaSyncAlt,
  FaReceipt,
  FaFilePdf,
  FaSpinner,
} from "react-icons/fa";

const View = () => {
  const [salaries, setSalaries] = useState([]);
  const [filteredSalaries, setFilteredSalaries] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  const { id } = useParams();
  const { user } = useAuth();

  // Fetch Salary Records
  const fetchSalaries = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `http://localhost:5000/api/salary/${id}/${user.role}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        const records = response.data.salary || [];
        setSalaries(records);
        setFilteredSalaries(records);
      } else {
        setError("Unable to load salary records.");
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Something went wrong while loading salary history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role && id) {
      fetchSalaries();
    }
  }, [id, user?.role]);

  // Search Salary Records
  const filterSalaries = (value) => {
    setSearch(value);

    const query = value.trim().toLowerCase();

    const filtered = salaries.filter((salary) => {
      const employeeId =
        typeof salary.employeeId === "object"
          ? salary.employeeId?.employeeId
          : salary.employeeId;

      return String(employeeId || "").toLowerCase().includes(query);
    });

    setFilteredSalaries(filtered);
  };

  // Download Salary Slip PDF
  const downloadSalarySlip = async (salary) => {
    try {
      if (!salary?._id) {
        alert("Salary record ID not found.");
        return;
      }

      setDownloadingId(salary._id);

      const response = await axios.get(
        `http://localhost:5000/api/salary/slip/${salary._id}`,
        {
          responseType: "blob",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      const employeeId =
        typeof salary.employeeId === "object"
          ? salary.employeeId?.employeeId
          : salary.employeeId;

      const payDate = salary.payDate
        ? new Date(salary.payDate)
        : new Date();

      const month = payDate.toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      }).replace(/\s/g, "_");

      link.href = downloadUrl;
      link.download = `Salary_Slip_${employeeId || "Employee"}_${month}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      let message = "Unable to download salary slip.";

      if (error.response?.data instanceof Blob) {
        try {
          const errorText = await error.response.data.text();
          const errorData = JSON.parse(errorText);
          message = errorData.error || errorData.message || message;
        } catch {
          // Keep default error message
        }
      } else {
        message =
          error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          message;
      }

      alert(message);
      console.error("Salary PDF Download Error:", error);
    } finally {
      setDownloadingId(null);
    }
  };

  // Currency Format
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

  // Date Format
  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "—"
      : parsedDate.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  const totalPaid = filteredSalaries.reduce(
    (total, salary) => total + (Number(salary.netSalary) || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            PAYROLL MANAGEMENT
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Salary History
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View and track employee salary payment records.
          </p>
        </div>

        <button
          onClick={fetchSalaries}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <FaSyncAlt className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Salary Records
              </p>

              <h2 className="mt-2 text-2xl font-bold text-slate-800">
                {salaries.length}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FaReceipt size={21} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Net Salary
              </p>

              <h2 className="mt-2 text-2xl font-bold text-slate-800">
                {formatCurrency(totalPaid)}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FaMoneyBillWave size={21} />
            </div>
          </div>
        </div>
      </div>

      {/* Salary Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-800">
              Payment Records
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredSalaries.length} records found
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(e) => filterSalaries(e.target.value)}
              placeholder="Search by Employee ID..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <p className="font-medium text-red-600">{error}</p>

            <button
              onClick={fetchSalaries}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredSalaries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">S.No.</th>
                  <th className="px-5 py-4 font-semibold">Employee ID</th>
                  <th className="px-5 py-4 font-semibold">Basic Salary</th>
                  <th className="px-5 py-4 font-semibold">Allowance</th>
                  <th className="px-5 py-4 font-semibold">Deduction</th>
                  <th className="px-5 py-4 font-semibold">Net Salary</th>
                  <th className="px-5 py-4 font-semibold">Payment Date</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredSalaries.map((salary, index) => {
                  const employeeId =
                    typeof salary.employeeId === "object"
                      ? salary.employeeId?.employeeId
                      : salary.employeeId;

                  const isDownloading = downloadingId === salary._id;

                  return (
                    <tr
                      key={salary._id || salary.id || index}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 text-slate-500">
                        {index + 1}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-blue-50 px-3 py-1.5 font-semibold text-blue-700">
                          {employeeId || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-700">
                        {formatCurrency(salary.basicSalary)}
                      </td>

                      <td className="px-5 py-4 text-emerald-600">
                        {formatCurrency(salary.allowances)}
                      </td>

                      <td className="px-5 py-4 text-red-500">
                        {formatCurrency(salary.deductions)}
                      </td>

                      <td className="px-5 py-4 font-bold text-slate-800">
                        {formatCurrency(salary.netSalary)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-slate-600">
                          <FaCalendarAlt className="text-slate-400" />
                          {formatDate(salary.payDate)}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() => downloadSalarySlip(salary)}
                          disabled={downloadingId !== null}
                          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isDownloading ? (
                            <FaSpinner className="animate-spin" />
                          ) : (
                            <FaFilePdf />
                          )}

                          {isDownloading ? "Downloading..." : "Download PDF"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <FaMoneyBillWave size={25} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              No Salary Records Found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {search
                ? "Try searching with another Employee ID."
                : "Salary payment records will appear here."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default View;
