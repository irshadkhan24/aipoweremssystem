
import { API } from "../../utils/api";
import React, { useEffect, useMemo, useState } from "react";
import DataTable from "react-data-table-component";
import axios from "axios";
import { columns, LeaveButtons } from "../../utils/LeaveHelper";
import {
  FaSearch,
  FaSyncAlt,
  FaClipboardList,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaFilter,
} from "react-icons/fa";

const Table = () => {
  const [leaves, setLeaves] = useState([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API}/leave`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        const data = (response.data.leaves || []).map((leave, index) => {
          const start = new Date(leave.startDate);
          const end = new Date(leave.endDate);

          const daysDiff =
            !Number.isNaN(start.getTime()) &&
            !Number.isNaN(end.getTime())
              ? Math.max(
                  0,
                  Math.round(
                    (new Date(end.toDateString()) -
                      new Date(start.toDateString())) /
                      (1000 * 60 * 60 * 24)
                  ) + 1
                )
              : 0;

          return {
            _id: leave._id,
            sno: index + 1,
            employeeId:
              leave.employeeId?.employeeId || "—",
            name: leave.employeeId?.userId?.name || "—",
            leaveType: leave.leaveType || "—",
            department:
              leave.employeeId?.department?.dep_name || "—",
            days: daysDiff,
            status: leave.status || "Unknown",
            action: <LeaveButtons Id={leave._id} />,
          };
        });

        setLeaves(data);
      } else {
        setError("Unable to load leave applications.");
      }
    } catch (error) {
      setError(
        error.response?.data?.error ||
          error.response?.data?.message ||
          "Something went wrong while loading leave applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const filteredLeaves = useMemo(() => {
    return leaves.filter((leave) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        !query ||
        leave.employeeId.toLowerCase().includes(query) ||
        leave.name.toLowerCase().includes(query) ||
        leave.department.toLowerCase().includes(query);

      const matchesStatus =
        activeFilter === "All" ||
        leave.status.toLowerCase() === activeFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [leaves, search, activeFilter]);

  const pendingCount = leaves.filter(
    (leave) => leave.status.toLowerCase() === "pending"
  ).length;

  const approvedCount = leaves.filter(
    (leave) => leave.status.toLowerCase() === "approved"
  ).length;

  const rejectedCount = leaves.filter(
    (leave) => leave.status.toLowerCase() === "rejected"
  ).length;

  const filterOptions = [
    { label: "All", count: leaves.length },
    { label: "Pending", count: pendingCount },
    { label: "Approved", count: approvedCount },
    { label: "Rejected", count: rejectedCount },
  ];

  const customStyles = {
    table: {
      style: {
        backgroundColor: "#ffffff",
      },
    },
    headRow: {
      style: {
        minHeight: "56px",
        backgroundColor: "#F8FAFC",
        borderBottom: "1px solid #E2E8F0",
      },
    },
    headCells: {
      style: {
        color: "#64748B",
        fontSize: "12px",
        fontWeight: "700",
        textTransform: "uppercase",
        paddingLeft: "20px",
        paddingRight: "20px",
      },
    },
    rows: {
      style: {
        minHeight: "68px",
        backgroundColor: "#ffffff",
        borderBottom: "1px solid #F1F5F9",
        "&:hover": {
          backgroundColor: "#F8FAFC",
          cursor: "default",
        },
      },
    },
    cells: {
      style: {
        paddingLeft: "20px",
        paddingRight: "20px",
        color: "#475569",
        fontSize: "13px",
      },
    },
    pagination: {
      style: {
        borderTop: "1px solid #F1F5F9",
        color: "#64748B",
        minHeight: "60px",
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            HUMAN RESOURCE MANAGEMENT
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Leave Applications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review, monitor and manage employee leave requests.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchLeaves}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
        >
          <FaSyncAlt className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Applications
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-800">
                {leaves.length}
              </h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FaClipboardList size={20} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Pending Requests
              </p>
              <h2 className="mt-2 text-2xl font-bold text-amber-600">
                {pendingCount}
              </h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <FaClock size={20} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Approved Requests
              </p>
              <h2 className="mt-2 text-2xl font-bold text-emerald-600">
                {approvedCount}
              </h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FaCheckCircle size={20} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Rejected Requests
              </p>
              <h2 className="mt-2 text-2xl font-bold text-red-600">
                {rejectedCount}
              </h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <FaTimesCircle size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-bold text-slate-800">
                All Leave Requests
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredLeaves.length} applications found
              </p>
            </div>

            <div className="relative w-full lg:max-w-sm">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, employee or department..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Status Filters */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
              <FaFilter size={12} />
              Filter:
            </span>

            {filterOptions.map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => setActiveFilter(option.label)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  activeFilter === option.label
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {option.label}
                <span className="ml-2 opacity-75">
                  {option.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Data Table */}
        {error ? (
          <div className="p-10 text-center">
            <p className="font-medium text-red-600">{error}</p>
            <button
              onClick={fetchLeaves}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="p-2 sm:p-4">
            <DataTable
              columns={columns}
              data={filteredLeaves}
              customStyles={customStyles}
              progressPending={loading}
              pagination
              paginationPerPage={10}
              paginationRowsPerPageOptions={[10, 15, 25, 50]}
              highlightOnHover
              responsive
              persistTableHead
              noDataComponent={
                <div className="py-12 text-center">
                  <FaClipboardList className="mx-auto text-3xl text-slate-300" />
                  <p className="mt-3 font-semibold text-slate-700">
                    No Leave Applications Found
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Try changing your search or status filter.
                  </p>
                </div>
              }
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Table;
