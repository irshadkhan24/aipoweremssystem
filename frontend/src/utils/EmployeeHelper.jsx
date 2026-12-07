
import React from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  FaEye,
  FaEdit,
  FaMoneyBillWave,
  FaCalendarAlt,
} from "react-icons/fa";

// EMPLOYEE TABLE COLUMNS
export const columns = [
  {
    name: "S.No",
    selector: (row) => row.sno,
    width: "75px",
    center: true,
  },
  {
    name: "Employee Name",
    selector: (row) => row.name,
    sortable: true,
    minWidth: "160px",
    grow: 1.5,
  },
  {
    name: "Profile",
    selector: (row) => row.profileImage,
    width: "95px",
    center: true,
  },
  {
    name: "Department",
    selector: (row) => row.dep_name,
    sortable: true,
    minWidth: "150px",
    cell: (row) => (
      <span className="inline-flex items-center rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
        {row.dep_name}
      </span>
    ),
  },
  {
    name: "Date of Birth",
    selector: (row) => row.dob,
    sortable: true,
    minWidth: "130px",
  },
  {
    name: "Actions",
    selector: (row) => row.action,
    center: true,
    minWidth: "230px",
    grow: 1.5,
  },
];

// FETCH DEPARTMENTS
export const fetchDepartments = async () => {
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
      return response.data.departments;
    }

    return [];
  } catch (error) {
    console.error("Fetch Departments Error:", error);

    alert(
      error.response?.data?.error ||
        "Unable to fetch departments."
    );

    return [];
  }
};

// FETCH EMPLOYEES BY DEPARTMENT
export const getEmployees = async (id) => {
  try {
    const response = await axios.get(
      `http://localhost:5000/api/employee/department/${id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    if (response.data.success) {
      return response.data.employees;
    }

    return [];
  } catch (error) {
    console.error("Fetch Employees Error:", error);

    alert(
      error.response?.data?.error ||
        "Unable to fetch employees."
    );

    return [];
  }
};

// REUSABLE EMPLOYEE ACTION BUTTONS
export const EmployeeButtons = ({ Id }) => {
  const navigate = useNavigate();

  const buttonStyle =
    "inline-flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-200 hover:-translate-y-0.5";

  return (
    <div className="flex items-center justify-center gap-2 py-2">

      {/* VIEW */}
      <button
        type="button"
        title="View Employee"
        aria-label="View Employee"
        className={`${buttonStyle} bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white`}
        onClick={() => navigate(`/admin-dashboard/employees/${Id}`)}
      >
        <FaEye />
      </button>

      {/* EDIT */}
      <button
        type="button"
        title="Edit Employee"
        aria-label="Edit Employee"
        className={`${buttonStyle} bg-amber-50 text-amber-600 hover:bg-amber-500 hover:text-white`}
        onClick={() => navigate(`/admin-dashboard/employees/edit/${Id}`)}
      >
        <FaEdit />
      </button>

      {/* SALARY */}
      <button
        type="button"
        title="Employee Salary"
        aria-label="Employee Salary"
        className={`${buttonStyle} bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white`}
        onClick={() =>
          navigate(`/admin-dashboard/employees/salary/${Id}`)
        }
      >
        <FaMoneyBillWave />
      </button>

      {/* LEAVE */}
      <button
        type="button"
        title="Employee Leave"
        aria-label="Employee Leave"
        className={`${buttonStyle} bg-purple-50 text-purple-600 hover:bg-purple-600 hover:text-white`}
        onClick={() =>
          navigate(`/admin-dashboard/employees/leaves/${Id}`)
        }
      >
        <FaCalendarAlt />
      </button>

    </div>
  );
};
