import { API } from "../../utils/api";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  FaUsers,
  FaBuilding,
  FaMoneyBillWave,
  FaFileAlt,
  FaCheckCircle,
  FaHourglassHalf,
  FaTimesCircle,
  FaArrowUp,
  FaChartPie,
  FaCalendarAlt,
  FaSyncAlt,
  FaUserCheck,
  FaUserTimes,
  FaClock,
  FaUmbrellaBeach,
  FaUserPlus,
  FaClipboardCheck,
  FaChartBar,
  FaCalendarCheck,
} from "react-icons/fa";

const API_URL = API;

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const StatCard = ({ title, value, icon: Icon, color, bg, description }) => {
  return (
    <div className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-gray-800 sm:text-3xl">
            {value ?? 0}
          </h3>
          <p className="mt-2 text-xs text-gray-400">{description}</p>
        </div>

        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${bg} ${color}`}>
          <Icon className="text-xl" />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4">
        <span className={`flex items-center gap-1 text-xs font-semibold ${color}`}>
          <FaArrowUp className="text-[10px]" />
          Overview
        </span>
        <span className="text-xs text-gray-400">Current statistics</span>
      </div>
    </div>
  );
};

const LeaveCard = ({ title, value, icon: Icon, color, bg }) => {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 transition-all duration-200 hover:shadow-md sm:p-5">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h4 className="mt-2 text-2xl font-bold text-gray-800">
          {value ?? 0}
        </h4>
      </div>

      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${bg} ${color}`}>
        <Icon className="text-lg" />
      </div>
    </div>
  );
};

