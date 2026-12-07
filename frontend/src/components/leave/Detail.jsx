
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaUser,
  FaBuilding,
  FaIdBadge,
  FaClipboardList,
  FaClock,
} from "react-icons/fa";

const Detail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [leave, setLeave] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchLeave = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `http://localhost:5000/api/leave/detail/${id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success) {
          setLeave(response.data.leave);
        } else {
          setError("Unable to load leave details.");
        }
      } catch (error) {
        setError(
          error.response?.data?.error ||
            error.response?.data?.message ||
            "Something went wrong while loading leave details."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchLeave();
  }, [id]);

  const changeStatus = async (leaveId, status) => {
    try {
      setUpdating(true);
      setError("");

      const response = await axios.put(
        `http://localhost:5000/api/leave/${leaveId}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        setLeave((prev) => ({
          ...prev,
          status,
        }));

        navigate("/admin-dashboard/leaves");
      } else {
        setError("Unable to update leave status.");
      }
    } catch (error) {
      setError(
        error.response?.data?.error ||
          error.response?.data?.message ||
          "Something went wrong while updating leave status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "—"
      : parsedDate.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        });
  };

  const getStatusStyle = (status) => {
    switch (String(status || "").toLowerCase()) {
      case "approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";

      case "rejected":
        return "bg-red-50 text-red-700 border-red-200";

      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200";

      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const employee = leave?.employeeId;
  const employeeUser = employee?.userId;
  const department = employee?.department;

  const startDate = leave?.startDate
    ? new Date(leave.startDate)
    : null;

  const endDate = leave?.endDate
    ? new Date(leave.endDate)
    : null;

  const totalDays =
    startDate && endDate &&
    !Number.isNaN(startDate.getTime()) &&
    !Number.isNaN(endDate.getTime())
      ? Math.max(
          0,
          Math.round(
            (new Date(endDate.toDateString()) -
              new Date(startDate.toDateString())) /
              (1000 * 60 * 60 * 24)
          ) + 1
        )
      : 0;

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (error && !leave) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-10 text-center shadow-sm">
        <p className="font-medium text-red-600">{error}</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  if (!leave) return null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            LEAVE MANAGEMENT
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Leave Details
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review employee leave application and update its status.
          </p>
        </div>

        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
        >
          <FaArrowLeft size={12} />
          Back
        </button>
      </div>

      {/* Status Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">Application Status</p>
          <span
            className={`mt-2 inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-semibold capitalize ${getStatusStyle(
              leave.status
            )}`}
          >
            {leave.status || "Unknown"}
          </span>
        </div>

        <div className="flex items-center gap-3 text-sm text-slate-500">
          <FaClock className="text-blue-500" />
          <span>
            {totalDays} {totalDays === 1 ? "Day" : "Days"} Requested
          </span>
        </div>
      </div>

      {/* Employee Information */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-bold text-slate-800">
            Employee Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Details of the employee who submitted this application.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-[220px_1fr]">
          {/* Profile Image */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50 p-5">
            {employeeUser?.profileImage ? (
              <img
                src={`http://localhost:5000/${employeeUser.profileImage}`}
                alt="Employee Profile"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="h-36 w-36 rounded-full border-4 border-white object-cover shadow-md"
              />
            ) : (
              <div className="flex h-36 w-36 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <FaUser size={55} />
              </div>
            )}

            <h3 className="mt-4 text-center font-bold text-slate-800">
              {employeeUser?.name || "Employee"}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {employee?.designation || "Employee"}
            </p>
          </div>

          {/* Employee Details */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
                <FaIdBadge />
                Employee ID
              </div>
              <p className="mt-2 font-semibold text-slate-800">
                {employee?.employeeId || "—"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
                <FaBuilding />
                Department
              </div>
              <p className="mt-2 font-semibold text-slate-800">
                {department?.dep_name || "—"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-100 p-4 sm:col-span-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
                <FaUser />
                Employee Name
              </div>
              <p className="mt-2 font-semibold text-slate-800">
                {employeeUser?.name || "—"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Leave Information */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-bold text-slate-800">
            Leave Application Details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Requested leave type, dates and reason.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-400">
              Leave Type
            </p>
            <p className="mt-2 font-semibold text-slate-800">
              {leave.leaveType || "—"}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-400">
              Total Duration
            </p>
            <p className="mt-2 font-semibold text-slate-800">
              {totalDays} {totalDays === 1 ? "Day" : "Days"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 p-4">
            <p className="text-xs font-semibold uppercase text-slate-400">
              From Date
            </p>
            <p className="mt-2 flex items-center gap-2 font-semibold text-slate-800">
              <FaCalendarAlt className="text-blue-500" />
              {formatDate(leave.startDate)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 p-4">
            <p className="text-xs font-semibold uppercase text-slate-400">
              To Date
            </p>
            <p className="mt-2 flex items-center gap-2 font-semibold text-slate-800">
              <FaCalendarAlt className="text-blue-500" />
              {formatDate(leave.endDate)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 p-4 sm:col-span-2">
            <p className="text-xs font-semibold uppercase text-slate-400">
              Reason for Leave
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">
              {leave.reason || "No reason provided."}
            </p>
          </div>
        </div>
      </div>

      {/* Approval Actions */}
      {leave.status === "Pending" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="font-bold text-slate-800">
              Application Decision
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review the application before updating its status.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => changeStatus(leave._id, "Approved")}
              disabled={updating}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaCheckCircle />
              {updating ? "Updating..." : "Approve Leave"}
            </button>

            <button
              onClick={() => changeStatus(leave._id, "Rejected")}
              disabled={updating}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaTimesCircle />
              {updating ? "Updating..." : "Reject Leave"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Detail;
