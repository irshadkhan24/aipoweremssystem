
import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/EmployeeDashboard/Sidebar";
import Navbar from "../components/dashboard/Navbar";

const EmployeeDashboard = () => {
  return (
    <div className="min-h-screen bg-[#F5F7FB]">
      <Sidebar />

      <div className="ml-64 flex min-h-screen min-w-0 flex-col">
        <div className="sticky top-0 z-30">
          <Navbar />
        </div>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
