
import { API } from "../../utils/api";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../context/authContext";

import {
  FaBell,
  FaSearch,
  FaSignOutAlt,
  FaUserCircle,
  FaCheckDouble,
  FaTimes,
} from "react-icons/fa";

const API_URL = `${API}/notifications`;

const Navbar = () => {
  const { user, logout } = useAuth();

  const isAdmin = ["admin", "administrator"].includes(
  user?.role?.toLowerCase()
);

const dashboardTitle = isAdmin
  ? "Admin Dashboard"
  : "Employee Dashboard";

const dashboardSubtitle = isAdmin
  ? "Manage your organization and workforce"
  : "Manage your profile, leaves and salary";

const roleLabel = isAdmin ? "Administrator" : "Employee";

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // Fetch notifications
  const fetchNotifications = async () => {
    const token = localStorage.getItem("token");

    if (!token) return;

    try {
      setNotificationLoading(true);
      setNotificationError("");

      const response = await axios.get(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        setNotifications(response.data.notifications || []);
      }
    } catch (error) {
      console.error(
        "Notification Error:",
        error.response?.data?.error || error.message
      );

      setNotificationError(
        error.response?.data?.error || "Unable to load notifications."
      );
    } finally {
      setNotificationLoading(false);
    }
  };

  // Load notifications after user authentication
  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  // Open notification dropdown
  const toggleNotifications = () => {
    const nextState = !showNotifications;
    setShowNotifications(nextState);

    if (nextState) {
      fetchNotifications();
    }
  };

  // Mark single notification as read
  const markAsRead = async (id) => {
    const token = localStorage.getItem("token");

    try {
      const response = await axios.put(
        `${API_URL}/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setNotifications((previous) =>
          previous.map((item) =>
            item._id === id ? { ...item, isRead: true } : item
          )
        );
      }
    } catch (error) {
      console.error(
        "Mark as read failed:",
        error.response?.data?.error || error.message
      );
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await axios.put(
        `${API_URL}/mark-all-read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setNotifications((previous) =>
          previous.map((item) => ({ ...item, isRead: true }))
        );
      }
    } catch (error) {
      console.error(
        "Mark all as read failed:",
        error.response?.data?.error || error.message
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <header className="flex h-[76px] w-full items-center justify-between border-b border-gray-200 bg-white px-5 sm:px-8">

      {/* LEFT SECTION */}
      <div className="flex items-center gap-3">
        <div>
         <h1 className="text-lg font-bold tracking-tight text-gray-800 sm:text-xl">
  {dashboardTitle}
</h1>

<p className="hidden text-xs text-gray-400 sm:block">
  {dashboardSubtitle}
</p>
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className="flex items-center gap-3 sm:gap-5">

        {/* SEARCH ICON */}
        <button
          type="button"
          aria-label="Search"
          className="hidden h-10 w-10 items-center justify-center rounded-xl text-gray-500 transition hover:bg-gray-100 hover:text-blue-600 sm:flex"
        >
          <FaSearch />
        </button>

        {/* NOTIFICATION SECTION */}
        <div className="relative">

          <button
            type="button"
            onClick={toggleNotifications}
            aria-label="Notifications"
            aria-expanded={showNotifications}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 transition hover:bg-gray-100 hover:text-blue-600"
          >
            <FaBell className="text-lg" />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* NOTIFICATION DROPDOWN */}
          {showNotifications && (
            <div className="absolute right-0 top-14 z-50 w-[340px] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl sm:w-[390px]">

              {/* DROPDOWN HEADER */}
              <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4">
                <div>
                  <h3 className="font-bold text-gray-800">
                    Notifications
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <FaCheckDouble />
                      Mark all read
                    </button>
                  )}

                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-gray-400 hover:text-gray-700"
                    aria-label="Close notifications"
                  >
                    <FaTimes />
                  </button>
                </div>
              </div>

              {/* NOTIFICATION LIST */}
              <div className="max-h-[400px] overflow-y-auto">

                {notificationLoading && notifications.length === 0 && (
                  <div className="p-8 text-center text-sm text-gray-400">
                    Loading notifications...
                  </div>
                )}

                {notificationError && (
                  <div className="p-5 text-center text-sm text-red-500">
                    {notificationError}
                    <button
                      onClick={fetchNotifications}
                      className="mt-2 block w-full font-semibold text-blue-600"
                    >
                      Try again
                    </button>
                  </div>
                )}

                {!notificationLoading &&
                  !notificationError &&
                  notifications.length === 0 && (
                    <div className="p-8 text-center">
                      <FaBell className="mx-auto mb-3 text-3xl text-gray-300" />
                      <p className="text-sm font-semibold text-gray-600">
                        No notifications yet
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        New updates will appear here.
                      </p>
                    </div>
                  )}

                {notifications.map((item) => (
                  <div
                    key={item._id}
                    className={`border-b border-gray-100 px-4 py-4 transition hover:bg-gray-50 ${
                      !item.isRead ? "bg-blue-50/60" : "bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-3">

                      <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                        <FaBell />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-bold text-gray-800">
                            {item.title}
                          </p>

                          {!item.isRead && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600"></span>
                          )}
                        </div>

                        <p className="mt-1 text-sm leading-5 text-gray-600">
                          {item.message}
                        </p>

                        <p className="mt-2 text-[11px] text-gray-400">
                          {formatDate(item.createdAt)}
                        </p>

                        {!item.isRead && (
                          <button
                            onClick={() => markAsRead(item._id)}
                            className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-800"
                          >
                            Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* FOOTER */}
              <div className="border-t border-gray-100 px-4 py-3 text-center">
                <button
                  onClick={fetchNotifications}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  Refresh notifications
                </button>
              </div>

            </div>
          )}
        </div>

        {/* DIVIDER */}
        <div className="hidden h-9 w-px bg-gray-200 sm:block"></div>

        {/* USER PROFILE */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <FaUserCircle className="text-2xl" />
          </div>

          <div className="hidden sm:block">
            <p className="max-w-[150px] truncate text-sm font-semibold text-gray-800">
              {user?.name || "Admin"}
            </p>

            <p className="text-xs text-gray-400">
  {roleLabel}
</p>
          </div>
        </div>

        {/* LOGOUT BUTTON */}
        <button
          type="button"
          onClick={logout}
          className="flex h-10 items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
          title="Logout"
        >
          <FaSignOutAlt />
          <span className="hidden sm:inline">Logout</span>
        </button>

      </div>
    </header>
  );
};

export default Navbar;
