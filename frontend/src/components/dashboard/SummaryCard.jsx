
import React from "react";

const SummaryCard = ({ icon, text, number, color = "bg-blue-50" }) => {
  return (
    <div className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">

      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${color} text-2xl text-white transition-transform duration-300 group-hover:scale-105`}
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-500">
          {text}
        </p>

        <p className="mt-1 truncate text-2xl font-bold tracking-tight text-gray-800">
          {number ?? 0}
        </p>

        <p className="mt-1 text-xs text-gray-400">
          Current overview
        </p>
      </div>

    </div>
  );
};

export default SummaryCard;
