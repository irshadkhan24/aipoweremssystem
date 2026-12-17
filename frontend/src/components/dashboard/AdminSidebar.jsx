
import React from "react";
import { NavLink } from "react-router-dom";
import {
  FaBuilding,
  FaTachometerAlt,
  FaUsers,
  FaCalendarAlt,
  FaMoneyBillWave,
  FaCogs,
  FaBriefcase,
  FaChevronRight,
  FaClipboardCheck,
  FaFileAlt,
} from "react-icons/fa";

const AdminSidebar = () => {
  const menuItems = [
    {
      title: "MAIN MENU",
      items: [
        {
          name: "Dashboard",
          path: "/admin-dashboard",
          icon: FaTachometerAlt,
          end: true,
        },
        {
          name: "Employees",
          path: "/admin-dashboard/employees",
          icon: FaUsers,
        },
        {
          name: "Departments",
          path: "/admin-dashboard/departments",
          icon: FaBuilding,
          end: true,
        },
      ],
    },
    {
      title: "MANAGEMENT",
      items: [
        {
          name: "Attendance",
          path: "/admin-dashboard/attendance",
          icon: FaClipboardCheck,
          end: true,
        },
        {
          name: "Leave Management",
          path: "/admin-dashboard/leaves",
          icon: FaCalendarAlt,
        },
        {
          name: "Salary & Payroll",
          path: "/admin-dashboard/salary/add",
          icon: FaMoneyBillWave,
        },
      ],
    },
    {
      title: "AI TOOLS",
      items: [
        {
          name: "AI Resume Analyzer",
          path: "/admin-dashboard/ai-resume-analyzer",
          icon: FaFileAlt,
        },
      ],
    },
  ];

  const linkClasses = ({ isActive }) =>
    `group flex items-center justify-between w-full px-4 py-3 rounded-xl transition-all duration-200 ${
      isActive
        ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
        : "text-slate-400 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col overflow-y-auto border-r border-slate-800 bg-[#0B1630] text-white">

      {/* BRAND */}
      <div className="flex h-20 shrink-0 items-center gap-3 border-b border-slate-800 px-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-900/40">
          <FaBriefcase className="text-xl text-white" />
        </div>

        <div>
          <h2 className="text-lg font-bold tracking-wide text-white">
            Employee MS
          </h2>
          <p className="mt-0.5 text-[10px] font-semibold tracking-[2px] text-blue-400">
            HR MANAGEMENT
          </p>
        </div>
      </div>

      {/* WORKSPACE */}
      <div className="px-5 pt-7 pb-3">
        <p className="text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
          Workspace
        </p>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-7 px-4 pb-6">
        {menuItems.map((section) => (
          <div key={section.title}>
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.8px] text-slate-500">
              {section.title}
            </p>

            <div className="space-y-1.5">
              {section.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    className={linkClasses}
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex items-center gap-3">
                          <Icon
                            className={`text-[17px] transition-colors ${
                              isActive
                                ? "text-white"
                                : "text-slate-400 group-hover:text-blue-400"
                            }`}
                          />

                          <span className="text-[13px] font-medium">
                            {item.name}
                          </span>
                        </div>

                        <FaChevronRight
                          className={`text-[10px] transition-all ${
                            isActive
                              ? "translate-x-0 text-white opacity-100"
                              : "-translate-x-1 text-slate-500 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                          }`}
                        />
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}

        {/* SETTINGS */}
        <div>
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.8px] text-slate-500">
            Preferences
          </p>

          <NavLink
            to="/admin-dashboard/setting"
            className={({ isActive }) =>
              `group flex w-full items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <FaCogs className="text-[17px]" />
            <span className="text-[13px] font-medium">Settings</span>
          </NavLink>
        </div>
      </nav>

      {/* FOOTER */}
      <div className="shrink-0 border-t border-slate-800 p-5">
        <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-3">
          <p className="text-xs font-semibold text-slate-300">
            Employee Management
          </p>
          <p className="mt-1 text-[10px] text-slate-500">
            Admin Workspace
          </p>
          <div className="mt-3 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-green-400"></span>
            <span className="text-[10px] font-medium text-green-400">
              System Workspace
            </span>
          </div>
        </div>

        <p className="mt-4 text-center text-[10px] text-slate-600">
          Employee MS © 2026
        </p>
      </div>
    </aside>
  );
};

export default AdminSidebar;
