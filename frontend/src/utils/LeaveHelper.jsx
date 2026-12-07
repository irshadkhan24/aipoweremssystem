
import { useNavigate } from "react-router-dom";
import { FiEye } from "react-icons/fi";

const getStatusStyle = (status) => {
  switch (String(status || "").toLowerCase()) {
    case "approved":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";

    case "rejected":
      return "bg-red-50 text-red-700 ring-1 ring-red-200";

    case "pending":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";

    default:
      return "bg-gray-100 text-gray-600 ring-1 ring-gray-200";
  }
};

export const columns = [
  {
    name: "S No.",
    selector: (row) => row.sno,
    width: "80px",
    center: true,
  },
  {
    name: "EMPLOYEE ID",
    selector: (row) => row.employeeId,
    width: "140px",
    sortable: true,
  },
  {
    name: "EMPLOYEE NAME",
    selector: (row) => row.name,
    minWidth: "170px",
    sortable: true,
    cell: (row) => (
      <span className="font-semibold text-gray-800">
        {row.name || "—"}
      </span>
    ),
  },
  {
    name: "LEAVE TYPE",
    selector: (row) => row.leaveType,
    minWidth: "150px",
    sortable: true,
    cell: (row) => (
      <span className="text-gray-700">
        {row.leaveType || "—"}
      </span>
    ),
  },
  {
    name: "DEPARTMENT",
    selector: (row) => row.department,
    minWidth: "160px",
    sortable: true,
    cell: (row) => (
      <span className="text-gray-600">
        {row.department || "—"}
      </span>
    ),
  },
  {
    name: "DAYS",
    selector: (row) => row.days,
    width: "100px",
    center: true,
    sortable: true,
    cell: (row) => (
      <span className="font-semibold text-gray-700">
        {row.days ?? 0}
      </span>
    ),
  },
  {
    name: "STATUS",
    selector: (row) => row.status,
    width: "140px",
    center: true,
    cell: (row) => (
      <span
        className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
          row.status
        )}`}
      >
        {row.status || "Unknown"}
      </span>
    ),
  },
  {
    name: "ACTION",
    selector: (row) => row.action,
    width: "120px",
    center: true,
  },
];

export const LeaveButtons = ({ Id }) => {
  const navigate = useNavigate();

  const handleView = () => {
    navigate(`/admin-dashboard/leaves/${Id}`);
  };

  return (
    <button
      type="button"
      onClick={handleView}
      title="View Leave Details"
      className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 transition-all duration-200 hover:border-blue-600 hover:bg-blue-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
    >
      <FiEye size={15} />
      View
    </button>
  );
};