const AttendanceCard = ({ title, value, icon: Icon, color, bg }) => {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h4 className="mt-2 text-2xl font-bold text-gray-800">
          {value ?? 0}
        </h4>
      </div>

      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${bg} ${color}`}>
        <Icon className="text-lg" />
      </div>
    </div>
  );
};

const QuickAction = ({ title, description, icon: Icon, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-xl border border-gray-100 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon className="text-lg" />
      </div>

      <div>
        <p className="text-sm font-bold text-gray-800">{title}</p>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>
    </button>
  );
};

const AdminSummary = () => {
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [resumeHistory, setResumeHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attendanceError, setAttendanceError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchSummary = async () => {
      try {
        setLoading(true);
        setError("");
        setAttendanceError("");

        const token = localStorage.getItem("token");

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [
          summaryResult,
          attendanceResult,
          resumeResult,
        ] = await Promise.allSettled([
          axios.get(`${API}/dashboard/summary`, { headers }),

          axios.get(`${API}/attendance`, {
            headers,
            params: { date: getToday() },
          }),

          axios.get(`${API}/resume-analysis/history`, { headers }),
        ]);
        if (resumeResult.status === "fulfilled") {
          setResumeHistory(resumeResult.value.data.history || []);
        } else {
          setResumeHistory([]);
          console.error(
            "Resume History Error:",
            resumeResult.reason
          );
        }
        if (!isMounted) return;

        if (summaryResult.status === "rejected") {
          throw summaryResult.reason;
        }

        setSummary(summaryResult.value.data);

        if (attendanceResult.status === "fulfilled") {
          setAttendance(
            attendanceResult.value.data.attendance || []
          );
        } else {
          setAttendance([]);
          setAttendanceError(
            attendanceResult.reason.response?.data?.error ||
            "Today's attendance could not be loaded."
          );
        }
      } catch (err) {
        console.error("Dashboard Summary Error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.error ||
            err.response?.data?.message ||
            "Unable to load dashboard data. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSummary();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const formatSalary = (amount) => {
    const value = Number(amount || 0);

    if (Number.isNaN(value)) {
      return amount || "₹0";
    }

    return `₹${value.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  };

  const leaveSummary = summary?.leaveSummary || {};
  const totalResumes = resumeHistory.length;

  const averageResumeScore =
    totalResumes > 0
      ? Math.round(
        resumeHistory.reduce(
          (total, item) => total + (Number(item.resumeScore) || 0),
          0
        ) / totalResumes
      )
      : 0;

  const highScoringResumes = resumeHistory.filter(
    (item) => Number(item.resumeScore) >= 80
  ).length;

  const attendanceSummary = {
    present: attendance.filter((item) => item.status === "Present").length,
    absent: attendance.filter((item) => item.status === "Absent").length,
    late: attendance.filter((item) => item.status === "Late").length,
    leave: attendance.filter((item) => item.status === "On Leave").length,
  };

  if (loading) {
    return (
      <div className="space-y-7">
        <div>
          <div className="h-7 w-48 animate-pulse rounded-lg bg-gray-200" />
          <div className="mt-2 h-4 w-64 animate-pulse rounded bg-gray-100" />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-2xl border border-gray-100 bg-white"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-24 animate-pulse rounded-xl bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
          <FaChartPie className="text-2xl" />
        </div>

        <h3 className="mt-4 text-lg font-bold text-gray-800">
          Dashboard data unavailable
        </h3>

        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
          {error}
        </p>

        <button
          onClick={() => setRefreshKey((prev) => prev + 1)}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <FaSyncAlt />
          Try Again
        </button>
      </div>
    );
  }

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="space-y-8">

      {/* PAGE HEADING */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-7 w-1 rounded-full bg-blue-600" />
            <h2 className="text-2xl font-bold tracking-tight text-gray-800">
              Dashboard Overview
            </h2>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Here's what's happening in your organization today.
          </p>

          <p className="mt-1 text-xs font-medium text-gray-400">
            <FaCalendarAlt className="mr-1 inline" />
            {today}
          </p>
        </div>

        <button
          onClick={() => setRefreshKey((prev) => prev + 1)}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 shadow-sm transition hover:border-blue-200 hover:text-blue-600"
        >
          <FaSyncAlt />
          Refresh Data
        </button>
      </div>

      {/* ORGANIZATION STATISTICS */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <FaChartPie className="text-blue-600" />
          <h3 className="text-base font-bold text-gray-800">
            Organization Statistics
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Employees"
            value={summary?.totalEmployees ?? 0}
            icon={FaUsers}
            color="text-blue-600"
            bg="bg-blue-50"
            description="Registered employees"
          />

          <StatCard
            title="Total Departments"
            value={summary?.totalDepartments ?? 0}
            icon={FaBuilding}
            color="text-purple-600"
            bg="bg-purple-50"
            description="Available departments"
          />

          <StatCard
            title="Monthly Salary"
            value={formatSalary(summary?.totalSalary)}
            icon={FaMoneyBillWave}
            color="text-emerald-600"
            bg="bg-emerald-50"
            description="Salary summary from records"
          />
        </div>
      </section>


      {/* AI RESUME ANALYTICS */}
      <section>
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <FaFileAlt className="text-blue-600" />
            <h3 className="text-base font-bold text-gray-800">
              AI Resume Analytics
            </h3>
          </div>

          <button
            onClick={() =>
              navigate("/admin-dashboard/ai-resume-analyzer")
            }
            className="text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            View Resume Analyzer →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            title="Total Resumes Analyzed"
            value={totalResumes}
            icon={FaFileAlt}
            color="text-blue-600"
            bg="bg-blue-50"
            description="Saved candidate analyses"
          />

          <StatCard
            title="Average Resume Score"
            value={`${averageResumeScore}/100`}
            icon={FaChartBar}
            color="text-emerald-600"
            bg="bg-emerald-50"
            description="Average AI evaluation score"
          />

          <StatCard
            title="High Scoring Resumes"
            value={highScoringResumes}
            icon={FaUserCheck}
            color="text-purple-600"
            bg="bg-purple-50"
            description="Candidates scoring 80 or above"
          />
        </div>
      </section>


      {/* TODAY'S ATTENDANCE */}
      <section>
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <FaCalendarCheck className="text-blue-600" />
            <h3 className="text-base font-bold text-gray-800">
              Today's Attendance
            </h3>
          </div>

          <button
            onClick={() => navigate("/admin-dashboard/attendance")}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            View Attendance →
          </button>
        </div>

        {attendanceError && (
          <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
            {attendanceError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AttendanceCard
            title="Present"
            value={attendanceSummary.present}
            icon={FaUserCheck}
            color="text-emerald-600"
            bg="bg-emerald-50"
          />

          <AttendanceCard
            title="Absent"
            value={attendanceSummary.absent}
            icon={FaUserTimes}
            color="text-red-600"
            bg="bg-red-50"
          />

          <AttendanceCard
            title="Late Arrivals"
            value={attendanceSummary.late}
            icon={FaClock}
            color="text-orange-600"
            bg="bg-orange-50"
          />

          <AttendanceCard
            title="On Leave"
            value={attendanceSummary.leave}
            icon={FaUmbrellaBeach}
            color="text-purple-600"
            bg="bg-purple-50"
          />
        </div>

        <p className="mt-3 text-xs text-gray-400">
          Counts show employees whose attendance has been marked for today.
          Employees not yet marked are not included.
        </p>
      </section>

      {/* LEAVE STATISTICS */}
      <section>
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <FaCalendarAlt className="text-blue-600" />
            <h3 className="text-base font-bold text-gray-800">
              Leave Management
            </h3>
          </div>

          <span className="text-xs font-medium text-gray-400">
            Leave application summary
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <LeaveCard
            title="Leave Applied"
            value={leaveSummary.appliedFor ?? 0}
            icon={FaFileAlt}
            color="text-blue-600"
            bg="bg-blue-50"
          />

          <LeaveCard
            title="Leave Approved"
            value={leaveSummary.approved ?? 0}
            icon={FaCheckCircle}
            color="text-emerald-600"
            bg="bg-emerald-50"
          />

          <LeaveCard
            title="Leave Pending"
            value={leaveSummary.pending ?? 0}
            icon={FaHourglassHalf}
            color="text-amber-600"
            bg="bg-amber-50"
          />

          <LeaveCard
            title="Leave Rejected"
            value={leaveSummary.rejected ?? 0}
            icon={FaTimesCircle}
            color="text-red-600"
            bg="bg-red-50"
          />
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <FaChartBar className="text-blue-600" />
          <h3 className="text-base font-bold text-gray-800">
            Quick Actions
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <QuickAction
            title="Add Employee"
            description="Register a new employee"
            icon={FaUserPlus}
            onClick={() => navigate("/admin-dashboard/add-employee")}
          />

          <QuickAction
            title="Mark Attendance"
            description="Record today's attendance"
            icon={FaClipboardCheck}
            onClick={() => navigate("/admin-dashboard/attendance/mark")}
          />

          <QuickAction
            title="Attendance Report"
            description="View employee attendance"
            icon={FaFileAlt}
            onClick={() => navigate("/admin-dashboard/attendance/report")}
          />

          <QuickAction
            title="Manage Leave"
            description="Review leave applications"
            icon={FaCalendarAlt}
            onClick={() => navigate("/admin-dashboard/leaves")}
          />
        </div>
      </section>

      {/* FOOTER NOTE */}
      <div className="rounded-xl border border-blue-100 bg-blue-50/70 px-5 py-4">
        <p className="text-sm text-blue-800">
          <span className="font-bold">Dashboard Insight:</span>{" "}
          Organization and leave statistics are loaded from your existing
          system. Today's attendance is fetched from the attendance records.
        </p>
      </div>
    </div>
  );
};

export default AdminSummary;
