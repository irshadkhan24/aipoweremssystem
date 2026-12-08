
import { API } from "../../utils/api";
import React, { useState } from "react";
import { useAuth } from "../../context/authContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FaCalendarAlt,
  FaClipboardList,
  FaArrowLeft,
  FaPaperPlane,
  FaInfoCircle,
} from "react-icons/fa";

const Add = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [leave, setLeave] = useState({
    userId: user?._id,
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setLeave((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const calculateDays = () => {
    if (!leave.startDate || !leave.endDate) return 0;

    const start = new Date(`${leave.startDate}T00:00:00`);
    const end = new Date(`${leave.endDate}T00:00:00`);

    const difference = Math.round(
      (end - start) / (1000 * 60 * 60 * 24)
    );

    return difference >= 0 ? difference + 1 : 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!user?._id) {
      setError("User information not found. Please login again.");
      return;
    }

    if (new Date(leave.endDate) < new Date(leave.startDate)) {
      setError("To Date cannot be earlier than From Date.");
      return;
    }

    if (!leave.reason.trim()) {
      setError("Please enter a reason for your leave.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API}/leave/add`,
        leave,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        navigate(`/employee-dashboard/leaves/${user._id}`);
      } else {
        setError(response.data.error || "Unable to submit leave request.");
      }
    } catch (error) {
      setError(
        error.response?.data?.error ||
          error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const days = calculateDays();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            EMPLOYEE SELF SERVICE
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-800">
            Request for Leave
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Submit your leave application for approval.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
        >
          <FaArrowLeft size={12} />
          Back
        </button>
      </div>

      {/* Information */}
      <div className="flex gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
        <FaInfoCircle className="mt-0.5 shrink-0 text-blue-600" />
        <div>
          <p className="text-sm font-semibold text-blue-900">
            Leave Application Information
          </p>
          <p className="mt-1 text-sm leading-6 text-blue-700">
            Fill in the leave details carefully. Your application will be
            submitted for management approval.
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FaClipboardList size={19} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">
                Leave Details
              </h2>
              <p className="text-sm text-slate-500">
                Enter your leave type and duration.
              </p>
            </div>
          </div>

          <div className="space-y-5 p-6">
            {/* Leave Type */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Leave Type <span className="text-red-500">*</span>
              </label>

              <select
                name="leaveType"
                value={leave.leaveType}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Select Leave Type</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Casual Leave">Casual Leave</option>
                <option value="Annual Leave">Annual Leave</option>
              </select>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-slate-700">
                  From Date <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <input
                    type="date"
                    name="startDate"
                    value={leave.startDate}
                    onChange={handleChange}
                    min={new Date().toLocaleDateString("en-CA")}
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700">
                  To Date <span className="text-red-500">*</span>
                </label>

                <input
                  type="date"
                  name="endDate"
                  value={leave.endDate}
                  onChange={handleChange}
                  min={
                    leave.startDate ||
                    new Date().toLocaleDateString("en-CA")
                  }
                  className={inputClass}
                  required
                />
              </div>
            </div>

            {/* Duration */}
            {days > 0 && (
              <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-blue-600">
                  <FaCalendarAlt />
                </div>
                <div>
                  <p className="text-xs font-medium text-blue-600">
                    Total Leave Duration
                  </p>
                  <p className="font-bold text-blue-900">
                    {days} {days === 1 ? "Day" : "Days"}
                  </p>
                </div>
              </div>
            )}

            {/* Reason */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Reason for Leave <span className="text-red-500">*</span>
              </label>

              <textarea
                name="reason"
                value={leave.reason}
                onChange={handleChange}
                rows={5}
                maxLength={500}
                placeholder="Please explain the reason for your leave..."
                className={`${inputClass} resize-y`}
                required
              />

              <p className="mt-1 text-right text-xs text-slate-400">
                {leave.reason.length}/500 characters
              </p>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Buttons */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaPaperPlane size={14} />
            {loading ? "Submitting..." : "Submit Leave Request"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Add;
