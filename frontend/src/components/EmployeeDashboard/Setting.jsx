
import { API } from "../../utils/api";
import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/authContext";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  KeyRound,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

const Setting = () => {
  const { user } = useAuth();

  const [setting, setSetting] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSetting((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!user?._id) {
      setError("User information not available. Please login again.");
      return;
    }

    if (setting.newPassword !== setting.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (setting.oldPassword === setting.newPassword) {
      setError("New password must be different from old password.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.put(
        `${API}/setting/change-password`,
        {
          userId: user._id,
          oldPassword: setting.oldPassword,
          newPassword: setting.newPassword,
          confirmPassword: setting.confirmPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        setSuccess("Your password has been changed successfully!");

        setSetting({
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        setError(response.data.error || "Unable to change password.");
      }
    } catch (error) {
      setError(
        error.response?.data?.error ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const PasswordField = ({
    label,
    name,
    placeholder,
    show,
    toggleShow,
    value,
  }) => (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-gray-700"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          id={name}
          type={show ? "text" : "password"}
          name={name}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          autoComplete="new-password"
          required
          className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-11 pr-12 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
        />

        <button
          type="button"
          onClick={toggleShow}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-blue-600"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl">

      {/* PAGE HEADER */}
      <div className="mb-7">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
          Account Settings
        </p>

        <h1 className="text-2xl font-bold text-[#14213D] sm:text-3xl">
          Security & Password
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your account security and update your password.
        </p>
      </div>

      {/* MAIN CARD */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* CARD HEADER */}
        <div className="flex items-center gap-4 border-b border-gray-100 p-6 sm:p-8">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <KeyRound size={27} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Change Password
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Update your password to keep your account secure.
            </p>
          </div>
        </div>

        {/* FORM */}
        <div className="p-6 sm:p-8">

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
            >
              <CheckCircle size={19} className="mt-0.5 shrink-0" />
              <p>{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <PasswordField
              label="Current Password"
              name="oldPassword"
              placeholder="Enter current password"
              show={showOld}
              toggleShow={() => setShowOld(!showOld)}
              value={setting.oldPassword}
            />

            <div className="border-t border-gray-100 pt-6">
              <PasswordField
                label="New Password"
                name="newPassword"
                placeholder="Enter new password"
                show={showNew}
                toggleShow={() => setShowNew(!showNew)}
                value={setting.newPassword}
              />
            </div>

            <PasswordField
              label="Confirm New Password"
              name="confirmPassword"
              placeholder="Re-enter new password"
              show={showConfirm}
              toggleShow={() => setShowConfirm(!showConfirm)}
              value={setting.confirmPassword}
            />

            {/* SECURITY INFO */}
            <div className="flex items-start gap-3 rounded-xl bg-blue-50 p-4">
              <ShieldCheck
                size={21}
                className="mt-0.5 shrink-0 text-blue-600"
              />

              <div>
                <p className="text-sm font-semibold text-blue-900">
                  Account Security
                </p>
                <p className="mt-1 text-xs leading-5 text-blue-700">
                  Keep your password private and avoid sharing your
                  login credentials with anyone.
                </p>
              </div>
            </div>

            {/* SUBMIT */}
            <div className="flex flex-col gap-3 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setSetting({
                    oldPassword: "",
                    newPassword: "",
                    confirmPassword: "",
                  });
                  setError("");
                  setSuccess("");
                }}
                className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
              >
                Clear Fields
              </button>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LockKeyhole size={17} />
                {loading ? "Updating..." : "Update Password"}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default Setting;
