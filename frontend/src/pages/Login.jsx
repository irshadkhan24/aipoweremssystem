
import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/authContext";
import { useNavigate } from "react-router-dom";
import { API } from "../utils/api";

import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Users,
  ShieldCheck,
  ArrowRight,
  BriefcaseBusiness,
} from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(`${API}/auth/login`, {
        email,
        password,
      });

      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        login(response.data.user);

        if (response.data.user.role === "admin") {
          navigate("/admin-dashboard");
        } else {
          navigate("/employee-dashboard");
        }
      } else {
        setError(response.data.error || "Invalid login credentials");
      }
    } catch (error) {
      if (error.response) {
        setError(
          error.response.data?.error || "Invalid email or password"
        );
      } else {
        setError("Unable to connect to server. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-[0_20px_70px_rgba(15,23,42,0.10)]">
        <div className="grid min-h-[650px] lg:grid-cols-2">

          {/* LEFT PANEL */}
          <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0B1630] p-10 text-white lg:flex xl:p-14">
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[45px] border-blue-500/10" />
            <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border-[55px] border-blue-400/10" />

            <div className="relative z-10">
              <div className="mb-12 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-900/40">
                  <BriefcaseBusiness size={25} />
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-wide">
                    Employee MS
                  </h1>
                  <p className="text-xs tracking-[3px] text-blue-300">
                    HR MANAGEMENT SYSTEM
                  </p>
                </div>
              </div>

              <p className="mb-5 text-sm font-semibold uppercase tracking-[3px] text-blue-400">
                Welcome to Employee MS
              </p>

              <h2 className="max-w-md text-4xl font-bold leading-tight xl:text-5xl">
                Manage your workforce with confidence.
              </h2>

              <p className="mt-6 max-w-md text-base leading-7 text-slate-300">
                A smarter way to manage employees, departments, salary
                and leave operations — all in one place.
              </p>

              <div className="mt-12 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                    <Users size={21} className="text-blue-300" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Employee Management</h3>
                    <p className="text-sm text-slate-400">
                      Organize your employee records.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
                    <ShieldCheck size={21} className="text-blue-300" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Secure Access</h3>
                    <p className="text-sm text-slate-400">
                      Role-based admin and employee login.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <p className="relative z-10 text-sm text-slate-400">
              © {new Date().getFullYear()} Employee MS. All rights reserved.
            </p>
          </div>

          {/* RIGHT PANEL */}
          <div className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
            <div className="w-full max-w-md">

              <div className="mb-9 lg:hidden">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <BriefcaseBusiness size={25} />
                </div>
                <h1 className="mt-3 text-xl font-bold text-[#0B1630]">
                  Employee MS
                </h1>
                <p className="text-xs tracking-widest text-gray-500">
                  HR MANAGEMENT SYSTEM
                </p>
              </div>

              <div className="mb-8">
                <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
                  Account Login
                </p>
                <h2 className="text-3xl font-bold text-[#14213D]">
                  Welcome Back!
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Please enter your credentials to access your account.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">

                {/* EMAIL */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      autoComplete="username"
                      required
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-4 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                    />
                  </div>
                </div>

                {/* PASSWORD */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <Lock
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3.5 pl-12 pr-12 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-blue-600"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>
                </div>

                {/* REMEMBER ME */}
                <div className="flex items-center justify-between gap-3">
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-gray-300 accent-blue-600"
                    />
                    Remember me
                  </label>

                  <span className="text-xs text-gray-400">
                    Forgot password?
                  </span>
                </div>

                {/* LOGIN BUTTON */}
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 hover:shadow-blue-700/30 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Signing in..." : "Sign In"}
                  {!loading && <ArrowRight size={18} />}
                </button>
              </form>

              <div className="mt-8 border-t border-gray-100 pt-6 text-center">
                <p className="text-xs text-gray-400">
                  Secure Employee & HR Management Portal
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
