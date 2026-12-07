
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import { FiShield } from "react-icons/fi";

const PrivateRoutes = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB] px-4">
        <div className="w-full max-w-sm rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
            <FiShield className="text-2xl text-blue-600" />
          </div>

          <div className="mx-auto mb-5 h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

          <h2 className="text-lg font-bold text-gray-900">
            Verifying Authentication
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Please wait while we securely verify your account.
          </p>
        </div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
};

export default PrivateRoutes;
