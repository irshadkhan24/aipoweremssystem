

import Attendance from "../models/Attendance.js";
import Employee from "../models/Employee.js";
import Notification from "../models/Notification.js";

// Get all attendance records
const getAttendance = async (req, res) => {
  try {
    const { date, status, search } = req.query;

    let query = {};

    if (date) {
      const startDate = new Date(`${date}T00:00:00.000`);
      const endDate = new Date(`${date}T23:59:59.999`);

      query.date = {
        $gte: startDate,
        $lte: endDate,
      };
    }

    if (status && status !== "All") {
      query.status = status;
    }

    let attendance = await Attendance.find(query)
      .populate({
        path: "employeeId",
        populate: [
          {
            path: "userId",
            select: "name email",
          },
          {
            path: "department",
            select: "dep_name",
          },
        ],
      })
      .sort({ date: -1 });

    if (search) {
      const searchText = search.toLowerCase();

      attendance = attendance.filter((record) => {
        const employee = record.employeeId;

        return (
          employee?.employeeId?.toLowerCase().includes(searchText) ||
          employee?.userId?.name?.toLowerCase().includes(searchText)
        );
      });
    }

    return res.status(200).json({
      success: true,
      attendance,
    });
  } catch (error) {
    console.error("Get Attendance Error:", error);

    return res.status(500).json({
      success: false,
      error: "Attendance fetch failed",
    });
  }
};

// Mark attendance
const markAttendance = async (req, res) => {
  try {
    const { employeeId, date, status, checkIn, checkOut, remarks } = req.body;

    if (!employeeId || !date || !status) {
      return res.status(400).json({
        success: false,
        error: "Employee, date and status are required",
      });
    }

    const employee = await Employee.findById(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: "Employee not found",
      });
    }

    const attendanceDate = new Date(`${date}T00:00:00.000`);

    const existingAttendance = await Attendance.findOne({
      employeeId,
      date: {
        $gte: attendanceDate,
        $lt: new Date(attendanceDate.getTime() + 24 * 60 * 60 * 1000),
      },
    });

    if (existingAttendance) {
      return res.status(409).json({
        success: false,
        error: "Attendance already marked for this employee on this date",
      });
    }

    const attendance = await Attendance.create({
      employeeId,
      date: attendanceDate,
      status,
      checkIn: checkIn || null,
      checkOut: checkOut || null,
      remarks: remarks || "",
      markedBy: req.user?._id,
    });

    // Send attendance notification to employee
try {
  if (employee.userId) {
    await Notification.create({
      recipient: employee.userId,
      title: "Attendance Marked",
      message: `Your attendance for ${date} has been marked ${status}.`,
      type: "Attendance",
      relatedId: attendance._id,
    });
  }
} catch (notificationError) {
  console.error(
    "Attendance Notification Error:",
    notificationError
  );
}

    return res.status(201).json({
      success: true,
      message: "Attendance marked successfully",
      attendance,
    });
  } catch (error) {
    console.error("Mark Attendance Error:", error);

    return res.status(500).json({
      success: false,
      error: "Attendance marking failed",
    });
  }
};

// Update existing attendance
const updateAttendance = async (req, res) => {
  try {
    const { status, checkIn, checkOut, remarks } = req.body;
    const { id } = req.params;

    const allowedStatuses = ["Present", "Absent", "Late", "On Leave"];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid attendance status",
      });
    }

    const attendance = await Attendance.findById(id);
    const previousStatus = attendance?.status;

    if (!attendance) {
      return res.status(404).json({
        success: false,
        error: "Attendance record not found",
      });
    }

    attendance.status = status;

    if (status === "Absent" || status === "On Leave") {
      attendance.checkIn = null;
      attendance.checkOut = null;
    } else {
      attendance.checkIn = checkIn || null;
      attendance.checkOut = checkOut || null;
    }

    attendance.remarks = remarks ?? attendance.remarks;

    await attendance.save();

    // Send notification when attendance status changes
