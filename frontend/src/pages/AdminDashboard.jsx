
import React from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/dashboard/AdminSidebar";
import Navbar from "../components/dashboard/Navbar";

const AdminDashboard = () => {
  return (
    <div className="min-h-screen bg-[#F5F7FB]">

      {/* SIDEBAR */}
      <AdminSidebar />

      {/* MAIN CONTENT AREA */}
      <div className="ml-64 flex min-h-screen min-w-0 flex-col">

        {/* TOP NAVBAR */}
        <div className="sticky top-0 z-30">
          <Navbar />
        </div>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
};

export default AdminDashboard;
