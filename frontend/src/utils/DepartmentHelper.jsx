
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import { API } from "./api";

export const columns = [
  {
    name: "S No",
    selector: (row) => row.sno,
    width: "85px",
    center: true,
  },
  {
    name: "Department Name",
    selector: (row) => row.dep_name,
    sortable: true,
    grow: 2,
    cell: (row) => (
      <div className="flex items-center gap-3 py-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-600">
          {row.dep_name?.charAt(0)?.toUpperCase() || "D"}
        </div>
        <span className="font-semibold text-gray-800">
          {row.dep_name}
        </span>
      </div>
    ),
  },
  {
    name: "Action",
    selector: (row) => row.action,
    width: "190px",
    center: true,
  },
];

export const DepartmentButtons = ({ Id, onDepartmentDelete }) => {
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this department?"
    );

    if (!confirmed || deleting) return;

    try {
      setDeleting(true);

      const response = await axios.delete(
        `${API}/department/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.data.success) {
        onDepartmentDelete();
      }
    } catch (error) {
      const message =
        error.response?.data?.error ||
        "Unable to delete department. Please try again.";

      window.alert(message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex items-center justify-center gap-2 py-2">
      <button
        type="button"
        onClick={() => navigate(`/admin-dashboard/department/${Id}`)}
        className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100"
        title="Edit Department"
      >
        <FiEdit2 size={14} />
        Edit
      </button>

      <button
        type="button"
        onClick={() => handleDelete(Id)}
        disabled={deleting}
        className="inline-flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:border-red-200 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
        title="Delete Department"
      >
        <FiTrash2 size={14} />
        {deleting ? "Deleting..." : "Delete"}
      </button>
    </div>
  );
};