if (previousStatus !== status) {
  try {
    await attendance.populate({
      path: "employeeId",
      populate: {
        path: "userId",
        select: "_id",
      },
    });

    const employeeUserId = attendance.employeeId?.userId?._id;

    if (employeeUserId) {
      await Notification.create({
        recipient: employeeUserId,
        title: "Attendance Updated",
        message: `Your attendance for ${new Date(
          attendance.date
        ).toLocaleDateString("en-IN")} has been updated to ${status}.`,
        type: "Attendance",
        relatedId: attendance._id,
      });
    }
  } catch (notificationError) {
    console.error(
      "Attendance Update Notification Error:",
      notificationError
    );
  }
}

    await attendance.populate({
      path: "employeeId",
      populate: [
        {
          path: "userId",
          select: "name email",
        },
        {
          path: "department",
          select: "dep_name",
        },
      ],
    });

    return res.status(200).json({
      success: true,
      message: "Attendance updated successfully",
      attendance,
    });
  } catch (error) {
    console.error("Update Attendance Error:", error);

    return res.status(500).json({
      success: false,
      error: "Attendance update failed",
    });
  }
};
// Get Monthly Attendance Report
const getMonthlyAttendanceReport = async (req, res) => {
  try {
    const month = Number(req.query.month);
    const year = Number(req.query.year);

    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !Number.isInteger(year) ||
      year < 2000 ||
      year > 2100
    ) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid month and year",
      });
    }

    const today = new Date();
    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0);

    const periodEnd = monthEnd > today ? today : monthEnd;

    let totalWorkingDays = 0;

    if (monthStart <= periodEnd) {
      const currentDate = new Date(year, month - 1, 1);

      while (currentDate <= periodEnd) {
        if (currentDate.getDay() !== 0) {
          totalWorkingDays++;
        }

        currentDate.setDate(currentDate.getDate() + 1);
      }
    }

    const employees = await Employee.find()
      .populate({
        path: "userId",
        select: "name email",
      })
      .populate({
        path: "department",
        select: "dep_name",
      });

    let attendanceRecords = [];

    if (totalWorkingDays > 0) {
      const attendanceEnd = new Date(
        periodEnd.getFullYear(),
        periodEnd.getMonth(),
        periodEnd.getDate() + 1
      );

      attendanceRecords = await Attendance.find({
        date: {
          $gte: monthStart,
          $lt: attendanceEnd,
        },
      });
    }

    const attendanceMap = {};

    attendanceRecords.forEach((record) => {
      const employeeId = record.employeeId.toString();

      if (!attendanceMap[employeeId]) {
        attendanceMap[employeeId] = {
          present: 0,
          absent: 0,
          late: 0,
          leave: 0,
        };
      }

      if (record.status === "Present") {
        attendanceMap[employeeId].present++;
      } else if (record.status === "Absent") {
        attendanceMap[employeeId].absent++;
      } else if (record.status === "Late") {
        attendanceMap[employeeId].late++;
      } else if (record.status === "On Leave") {
        attendanceMap[employeeId].leave++;
      }
    });

    const report = employees.map((employee) => {
      const counts = attendanceMap[employee._id.toString()] || {
        present: 0,
        absent: 0,
        late: 0,
        leave: 0,
      };

      const totalMarked =
        counts.present +
        counts.absent +
        counts.late +
        counts.leave;

      const notMarked = Math.max(
        0,
        totalWorkingDays - totalMarked
      );

      const attendancePercentage =
        totalWorkingDays > 0
          ? Number(
              (
                ((counts.present + counts.late) /
                  totalWorkingDays) *
                100
              ).toFixed(2)
            )
          : 0;

      return {
        employeeId: employee._id,
        employeeCode: employee.employeeId || "N/A",
        employeeName: employee.userId?.name || "Unknown Employee",
        department: employee.department?.dep_name || "N/A",
        present: counts.present,
        absent: counts.absent,
        late: counts.late,
        leave: counts.leave,
        notMarked,
        totalMarked,
        attendancePercentage,
      };
    });

    return res.status(200).json({
      success: true,
      month,
      year,
      totalEmployees: employees.length,
      totalWorkingDays,
      report,
    });
  } catch (error) {
    console.error("Monthly Attendance Report Error:", error);

    return res.status(500).json({
      success: false,
      error: "Monthly attendance report failed",
    });
  }
};

export { getAttendance, markAttendance, updateAttendance,getMonthlyAttendanceReport};
