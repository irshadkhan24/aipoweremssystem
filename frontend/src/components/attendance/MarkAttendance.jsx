
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaSave,
  FaSearch,
  FaUsers,
} from "react-icons/fa";

const API = "http://localhost:5000/api";

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const statusStyles = {
  Present: "bg-green-50 text-green-700",
  Absent: "bg-red-50 text-red-700",
  Late: "bg-orange-50 text-orange-700",
  "On Leave": "bg-blue-50 text-blue-700",
};

const MarkAttendance = () => {
  const navigate = useNavigate();

  const [date, setDate] = useState(getToday());
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // Fetch employees and existing attendance
  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setError("Please login again. Authentication token not found.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");
        setMessage("");

        const [employeeResponse, attendanceResponse] = await Promise.all([
          axios.get(`${API}/employee`, { headers }),
          axios.get(`${API}/attendance`, {
            headers,
            params: { date },
          }),
        ]);

        const employeeList = employeeResponse.data.employees || [];
        const attendanceList = attendanceResponse.data.attendance || [];

        const updatedEmployees = employeeList.map((employee) => {
          const existing = attendanceList.find(
            (record) => record.employeeId?._id === employee._id
          );

          return {
            id: employee._id,
            employeeId: employee.employeeId,
            name: employee.userId?.name || "Unknown Employee",
            department: employee.department?.dep_name || "N/A",
            status: existing?.status || "",
            checkIn: existing?.checkIn || "",
            checkOut: existing?.checkOut || "",
            alreadyMarked: Boolean(existing),
          };
        });

        setEmployees(updatedEmployees);
      } catch (err) {
        console.error("Attendance loading error:", err);

        setError(
          err.response?.data?.error || "Failed to load employee attendance."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [date, token]);

  // Update employee attendance
  const updateEmployee = (id, field, value) => {
    setEmployees((previous) =>
      previous.map((employee) =>
        employee.id === id
          ? { ...employee, [field]: value }
          : employee
      )
    );
  };

  // Search employees
  const filteredEmployees = employees.filter((employee) =>
    `${employee.name} ${employee.employeeId} ${employee.department}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Save attendance
  const handleSave = async () => {
    const pendingEmployees = employees.filter(
      (employee) => !employee.alreadyMarked && employee.status
    );

    if (pendingEmployees.length === 0) {
      setError("Please select attendance status for at least one employee.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    let successCount = 0;
    const failedEmployees = [];

    try {
      for (const employee of pendingEmployees) {
        try {
          await axios.post(
            `${API}/attendance/mark`,
            {
              employeeId: employee.id,
              date,
              status: employee.status,
              checkIn:
                employee.status === "Absent" || employee.status === "On Leave"
                  ? null
                  : employee.checkIn || null,
              checkOut:
                employee.status === "Absent" || employee.status === "On Leave"
                  ? null
                  : employee.checkOut || null,
            },
            { headers }
          );

          successCount++;
        } catch (err) {
          failedEmployees.push(
            `${employee.name}: ${
              err.response?.data?.error || "Save failed"
            }`
          );
        }
      }

      if (successCount > 0) {
        setMessage(`${successCount} employee attendance record(s) saved successfully.`);
      }

      if (failedEmployees.length > 0) {
        setError(
          `${failedEmployees.length} record(s) could not be saved: ${failedEmployees.join("; ")}`
        );
      }

      // Reload attendance after saving
      const response = await axios.get(`${API}/attendance`, {
        headers,
        params: { date },
      });

      const records = response.data.attendance || [];

      setEmployees((previous) =>
        previous.map((employee) => {
          const existing = records.find(
            (record) => record.employeeId?._id === employee.id
          );

          if (!existing) return employee;

          return {
            ...employee,
            status: existing.status,
            checkIn: existing.checkIn || "",
            checkOut: existing.checkOut || "",
            alreadyMarked: true,
          };
        })
      );
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to refresh attendance records."
      );
    } finally {
      setSaving(false);
    }
  };

  const pendingCount = employees.filter(
    (employee) => !employee.alreadyMarked && employee.status
  ).length;

  const markedCount = employees.filter(
    (employee) => employee.alreadyMarked
  ).length;

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            onClick={() => navigate("/admin-dashboard/attendance")}
            className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600"
          >
            <FaArrowLeft /> Back to Attendance
          </button>

          <h1 className="text-2xl font-bold text-gray-800">
            Mark Attendance
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Record daily attendance for your employees.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={saving || loading || pendingCount === 0}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FaSave />
          {saving ? "Saving..." : "Save Attendance"}
        </button>
      </div>

      {/* MESSAGES */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* DATE AND EMPLOYEE COUNT */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
            <FaCalendarAlt className="text-blue-600" />
            Attendance Date
          </label>

          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
            <FaUsers className="text-blue-600" />
            Total Employees
          </p>

          <p className="text-3xl font-bold text-gray-800">
            {loading ? "..." : employees.length}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {markedCount} already marked · {pendingCount} ready to save
          </p>
        </div>
      </div>

      {/* EMPLOYEE TABLE */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-gray-800">
              Employee Attendance
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Select status and enter employee timings.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employee..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-y border-gray-100 bg-gray-50 text-xs uppercase text-gray-500">
                <th className="px-4 py-4">Employee</th>
                <th className="px-4 py-4">Department</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Check In</th>
                <th className="px-4 py-4">Check Out</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-4 py-10 text-center text-gray-500">
                    Loading employees...
                  </td>
                </tr>
              ) : filteredEmployees.length > 0 ? (
                filteredEmployees.map((employee) => (
                  <tr key={employee.id} className="border-b border-gray-100">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-gray-800">
                        {employee.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {employee.employeeId}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-gray-600">
                      {employee.department}
                    </td>

                    <td className="px-4 py-4">
                      {employee.alreadyMarked ? (
                        <span
                          className={`inline-block rounded-lg px-3 py-2 text-xs font-semibold ${
                            statusStyles[employee.status] || ""
                          }`}
                        >
                          {employee.status} · Saved
                        </span>
                      ) : (
                        <select
                          value={employee.status}
                          onChange={(event) =>
                            updateEmployee(employee.id, "status", event.target.value)
                          }
                          className={`rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold outline-none ${
                            statusStyles[employee.status] || "bg-white text-gray-600"
                          }`}
                        >
                          <option value="">Select Status</option>
                          <option value="Present">Present</option>
                          <option value="Absent">Absent</option>
                          <option value="Late">Late</option>
                          <option value="On Leave">On Leave</option>
                        </select>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <input
                        type="time"
                        disabled={
                          employee.alreadyMarked ||
                          !employee.status ||
                          employee.status === "Absent" ||
                          employee.status === "On Leave"
                        }
                        value={employee.checkIn}
                        onChange={(event) =>
                          updateEmployee(employee.id, "checkIn", event.target.value)
                        }
                        className="rounded-lg border border-gray-200 px-2 py-2 text-sm disabled:bg-gray-100"
                      />
                    </td>

                    <td className="px-4 py-4">
                      <input
                        type="time"
                        disabled={
                          employee.alreadyMarked ||
                          !employee.status ||
                          employee.status === "Absent" ||
                          employee.status === "On Leave"
                        }
                        value={employee.checkOut}
                        onChange={(event) =>
                          updateEmployee(employee.id, "checkOut", event.target.value)
                        }
                        className="rounded-lg border border-gray-200 px-2 py-2 text-sm disabled:bg-gray-100"
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-4 py-10 text-center text-gray-500">
                    No employees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-gray-500">
          <span>
            Showing {filteredEmployees.length} of {employees.length} employees
          </span>

          <span>Selected date: {date}</span>
        </div>
      </div>
    </div>
  );
};

export default MarkAttendance;
