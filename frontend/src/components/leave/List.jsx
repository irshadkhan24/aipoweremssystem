
import { API } from "../../utils/api";
import React, { useState, useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/authContext";
import {
  FaSearch,
  FaPlus,
  FaCalendarAlt,
  FaClipboardList,
  FaSyncAlt,
  FaUmbrellaBeach,
} from "react-icons/fa";

const List = () => {
  const [leaves, setLeaves] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { id } = useParams();
  const { user } = useAuth();

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API}/leave/${id}/${user.role}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        setLeaves(response.data.leaves || []);
      } else {
        setError("Unable to load leave records.");
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Something went wrong while loading leave records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role && id) {
      fetchLeaves();
    }
  }, [id, user?.role]);

  const filteredLeaves = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return leaves;

    return leaves.filter((leave) => {
      return [
        leave.leaveType,
        leave.reason,
        leave.status,
      ].some((value) =>
        String(value || "").toLowerCase().includes(query)
      );
    });
  }, [leaves, search]);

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

  const getStatusStyle = (status) => {
    switch (String(status || "").toLowerCase()) {
      case "approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";

      case "rejected":
        return "bg-red-50 text-red-700 border-red-100";

      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-100";

      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const approvedCount = leaves.filter(
    (leave) => String(leave.status).toLowerCase() === "approved"
  ).length;

  const pendingCount = leaves.filter(
    (leave) => String(leave.status).toLowerCase() === "pending"
  ).length;

  const rejectedCount = leaves.filter(
    (leave) => String(leave.status).toLowerCase() === "rejected"
  ).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            LEAVE MANAGEMENT
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Manage Leaves
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and track employee leave applications.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchLeaves}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
          >
            <FaSyncAlt className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          {user?.role === "employee" && (
            <Link
              to="/employee-dashboard/add-leave"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <FaPlus size={13} />
              Add New Leave
            </Link>
          )}
        </div>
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
                Approved
              </p>
              <h2 className="mt-2 text-2xl font-bold text-emerald-600">
                {approvedCount}
              </h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <FaCalendarAlt size={20} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Pending
              </p>
              <h2 className="mt-2 text-2xl font-bold text-amber-600">
                {pendingCount}
              </h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <FaUmbrellaBeach size={20} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Rejected
              </p>
              <h2 className="mt-2 text-2xl font-bold text-red-600">
                {rejectedCount}
              </h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <FaClipboardList size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Leave Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-800">
              Leave Applications
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredLeaves.length} applications found
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leave type, reason..."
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
              onClick={fetchLeaves}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredLeaves.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">S.No.</th>
                  <th className="px-5 py-4 font-semibold">Leave Type</th>
                  <th className="px-5 py-4 font-semibold">From Date</th>
                  <th className="px-5 py-4 font-semibold">To Date</th>
                  <th className="px-5 py-4 font-semibold">Description</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredLeaves.map((leave, index) => (
                  <tr
                    key={leave._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-semibold text-slate-800">
                        {leave.leaveType || "—"}
                      </span>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                      {formatDate(leave.startDate)}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                      {formatDate(leave.endDate)}
                    </td>

                    <td className="max-w-[260px] px-5 py-4 text-slate-600">
                      <p className="line-clamp-2">
                        {leave.reason || "—"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                          leave.status
                        )}`}
                      >
                        {leave.status || "Unknown"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <FaUmbrellaBeach size={25} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-800">
              No Leave Applications Found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {search
                ? "Try searching with another keyword."
                : "Leave applications will appear here once submitted."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default List;
