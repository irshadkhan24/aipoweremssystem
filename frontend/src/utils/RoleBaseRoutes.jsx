
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import { FiShield, FiLock } from "react-icons/fi";

const RoleBaseRoutes = ({ children, requiredRole = [] }) => {
  const { user, loading } = useAuth();

  // Authentication loading
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] px-4">
        <div className="w-full max-w-sm rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
            <FiShield className="text-2xl text-blue-600" />
          </div>

          <div className="mx-auto mb-5 h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

          <h2 className="text-lg font-bold text-gray-900">
            Verifying Access
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Please wait while we verify your permissions.
          </p>
        </div>
      </div>
    );
  }

  // Redirect unauthenticated users
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check user role
  if (!requiredRole.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default RoleBaseRoutes;
