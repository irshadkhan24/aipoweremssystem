
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import DataTable from "react-data-table-component";
import axios from "axios";
import {
  FaUsers,
  FaUserPlus,
  FaSearch,
  FaUserTie,
  FaSyncAlt,
} from "react-icons/fa";

import {
  columns,
  EmployeeButtons,
} from "../../utils/EmployeeHelper";

const List = () => {
  const [employees, setEmployees] = useState([]);
  const [empLoading, setEmpLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  const fetchEmployees = async () => {
    setEmpLoading(true);
    setError("");

    try {
      const response = await axios.get(
        "http://localhost:5000/api/employee",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        let sno = 1;

        const data = response.data.employees.map((emp) => ({
          _id: emp._id,
          sno: sno++,
          dep_name: emp.department?.dep_name || "N/A",
          name: emp.userId?.name || "Unknown",
          dob: emp.dob
            ? new Date(emp.dob).toLocaleDateString("en-IN")
            : "N/A",

          profileImage: emp.userId?.profileImage ? (
            <img
              width={42}
              height={42}
              className="h-10 w-10 rounded-full border border-gray-200 object-cover"
              src={`http://localhost:5000/${emp.userId.profileImage}`}
              alt={emp.userId?.name || "Employee"}
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <FaUserTie />
            </div>
          ),

          action: <EmployeeButtons Id={emp._id} />,
        }));

        setEmployees(data);
      } else {
        setError(response.data.error || "Unable to load employees.");
      }
    } catch (error) {
      console.error("Employee Fetch Error:", error);

      setError(
        error.response?.data?.error ||
          error.response?.data?.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setEmpLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // SEARCH BY EMPLOYEE NAME OR DEPARTMENT
  const filteredEmployee = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return employees;

    return employees.filter(
      (emp) =>
        emp.name?.toLowerCase().includes(search) ||
        emp.dep_name?.toLowerCase().includes(search)
    );
  }, [employees, searchTerm]);

  // DATATABLE CUSTOM DESIGN
  const customStyles = {
    table: {
      style: {
        backgroundColor: "#ffffff",
      },
    },
    headRow: {
      style: {
        minHeight: "58px",
        backgroundColor: "#F8FAFC",
        borderBottom: "1px solid #E5E7EB",
      },
    },
    headCells: {
      style: {
        color: "#64748B",
        fontSize: "12px",
        fontWeight: "700",
        textTransform: "uppercase",
        letterSpacing: "0.5px",
        paddingLeft: "18px",
        paddingRight: "18px",
      },
    },
    rows: {
      style: {
        minHeight: "70px",
        fontSize: "13px",
        color: "#334155",
        backgroundColor: "#ffffff",
        borderBottom: "1px solid #F1F5F9",
        transition: "background-color 0.2s ease",
      },
      highlightOnHoverStyle: {
        backgroundColor: "#F8FAFF",
        cursor: "pointer",
      },
    },
    cells: {
      style: {
        paddingLeft: "18px",
        paddingRight: "18px",
      },
    },
    pagination: {
      style: {
        minHeight: "60px",
        borderTop: "1px solid #F1F5F9",
        color: "#64748B",
        fontSize: "12px",
      },
    },
  };

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-7 w-1 rounded-full bg-blue-600" />

            <h2 className="text-2xl font-bold tracking-tight text-gray-800">
              Employee Management
            </h2>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Manage your employees, departments and employee information.
          </p>
        </div>

        <Link
          to="/admin-dashboard/add-employee"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
        >
          <FaUserPlus />
          Add New Employee
        </Link>
      </div>

      {/* EMPLOYEE SUMMARY */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Total Employees
            </p>

            <h3 className="mt-2 text-3xl font-bold text-gray-800">
              {employees.length}
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              Registered employee records
            </p>
          </div>

          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <FaUsers className="text-2xl" />
          </div>
        </div>
      </div>

      {/* EMPLOYEE TABLE */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* TABLE HEADER */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h3 className="text-lg font-bold text-gray-800">
              All Employees
            </h3>

            <p className="mt-1 text-xs text-gray-400">
              View and manage your employee records
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {/* SEARCH */}
            <div className="relative">
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-400" />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search name or department..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50 sm:w-64"
              />
            </div>

            {/* REFRESH */}
            <button
              type="button"
              onClick={fetchEmployees}
              disabled={empLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
            >
              <FaSyncAlt className={empLoading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="m-5 rounded-xl border border-red-100 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-600">
              {error}
            </p>

            <button
              onClick={fetchEmployees}
              className="mt-2 text-xs font-bold text-red-700 underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* TABLE */}
        <div className="overflow-x-auto">
          <DataTable
            columns={columns}
            data={filteredEmployee}
            customStyles={customStyles}
            pagination
            paginationPerPage={10}
            paginationRowsPerPageOptions={[10, 15, 25, 50]}
            progressPending={empLoading}
            highlightOnHover
            responsive
            persistTableHead
            noDataComponent={
              <div className="py-12 text-center">
                <FaUsers className="mx-auto text-3xl text-gray-300" />

                <p className="mt-3 text-sm font-semibold text-gray-600">
                  No employees found
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  Try changing your search or add a new employee.
                </p>
              </div>
            }
          />
        </div>

        {/* TABLE FOOTER */}
        {!empLoading && !error && (
          <div className="border-t border-gray-100 px-5 py-4">
            <p className="text-xs text-gray-400">
              Showing{" "}
              <span className="font-semibold text-gray-700">
                {filteredEmployee.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-700">
                {employees.length}
              </span>{" "}
              employees
            </p>
          </div>
        )}

      </div>
    </div>
  );
};

export default List;
