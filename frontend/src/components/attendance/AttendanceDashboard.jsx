
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaUsers,
  FaUserCheck,
  FaUserTimes,
  FaClock,
  FaCalendarCheck,
  FaSearch,
  FaPlus,
  FaDownload,
  FaArrowRight,
  FaRegCalendarAlt,
  FaFilter,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";

const API = "http://localhost:5000/api";

const statusStyles = {
  Present: "bg-green-50 text-green-700 border-green-200",
  Absent: "bg-red-50 text-red-700 border-red-200",
  Late: "bg-orange-50 text-orange-700 border-orange-200",
  "On Leave": "bg-blue-50 text-blue-700 border-blue-200",
  "Not Marked": "bg-slate-100 text-slate-600 border-slate-200",
};

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatTime = (time) => {
  if (!time) return "--";

  const [hours, minutes] = time.split(":");
  const hour = Number(hours);
  const suffix = hour >= 12 ? "PM" : "AM";
  const formattedHour = hour % 12 || 12;

  return `${String(formattedHour).padStart(2, "0")}:${minutes} ${suffix}`;
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const AttendanceDashboard = () => {
  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedDate, setSelectedDate] = useState(getToday());

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      if (!token) {
        setError("Authentication token not found. Please login again.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [employeeResponse, attendanceResponse] = await Promise.all([
          axios.get(`${API}/employee`, { headers }),
          axios.get(`${API}/attendance`, {
            headers,
            params: { date: selectedDate },
          }),
        ]);

        if (!employeeResponse.data.success) {
          throw new Error("Unable to fetch employees");
        }

        if (!attendanceResponse.data.success) {
          throw new Error("Unable to fetch attendance");
        }

        setEmployees(employeeResponse.data.employees || []);
        setAttendanceRecords(attendanceResponse.data.attendance || []);
      } catch (err) {
        console.error("Attendance fetch error:", err);

        setError(
          err.response?.data?.error ||
            err.message ||
            "Failed to load attendance data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedDate, token]);

  const attendanceData = useMemo(() => {
    return employees.map((employee) => {
      const record = attendanceRecords.find(
        (item) =>
          item.employeeId?._id === employee._id
      );

      const name = employee.userId?.name || "Unknown Employee";

      return {
        id: employee._id,
        employeeId: employee.employeeId,
        name,
        department: employee.department?.dep_name || "N/A",
        designation: employee.designation || "N/A",
        checkIn: record ? formatTime(record.checkIn) : "--",
        checkOut: record ? formatTime(record.checkOut) : "--",
        status: record?.status || "Not Marked",
        initials: getInitials(name),
      };
    });
  }, [employees, attendanceRecords]);

  const counts = useMemo(() => {
    const total = employees.length;

    const present = attendanceData.filter(
      (item) => item.status === "Present"
    ).length;

    const absent = attendanceData.filter(
      (item) => item.status === "Absent"
    ).length;

    const late = attendanceData.filter(
      (item) => item.status === "Late"
    ).length;

    const onLeave = attendanceData.filter(
      (item) => item.status === "On Leave"
    ).length;

    const marked = present + absent + late + onLeave;

    return {
      total,
      present,
      absent,
      late,
      onLeave,
      marked,
      percentage: total ? ((present + late) / total) * 100 : 0,
    };
  }, [employees, attendanceData]);

  const filteredEmployees = useMemo(() => {
    return attendanceData.filter((employee) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        employee.name.toLowerCase().includes(searchValue) ||
        employee.employeeId.toLowerCase().includes(searchValue) ||
        employee.department.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || employee.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [attendanceData, search, statusFilter]);

  const formattedDate = new Date(
    `${selectedDate}T00:00:00`
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const handleExport = () => {
    const headers = [
      "Employee ID",
      "Employee Name",
      "Department",
      "Designation",
      "Check In",
      "Check Out",
      "Status",
    ];

    const rows = filteredEmployees.map((employee) => [
      employee.employeeId,
      employee.name,
      employee.department,
      employee.designation,
      employee.checkIn,
      employee.checkOut,
      employee.status,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `attendance-${selectedDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const cardColors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
    orange: "bg-orange-50 text-orange-600",
  };

  const stats = [
    {
      title: "Total Employees",
      value: counts.total,
      subtitle: "Registered employees",
      icon: FaUsers,
      color: "blue",
      percentage: "100%",
    },
    {
      title: "Present Today",
      value: counts.present,
      subtitle: "Employees present",
      icon: FaUserCheck,
      color: "green",
      percentage: `${counts.total ? ((counts.present / counts.total) * 100).toFixed(1) : 0}%`,
    },
    {
      title: "Absent Today",
      value: counts.absent,
      subtitle: "Employees absent",
      icon: FaUserTimes,
      color: "red",
      percentage: `${counts.total ? ((counts.absent / counts.total) * 100).toFixed(1) : 0}%`,
    },
    {
      title: "Late Arrivals",
      value: counts.late,
      subtitle: "Arrived after schedule",
      icon: FaClock,
      color: "orange",
      percentage: `${counts.total ? ((counts.late / counts.total) * 100).toFixed(1) : 0}%`,
    },
  ];

  const activity = [
    {
      label: "Present",
      count: counts.present,
      color: "bg-green-500",
    },
    {
      label: "Late Arrivals",
      count: counts.late,
      color: "bg-orange-500",
    },
    {
      label: "Absent",
      count: counts.absent,
      color: "bg-red-500",
    },
    {
      label: "On Leave",
      count: counts.onLeave,
      color: "bg-blue-500",
    },
  ];

  return (
    <div className="space-y-7">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <span>Admin</span>
            <FaArrowRight className="text-[10px]" />
            <span className="font-medium text-blue-600">Attendance</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
            Attendance Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Monitor employee attendance and daily workforce activity.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExport}
            disabled={loading || filteredEmployees.length === 0}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FaDownload />
            Export CSV
          </button>

          <button
            onClick={() => navigate("/admin-dashboard/attendance/report")}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
          >
            <FaArrowRight />
            View Report
          </button>

          <button
            onClick={() => navigate("/admin-dashboard/attendance/mark")}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <FaPlus />
            Mark Attendance
          </button>
        </div>
      </div>

      {/* DATE */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FaRegCalendarAlt className="text-lg" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">
              Attendance Date
            </p>
            <p className="text-sm font-bold text-slate-800">
              {formattedDate}
            </p>
          </div>
        </div>

        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>
                  <h2 className="mt-3 text-3xl font-bold text-slate-800">
                    {loading ? "..." : item.value}
                  </h2>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${cardColors[item.color]}`}
                >
                  <Icon className="text-xl" />
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-500">{item.subtitle}</p>
                <span className="text-xs font-bold text-slate-600">
                  {item.percentage}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ATTENDANCE OVERVIEW */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Attendance Overview
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Selected date attendance summary
              </p>
            </div>
            <FaCalendarCheck className="text-xl text-blue-500" />
          </div>

          <div className="mt-7 flex items-center justify-center">
            <div
              className="relative flex h-44 w-44 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(
                  #16a34a 0% ${(counts.present / Math.max(counts.total, 1)) * 100}%,
                  #f97316 ${(counts.present / Math.max(counts.total, 1)) * 100}% ${((counts.present + counts.late) / Math.max(counts.total, 1)) * 100}%,
                  #ef4444 ${((counts.present + counts.late) / Math.max(counts.total, 1)) * 100}% ${((counts.present + counts.late + counts.absent) / Math.max(counts.total, 1)) * 100}%,
                  #3b82f6 ${((counts.present + counts.late + counts.absent) / Math.max(counts.total, 1)) * 100}% ${((counts.marked) / Math.max(counts.total, 1)) * 100}%,
                  #e2e8f0 ${((counts.marked) / Math.max(counts.total, 1)) * 100}% 100%
                )`,
              }}
            >
              <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
                <span className="text-3xl font-bold text-slate-800">
                  {loading ? "..." : `${counts.percentage.toFixed(1)}%`}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  Attendance
                </span>
              </div>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4">
            {[
              ["Present", counts.present, "bg-green-500"],
              ["Late", counts.late, "bg-orange-500"],
              ["Absent", counts.absent, "bg-red-500"],
              ["On Leave", counts.onLeave, "bg-blue-500"],
            ].map(([label, value, color]) => (
              <div key={label} className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
                <span className="text-xs text-slate-500">{label}</span>
                <span className="ml-auto text-sm font-bold text-slate-700">
                  {loading ? "..." : value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Attendance Activity
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Employee attendance distribution
              </p>
            </div>
            <div className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600">
              {selectedDate === getToday() ? "Today" : formattedDate}
            </div>
          </div>

          <div className="mt-8 space-y-7">
            {activity.map((item) => {
              const percentage = counts.total
                ? (item.count / counts.total) * 100
                : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600">
                      {item.label}
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      {loading ? "..." : item.count} Employees
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <FaExclamationCircle className="mt-0.5 shrink-0 text-blue-600" />
            <div>
              <p className="text-sm font-semibold text-blue-800">
                Attendance Reminder
              </p>
              <p className="mt-1 text-xs leading-5 text-blue-700">
                Review absent and late employees before finalizing the daily
                attendance record.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* EMPLOYEE ATTENDANCE TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Employee Attendance
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Daily employee attendance records
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search employee..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:w-64"
              />
            </div>

            <div className="relative">
              <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm text-slate-600 outline-none focus:border-blue-500 sm:w-40"
              >
                <option value="All">All Status</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Late">Late</option>
                <option value="On Leave">On Leave</option>
                <option value="Not Marked">Not Marked</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50">
              <tr>
                {[
                  "Employee",
                  "Employee ID",
                  "Department",
                  "Check In",
                  "Check Out",
                  "Status",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 text-[11px] font-bold uppercase tracking-wider text-slate-500"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-sm text-slate-500">
                    Loading attendance records...
                  </td>
                </tr>
              ) : filteredEmployees.length > 0 ? (
                filteredEmployees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                          {employee.initials}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {employee.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {employee.designation}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-slate-600">
                      {employee.employeeId}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {employee.department}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {employee.checkIn}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {employee.checkOut}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${statusStyles[employee.status]}`}
                      >
                        <FaCheckCircle className="text-[10px]" />
                        {employee.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-5 py-12 text-center text-sm text-slate-500">
                    No employees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Showing{" "}
            <span className="font-bold text-slate-700">
              {filteredEmployees.length}
            </span>{" "}
            of {attendanceData.length} employees
          </p>

          <p className="text-xs text-slate-400">
            Live database attendance data
          </p>
        </div>
      </div>
    </div>
  );
};

export default AttendanceDashboard;
