
import React from "react";
import {
  UserRound,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../context/authContext";

const SummaryCard = () => {
  const { user } = useAuth();

  const firstName =
    user?.name?.trim()?.split(" ")[0] || "Employee";

  return (
    <section className="mb-7">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#102348] via-[#17468A] to-[#2563EB] p-6 shadow-xl shadow-blue-900/10 sm:p-8 lg:p-9">

        {/* Background Decorations */}
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[45px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-36 right-1/3 h-72 w-72 rounded-full border-[40px] border-white/[0.05]" />
        <div className="pointer-events-none absolute right-1/4 top-10 h-24 w-24 rounded-full bg-blue-400/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">

          {/* Welcome Content */}
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
              <Sparkles size={14} className="text-blue-200" />
              <span className="text-[11px] font-semibold tracking-[1.8px] text-blue-100">
                EMPLOYEE WORKSPACE
              </span>
            </div>

            <h2 className="text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-4xl">
              Welcome Back, {firstName}!
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
              Your employee portal is ready. Manage your profile,
              track leave requests and access your salary details
              with everything organized in one place.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-blue-100">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} />
                <span>Secure Workspace</span>
              </div>

              <span className="h-1 w-1 rounded-full bg-blue-200/70" />

              <span>Employee Management System</span>
            </div>
          </div>

          {/* User Profile Card */}
          <div className="flex min-w-0 items-center gap-4 self-start rounded-2xl border border-white/20 bg-white/10 p-4 shadow-lg backdrop-blur-md sm:px-5 sm:py-4 lg:min-w-[250px] lg:self-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-blue-700 shadow-md">
              <UserRound size={27} strokeWidth={2} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-blue-100">
                Logged in as
              </p>

              <p className="mt-1 truncate text-base font-bold text-white">
                {user?.name || "Employee"}
              </p>

              <div className="mt-2 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-[11px] text-blue-100">
                  Account Active
                </span>
              </div>
            </div>

            <ArrowUpRight
              size={20}
              className="shrink-0 text-blue-100"
            />
          </div>

        </div>
      </div>
    </section>
  );
};

export default SummaryCard;
