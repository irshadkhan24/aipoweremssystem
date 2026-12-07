
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import DataTable from "react-data-table-component";
import axios from "axios";
import { columns, DepartmentButtons } from "../../../utils/DepartmentHelper";
import {
  Building2,
  Plus,
  Search,
  RefreshCw,
  AlertCircle,
  Layers3,
} from "lucide-react";

const DepartmentList = () => {
  const [departments, setDepartments] = useState([]);
  const [depLoading, setDepLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  const fetchDepartments = useCallback(async () => {
    setDepLoading(true);
    setError("");

    try {
      const response = await axios.get(
        "http://localhost:5000/api/department",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        const data = (response.data.departments || []).map((dep, index) => ({
          _id: dep._id,
          sno: index + 1,
          dep_name: dep.dep_name,
          action: (
            <DepartmentButtons
              Id={dep._id}
              onDepartmentDelete={fetchDepartments}
            />
          ),
        }));

        setDepartments(data);
      } else {
        setError(response.data.error || "Unable to load departments.");
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setDepLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const filteredDepartments = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return departments;

    return departments.filter((dep) =>
      (dep.dep_name || "").toLowerCase().includes(search)
    );
  }, [departments, searchTerm]);

  const customStyles = {
    table: {
      style: {
        backgroundColor: "white",
      },
    },
    headRow: {
      style: {
        backgroundColor: "#F8FAFC",
        borderBottom: "1px solid #E5E7EB",
        minHeight: "54px",
      },
    },
    headCells: {
      style: {
        color: "#64748B",
        fontSize: "11px",
        fontWeight: "700",
        letterSpacing: "0.6px",
        textTransform: "uppercase",
      },
    },
    rows: {
      style: {
        minHeight: "68px",
        fontSize: "13px",
        color: "#334155",
        borderBottom: "1px solid #F1F5F9",
        "&:hover": {
          backgroundColor: "#F8FAFC",
        },
      },
    },
    pagination: {
      style: {
        borderTop: "1px solid #E5E7EB",
        padding: "12px 16px",
      },
    },
  };

  return (
    <div className="w-full space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <span>Admin</span>
            <span>/</span>
            <span className="font-medium text-blue-600">Departments</span>
          </div>

          <h1 className="text-2xl font-bold text-[#14213D] sm:text-3xl">
            Manage Departments
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create, organize and manage your organization departments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={fetchDepartments}
            disabled={depLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={depLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            to="/admin-dashboard/add-department"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Department
          </Link>
        </div>
      </div>

      {/* SUMMARY CARD */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Building2 size={23} />
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500">
              Total Departments
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#14213D]">
              {departments.length}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Layers3 size={23} />
          </div>

          <div>
            <p className="text-sm font-medium text-gray-500">
              Matching Departments
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[#14213D]">
              {filteredDepartments.length}
            </h2>
          </div>
        </div>
      </div>

      {/* MAIN TABLE CARD */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* TABLE HEADER */}
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Department Directory
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              View and manage all registered departments.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search department..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="m-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3 text-sm text-red-700">
              <AlertCircle size={19} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>

            <button
              type="button"
              onClick={fetchDepartments}
              className="text-sm font-semibold text-red-700 hover:underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* LOADING */}
        {depLoading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3, 4, 5].map((item) => (
              <div
                key={item}
                className="flex animate-pulse items-center gap-4"
              >
                <div className="h-4 w-8 rounded bg-gray-200" />
                <div className="h-10 flex-1 rounded-lg bg-gray-100" />
                <div className="h-9 w-24 rounded-lg bg-gray-100" />
              </div>
            ))}
          </div>
        ) : !error ? (
          <DataTable
            columns={columns}
            data={filteredDepartments}
            customStyles={customStyles}
            pagination
            paginationPerPage={10}
            paginationRowsPerPageOptions={[10, 15, 25, 50]}
            highlightOnHover
            responsive
            persistTableHead
            noDataComponent={
              <div className="px-4 py-12 text-center">
                <Building2
                  size={35}
                  className="mx-auto mb-3 text-gray-300"
                />
                <p className="font-semibold text-gray-700">
                  {searchTerm
                    ? "No matching departments found"
                    : "No departments available"}
                </p>
                <p className="mt-1 text-sm text-gray-400">
                  {searchTerm
                    ? "Try searching with another department name."
                    : "Add your first department to get started."}
                </p>
              </div>
            }
          />
        ) : null}
      </div>
    </div>
  );
};

export default DepartmentList;
