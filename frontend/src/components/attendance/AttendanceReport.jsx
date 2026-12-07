
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  FaCalendarAlt,
  FaDownload,
  FaFilePdf,
  FaSearch,
  FaUsers,
  FaUserCheck,
  FaUserTimes,
  FaClock,
  FaUmbrellaBeach,
  FaArrowLeft,
  FaEdit,
  FaTimes,
  FaSave,
  FaChartBar,
} from "react-icons/fa";

const API = "http://localhost:5000/api";

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getYesterday = () => {
  const date = new Date();
  date.setDate(date.getDate() - 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getCurrentMonth = () => {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
};

const statusStyles = {
  Present: "bg-green-50 text-green-700",
  Absent: "bg-red-50 text-red-700",
  Late: "bg-orange-50 text-orange-700",
  "On Leave": "bg-blue-50 text-blue-700",
};

const formatTime = (time) => {
  if (!time) return "--";

  const [hours, minutes] = time.split(":");
  const date = new Date();

  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const escapeCSV = (value) => {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
};

const AttendanceReport = () => {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  // Report tabs
  const [activeTab, setActiveTab] = useState("daily");

  // Daily report states
  const [date, setDate] = useState(getToday());
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");

  const [reportData, setReportData] = useState([]);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Monthly report states
  const [month, setMonth] = useState(getCurrentMonth());
  const [monthlySearch, setMonthlySearch] = useState("");
  const [monthlyData, setMonthlyData] = useState([]);
  const [monthlyEmployees, setMonthlyEmployees] = useState(0);
  const [totalWorkingDays, setTotalWorkingDays] = useState(0);
  const [monthlyLoading, setMonthlyLoading] = useState(false);
  const [monthlyError, setMonthlyError] = useState("");

  // Edit attendance states
  const [editRecord, setEditRecord] = useState(null);

  const [editForm, setEditForm] = useState({
    status: "Present",
    checkIn: "",
    checkOut: "",
    remarks: "",
  });

  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch daily attendance report
  useEffect(() => {
    const fetchReport = async () => {
      if (!token) {
        setError("Please login again. Authentication token not found.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [attendanceResponse, employeeResponse] = await Promise.all([
          axios.get(`${API}/attendance`, {
            headers,
            params: { date },
          }),
          axios.get(`${API}/employee`, { headers }),
        ]);

        const attendance = attendanceResponse.data.attendance || [];
        const employees = employeeResponse.data.employees || [];

        const formattedData = attendance.map((record) => {
          const employee = record.employeeId;

          return {
            recordId: record._id,
            id: employee?.employeeId || "N/A",
            name: employee?.userId?.name || "Unknown Employee",
            department: employee?.department?.dep_name || "N/A",
            checkIn: formatTime(record.checkIn),
            checkOut: formatTime(record.checkOut),
            rawCheckIn: record.checkIn || "",
            rawCheckOut: record.checkOut || "",
            remarks: record.remarks || "",
            status: record.status,
          };
        });

        setReportData(formattedData);
        setTotalEmployees(employees.length);
      } catch (err) {
        console.error("Attendance report error:", err);

        setError(
          err.response?.data?.error || "Failed to load attendance report."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [date, token, refreshKey]);

  // Fetch monthly attendance report
  useEffect(() => {
    const fetchMonthlyReport = async () => {
      if (activeTab !== "monthly") return;

      if (!token) {
        setMonthlyError("Please login again. Authentication token not found.");
        return;
      }

      try {
        setMonthlyLoading(true);
        setMonthlyError("");

        const [selectedYear, selectedMonth] = month.split("-");

        const response = await axios.get(
          `${API}/attendance/monthly-report`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            params: {
              month: Number(selectedMonth),
              year: Number(selectedYear),
            },
          }
        );

        setMonthlyData(response.data.report || []);
        setMonthlyEmployees(response.data.totalEmployees || 0);
        setTotalWorkingDays(response.data.totalWorkingDays || 0);
      } catch (err) {
        console.error("Monthly attendance report error:", err);

        setMonthlyError(
          err.response?.data?.error ||
            "Failed to load monthly attendance report."
        );
      } finally {
        setMonthlyLoading(false);
      }
    };

    fetchMonthlyReport();
  }, [activeTab, month, token]);

  // Daily search and status filter
  const filteredData = useMemo(() => {
    return reportData.filter((employee) => {
      const matchesSearch = `${employee.name} ${employee.id} ${employee.department}`
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        status === "All" || employee.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [reportData, search, status]);

  // Daily attendance counts
  const counts = useMemo(
    () => ({
      total: totalEmployees,
      present: reportData.filter((e) => e.status === "Present").length,
      absent: reportData.filter((e) => e.status === "Absent").length,
      late: reportData.filter((e) => e.status === "Late").length,
      leave: reportData.filter((e) => e.status === "On Leave").length,
    }),
    [reportData, totalEmployees]
  );

  // Monthly search
  const filteredMonthlyData = useMemo(() => {
    return monthlyData.filter((employee) => {
      const searchValue = monthlySearch.toLowerCase();

      return `${employee.employeeName} ${employee.employeeCode} ${employee.department}`
        .toLowerCase()
        .includes(searchValue);
    });
  }, [monthlyData, monthlySearch]);

  // Monthly summary
  const monthlyCounts = useMemo(() => {
    const totals = monthlyData.reduce(
      (acc, employee) => {
        acc.present += employee.present || 0;
        acc.absent += employee.absent || 0;
        acc.late += employee.late || 0;
        acc.leave += employee.leave || 0;
        acc.notMarked += employee.notMarked || 0;
        acc.percentage += employee.attendancePercentage || 0;

        return acc;
      },
      {
        present: 0,
        absent: 0,
        late: 0,
        leave: 0,
        notMarked: 0,
        percentage: 0,
      }
    );

    return {
      ...totals,
      averagePercentage:
        monthlyData.length > 0
          ? (totals.percentage / monthlyData.length).toFixed(2)
          : "0.00",
    };
  }, [monthlyData]);

  // Open edit popup
  const handleEdit = (employee) => {
    setEditRecord(employee);

    setEditForm({
      status: employee.status,
      checkIn: employee.rawCheckIn,
      checkOut: employee.rawCheckOut,
      remarks: employee.remarks,
    });

    setSuccessMessage("");
  };

  // Update form fields
  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save attendance changes
  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editRecord || !token) return;

    try {
      setSaving(true);
      setError("");

      const response = await axios.put(
        `${API}/attendance/${editRecord.recordId}`,
        editForm,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setEditRecord(null);

      setSuccessMessage(
        response.data.message || "Attendance updated successfully."
      );

      setRefreshKey((previous) => previous + 1);
    } catch (err) {
      console.error("Attendance update error:", err);

      setError(
        err.response?.data?.error || "Failed to update attendance."
      );
    } finally {
      setSaving(false);
    }
  };

  // Export daily CSV
  const exportDailyCSV = () => {
    if (filteredData.length === 0) {
      alert("No attendance records available to export.");
      return;
    }

    const headers = [
      "Employee ID",
      "Employee Name",
      "Department",
      "Check In",
      "Check Out",
      "Status",
      "Remarks",
    ];

    const rows = filteredData.map((employee) => [
      employee.id,
      employee.name,
      employee.department,
      employee.checkIn,
      employee.checkOut,
      employee.status,
      employee.remarks,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `attendance-report-${date}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  // Export monthly CSV
  const exportMonthlyCSV = () => {
    if (filteredMonthlyData.length === 0) {
      alert("No monthly attendance records available to export.");
      return;
    }

    const headers = [
      "Employee ID",
      "Employee Name",
      "Department",
      "Present",
      "Absent",
      "Late",
      "On Leave",
      "Not Marked",
      "Total Marked",
      "Attendance Percentage",
    ];

    const rows = filteredMonthlyData.map((employee) => [
      employee.employeeCode,
      employee.employeeName,
      employee.department,
      employee.present,
      employee.absent,
      employee.late,
      employee.leave,
      employee.notMarked,
      employee.totalMarked,
      `${employee.attendancePercentage}%`,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `monthly-attendance-report-${month}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  // Common PDF header and footer
const addPDFHeader = (doc, title, subtitle) => {
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(30, 64, 175);
  doc.rect(0, 0, pageWidth, 34, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Employee MS", 14, 14);

  doc.setFontSize(12);
  doc.text(title, 14, 23);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(subtitle, 14, 30);

  doc.setTextColor(40, 40, 40);
};

const addPDFFooter = (doc) => {
  const pageCount = doc.internal.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);

    doc.setDrawColor(220, 220, 220);
    doc.line(14, pageHeight - 15, pageWidth - 14, pageHeight - 15);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);

    doc.text(
      `Generated on: ${new Date().toLocaleString("en-IN")}`,
      14,
      pageHeight - 9
    );

    doc.text(
      `Page ${page} of ${pageCount}`,
      pageWidth - 14,
      pageHeight - 9,
      { align: "right" }
    );
  }
};

// Export Daily Attendance PDF
const exportDailyPDF = () => {
  if (filteredData.length === 0) {
    alert("No attendance records available to export.");
    return;
  }

  const doc = new jsPDF("portrait", "mm", "a4");

  addPDFHeader(
    doc,
    "Daily Attendance Report",
    `Report Date: ${date}`
  );

  const summary = [
    ["Total Employees", counts.total],
    ["Present", counts.present],
    ["Absent", counts.absent],
    ["Late", counts.late],
    ["On Leave", counts.leave],
  ];

  autoTable(doc, {
    startY: 42,
    head: [["Daily Summary", "Count"]],
    body: summary,
    theme: "grid",
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
    },
    columnStyles: {
      1: { halign: "center" },
    },
  });

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 10,
    head: [[
      "Employee ID",
      "Employee Name",
      "Department",
      "Check In",
      "Check Out",
      "Status",
      "Remarks",
    ]],
    body: filteredData.map((employee) => [
      employee.id,
      employee.name,
      employee.department,
      employee.checkIn,
      employee.checkOut,
      employee.status,
      employee.remarks || "-",
    ]),
    theme: "striped",
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [30, 64, 175],
      textColor: 255,
      fontStyle: "bold",
    },
    margin: {
      left: 14,
      right: 14,
      bottom: 20,
    },
  });

  addPDFFooter(doc);
  doc.save(`attendance-report-${date}.pdf`);
};

// Export Monthly Attendance PDF
const exportMonthlyPDF = () => {
  if (filteredMonthlyData.length === 0) {
    alert("No monthly attendance records available to export.");
    return;
  }

  const doc = new jsPDF("landscape", "mm", "a4");

  addPDFHeader(
    doc,
    "Monthly Attendance Report",
    `Report Month: ${month}`
  );

  const summary = [
    ["Total Employees", monthlyEmployees],
    ["Working Days", totalWorkingDays],
    ["Present Days", monthlyCounts.present],
    ["Absent Days", monthlyCounts.absent],
    ["Late Arrivals", monthlyCounts.late],
    ["On Leave", monthlyCounts.leave],
    ["Not Marked Employee-Days", monthlyCounts.notMarked],
    ["Average Attendance", `${monthlyCounts.averagePercentage}%`],
  ];

  autoTable(doc, {
    startY: 42,
    head: [["Monthly Summary", "Value"]],
    body: summary,
    theme: "grid",
    styles: {
      fontSize: 9,
      cellPadding: 2.5,
    },
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
    },
    columnStyles: {
      1: { halign: "center" },
    },
  });

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    head: [[
      "Employee ID",
      "Employee Name",
      "Department",
      "Present",
      "Absent",
      "Late",
      "Leave",
      "Not Marked",
      "Total Marked",
      "Attendance %",
    ]],
    body: filteredMonthlyData.map((employee) => [
      employee.employeeCode,
      employee.employeeName,
      employee.department,
      employee.present,
      employee.absent,
      employee.late,
      employee.leave,
      employee.notMarked,
      employee.totalMarked,
      `${employee.attendancePercentage}%`,
    ]),
    theme: "striped",
    styles: {
      fontSize: 8,
      cellPadding: 3,
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: [30, 64, 175],
      textColor: 255,
      fontStyle: "bold",
    },
    margin: {
      left: 14,
      right: 14,
      bottom: 20,
    },
  });

  addPDFFooter(doc);
  doc.save(`monthly-attendance-report-${month}.pdf`);
};

// Export PDF according to selected tab
const handleExportPDF = () => {
  if (activeTab === "daily") {
    exportDailyPDF();
  } else {
    exportMonthlyPDF();
  }
};

  // Current tab export
  const handleExport = () => {
    if (activeTab === "daily") {
      exportDailyCSV();
    } else {
      exportMonthlyCSV();
    }
  };

  const dailyStatCards = [
    {
      label: "Total Employees",
      value: counts.total,
      icon: FaUsers,
      color: "bg-blue-50 text-blue-600",
      note: "Employees in database",
    },
    {
      label: "Present",
      value: counts.present,
      icon: FaUserCheck,
      color: "bg-green-50 text-green-600",
      note: "Present employees",
    },
    {
      label: "Absent",
      value: counts.absent,
      icon: FaUserTimes,
      color: "bg-red-50 text-red-600",
      note: "Absent employees",
    },
    {
      label: "Late Arrivals",
      value: counts.late,
      icon: FaClock,
      color: "bg-orange-50 text-orange-600",
      note: "Late employees",
    },
    {
      label: "On Leave",
      value: counts.leave,
      icon: FaUmbrellaBeach,
      color: "bg-purple-50 text-purple-600",
      note: "Employees on leave",
    },
  ];

  const monthlyStatCards = [
    {
      label: "Total Employees",
      value: monthlyEmployees,
      icon: FaUsers,
      color: "bg-blue-50 text-blue-600",
      note: "Employees in database",
    },
    {
      label: "Present Days",
      value: monthlyCounts.present,
      icon: FaUserCheck,
      color: "bg-green-50 text-green-600",
      note: "Total present records",
    },
    {
      label: "Absent Days",
      value: monthlyCounts.absent,
      icon: FaUserTimes,
      color: "bg-red-50 text-red-600",
      note: "Total absent records",
    },
    {
      label: "Late Arrivals",
      value: monthlyCounts.late,
      icon: FaClock,
      color: "bg-orange-50 text-orange-600",
      note: "Total late records",
    },
    {
      label: "On Leave",
      value: monthlyCounts.leave,
      icon: FaUmbrellaBeach,
      color: "bg-purple-50 text-purple-600",
      note: "Total leave records",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate("/admin-dashboard/attendance")}
        className="flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-blue-600"
      >
        <FaArrowLeft />
        Back to Attendance
      </button>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Attendance Report
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Review employee attendance records and workforce statistics.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
  <button
    onClick={handleExport}
    disabled={
      activeTab === "daily"
        ? loading || filteredData.length === 0
        : monthlyLoading || filteredMonthlyData.length === 0
    }
    className="flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-white px-5 py-3 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
  >
    <FaDownload />
    Export CSV
  </button>

  <button
    onClick={handleExportPDF}
    disabled={
      activeTab === "daily"
        ? loading || filteredData.length === 0
        : monthlyLoading || filteredMonthlyData.length === 0
    }
    className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
  >
    <FaFilePdf />
    Export PDF
  </button>
</div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {/* Report Tabs */}
      <div className="flex gap-2 rounded-xl border border-gray-100 bg-white p-2 shadow-sm">
        <button
          onClick={() => {
            setActiveTab("daily");
            setSuccessMessage("");
          }}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
            activeTab === "daily"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <FaCalendarAlt />
          Daily Report
        </button>

        <button
          onClick={() => {
            setActiveTab("monthly");
            setSuccessMessage("");
          }}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold transition ${
            activeTab === "monthly"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-50"
          }`}
        >
          <FaChartBar />
          Monthly Report
        </button>
      </div>

      {/* ================= DAILY REPORT ================= */}
      {activeTab === "daily" && (
        <div className="space-y-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Daily Date Filter */}
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <label className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <FaCalendarAlt className="text-blue-600" />
              Report Date
            </label>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 sm:w-72"
              />

              <button
                onClick={() => setDate(getToday())}
                className={`rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  date === getToday()
                    ? "bg-blue-50 text-blue-700"
                    : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                Today
              </button>

              <button
                onClick={() => setDate(getYesterday())}
                className={`rounded-lg px-4 py-3 text-sm font-semibold transition ${
                  date === getYesterday()
                    ? "bg-blue-50 text-blue-700"
                    : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                Yesterday
              </button>
            </div>

            <p className="mt-2 text-xs text-gray-400">
              Select Today, Yesterday or any custom date to view attendance.
            </p>
          </div>

          {/* Daily Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {dailyStatCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.label}
                  className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        {card.label}
                      </p>

                      <h2 className="mt-2 text-3xl font-bold text-gray-800">
                        {loading ? "..." : card.value}
                      </h2>
                    </div>

                    <div className={`rounded-xl p-3 ${card.color}`}>
                      <Icon size={20} />
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-gray-400">{card.note}</p>
                </div>
              );
            })}
          </div>

          {/* Daily Attendance Table */}
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
              <div>
                <h2 className="font-bold text-gray-800">
                  Employee Attendance Records
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Detailed attendance information for selected date.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search employee..."
                    className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
                  />
                </div>

                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-blue-500"
                >
                  <option value="All">All Status</option>
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead>
                  <tr className="border-y border-gray-100 bg-gray-50 text-xs uppercase text-gray-500">
                    <th className="px-4 py-4">Employee</th>
                    <th className="px-4 py-4">Employee ID</th>
                    <th className="px-4 py-4">Department</th>
                    <th className="px-4 py-4">Check In</th>
                    <th className="px-4 py-4">Check Out</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-4 py-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan="7"
                        className="px-4 py-10 text-center text-gray-500"
                      >
                        Loading attendance report...
                      </td>
                    </tr>
                  ) : filteredData.length > 0 ? (
                    filteredData.map((employee) => (
                      <tr
                        key={employee.recordId}
                        className="border-b border-gray-100 transition hover:bg-gray-50"
                      >
                        <td className="px-4 py-4 font-semibold text-gray-800">
                          {employee.name}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {employee.id}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {employee.department}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {employee.checkIn}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {employee.checkOut}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              statusStyles[employee.status] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {employee.status}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <button
                            onClick={() => handleEdit(employee)}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                          >
                            <FaEdit />
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="7"
                        className="px-4 py-10 text-center text-gray-500"
                      >
                        No attendance records found for this date.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 text-xs text-gray-500">
              Showing {filteredData.length} of {reportData.length} marked
              attendance records
            </div>
          </div>
        </div>
      )}

      {/* ================= MONTHLY REPORT ================= */}
      {activeTab === "monthly" && (
        <div className="space-y-6">
          {monthlyError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {monthlyError}
            </div>
          )}

          {/* Monthly Filter */}
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <FaCalendarAlt className="text-blue-600" />
              Select Month
            </label>

            <input
              type="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 sm:w-72"
            />

            <p className="mt-2 text-xs text-gray-400">
              Select a month to view employee-wise attendance summary.
            </p>
          </div>

          {/* Monthly Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {monthlyStatCards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.label}
                  className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        {card.label}
                      </p>

                      <h2 className="mt-2 text-3xl font-bold text-gray-800">
                        {monthlyLoading ? "..." : card.value}
                      </h2>
                    </div>

                    <div className={`rounded-xl p-3 ${card.color}`}>
                      <Icon size={20} />
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-gray-400">{card.note}</p>
                </div>
              );
            })}
          </div>

          {/* Monthly Extra Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Working Days</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {monthlyLoading ? "..." : totalWorkingDays}
              </h2>
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Not Marked Days</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {monthlyLoading ? "..." : monthlyCounts.notMarked}
              </h2>
            </div>

            <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">Average Attendance</p>
              <h2 className="mt-2 text-2xl font-bold text-blue-600">
                {monthlyLoading
                  ? "..."
                  : `${monthlyCounts.averagePercentage}%`}
              </h2>
            </div>
          </div>

          {/* Monthly Employee Table */}
          <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
              <div>
                <h2 className="font-bold text-gray-800">
                  Monthly Employee Attendance
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Employee-wise attendance summary for selected month.
                </p>
              </div>

              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

                <input
                  type="text"
                  value={monthlySearch}
                  onChange={(event) => setMonthlySearch(event.target.value)}
                  placeholder="Search employee..."
                  className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[1150px] text-left text-sm">
                <thead>
                  <tr className="border-y border-gray-100 bg-gray-50 text-xs uppercase text-gray-500">
                    <th className="px-4 py-4">Employee</th>
                    <th className="px-4 py-4">Employee ID</th>
                    <th className="px-4 py-4">Department</th>
                    <th className="px-4 py-4 text-center">Present</th>
                    <th className="px-4 py-4 text-center">Absent</th>
                    <th className="px-4 py-4 text-center">Late</th>
                    <th className="px-4 py-4 text-center">Leave</th>
                    <th className="px-4 py-4 text-center">Not Marked</th>
                    <th className="px-4 py-4 text-center">Attendance %</th>
                  </tr>
                </thead>

                <tbody>
                  {monthlyLoading ? (
                    <tr>
                      <td
                        colSpan="9"
                        className="px-4 py-10 text-center text-gray-500"
                      >
                        Loading monthly attendance report...
                      </td>
                    </tr>
                  ) : filteredMonthlyData.length > 0 ? (
                    filteredMonthlyData.map((employee) => (
                      <tr
                        key={employee.employeeId}
                        className="border-b border-gray-100 transition hover:bg-gray-50"
                      >
                        <td className="px-4 py-4 font-semibold text-gray-800">
                          {employee.employeeName}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {employee.employeeCode}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {employee.department}
                        </td>

                        <td className="px-4 py-4 text-center font-semibold text-green-600">
                          {employee.present}
                        </td>

                        <td className="px-4 py-4 text-center font-semibold text-red-600">
                          {employee.absent}
                        </td>

                        <td className="px-4 py-4 text-center font-semibold text-orange-600">
                          {employee.late}
                        </td>

                        <td className="px-4 py-4 text-center font-semibold text-blue-600">
                          {employee.leave}
                        </td>

                        <td className="px-4 py-4 text-center font-semibold text-gray-600">
                          {employee.notMarked}
                        </td>

                        <td className="px-4 py-4 text-center">
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                              employee.attendancePercentage >= 90
                                ? "bg-green-50 text-green-700"
                                : employee.attendancePercentage >= 75
                                ? "bg-orange-50 text-orange-700"
                                : "bg-red-50 text-red-700"
                            }`}
                          >
                            {employee.attendancePercentage}%
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="9"
                        className="px-4 py-10 text-center text-gray-500"
                      >
                        No employee attendance data found for this month.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 text-xs text-gray-500">
              Showing {filteredMonthlyData.length} of {monthlyData.length} employees
            </div>
          </div>
        </div>
      )}

      {/* Edit Attendance Modal - Daily Report */}
      {editRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Edit Attendance
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {editRecord.name} ({editRecord.id})
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditRecord(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Attendance Status
                </label>

                <select
                  name="status"
                  value={editForm.status}
                  onChange={handleFormChange}
                  required
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Check In
                  </label>

                  <input
                    type="time"
                    name="checkIn"
                    value={editForm.checkIn}
                    onChange={handleFormChange}
                    disabled={
                      editForm.status === "Absent" ||
                      editForm.status === "On Leave"
                    }
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Check Out
                  </label>

                  <input
                    type="time"
                    name="checkOut"
                    value={editForm.checkOut}
                    onChange={handleFormChange}
                    disabled={
                      editForm.status === "Absent" ||
                      editForm.status === "On Leave"
                    }
                    className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Remarks
                </label>

                <textarea
                  name="remarks"
                  value={editForm.remarks}
                  onChange={handleFormChange}
                  rows="3"
                  placeholder="Enter remarks (optional)"
                  className="w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setEditRecord(null)}
                  className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <FaSave />
                  {saving ? "Updating..." : "Update Attendance"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceReport;
