
import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  CalendarDays,
  Wallet,
  Settings,
  Building2,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/authContext";

const Sidebar = () => {
  const { user } = useAuth();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/employee-dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: "My Profile",
      path: `/employee-dashboard/profile/${user?._id}`,
      icon: UserRound,
    },
    {
      name: "My Leaves",
      path: `/employee-dashboard/leaves/${user?._id}`,
      icon: CalendarDays,
    },
    {
      name: "My Salary",
      path: `/employee-dashboard/salary/${user?._id}`,
      icon: Wallet,
    },
    {
      name: "Settings",
      path: "/employee-dashboard/setting",
      icon: Settings,
    },
  ];

  const userName = user?.name || "Employee";
  const initial = userName.charAt(0).toUpperCase();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-[#0B1630] text-white shadow-xl">

      {/* BRAND */}
      <div className="flex h-20 shrink-0 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-900/40">
          <Building2 size={23} />
        </div>

        <div>
          <h2 className="text-lg font-bold tracking-wide">
            Employee MS
          </h2>
          <p className="text-[10px] font-semibold tracking-[2px] text-blue-300">
            EMPLOYEE PORTAL
          </p>
        </div>
      </div>

      {/* USER PROFILE */}
      <div className="mx-4 mt-6 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-base font-bold uppercase shadow-md">
          {initial}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">
            {userName}
          </p>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <p className="text-xs text-slate-400">
              Employee Account
            </p>
          </div>
        </div>
      </div>

      {/* NAVIGATION */}
      <div className="mt-8 flex-1 overflow-y-auto px-4">
        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[2px] text-slate-500">
          Workspace
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-white" />
                    )}

                    <Icon
                      size={19}
                      strokeWidth={isActive ? 2.5 : 1.8}
                      className="shrink-0"
                    />

                    <span className="flex-1">
                      {item.name}
                    </span>

                    <ChevronRight
                      size={15}
                      className={`transition-transform ${
                        isActive
                          ? "translate-x-0 opacity-100"
                          : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-70"
                      }`}
                    />
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* FOOTER */}
      <div className="shrink-0 border-t border-white/10 p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck size={17} className="text-blue-400" />
          <p className="text-xs font-semibold text-slate-300">
            Secure Employee Portal
          </p>
        </div>

        <p className="mt-2 text-[10px] text-slate-500">
          Employee Management System
        </p>
        <p className="mt-1 text-[10px] text-slate-600">
          © {new Date().getFullYear()} Employee MS
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
