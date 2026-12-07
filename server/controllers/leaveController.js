
import Employee from "../models/Employee.js";
import Leave from "../models/Leave.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

// ================= ADD LEAVE =================
const addLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    // Validate required fields
    if (!leaveType || !startDate || !endDate || !reason?.trim()) {
      return res.status(400).json({
        success: false,
        error: "All leave fields are required",
      });
    }

    const validLeaveTypes = [
      "Sick Leave",
      "Casual Leave",
      "Annual Leave",
    ];

    if (!validLeaveTypes.includes(leaveType)) {
      return res.status(400).json({
        success: false,
        error: "Invalid leave type",
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start > end
    ) {
      return res.status(400).json({
        success: false,
        error: "Please select valid leave dates",
      });
    }

    // Get employee from logged-in user
    const employee = await Employee.findOne({
      userId: req.user._id,
    }).populate("userId", "name");

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: "Employee profile not found",
      });
    }

    const newLeave = new Leave({
      employeeId: employee._id,
      leaveType,
      startDate: start,
      endDate: end,
      reason: reason.trim(),
    });

    await newLeave.save();

    // Notify all admins
    const admins = await User.find({ role: "admin" }).select("_id");

    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((admin) => ({
          recipient: admin._id,
          title: "New Leave Application",
          message: `${employee.userId?.name || "An employee"} applied for ${leaveType}.`,
          type: "Leave",
          relatedId: newLeave._id,
        }))
      );
    }

    return res.status(200).json({
      success: true,
      message: "Leave applied successfully",
      leave: newLeave,
    });
  } catch (error) {
    console.log("Add leave error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Leave application server error",
    });
  }
};


// ================= GET EMPLOYEE LEAVES =================
const getLeave = async (req, res) => {
  try {
    const { id, role } = req.params;
    let leaves;

    if (role === "admin") {
      leaves = await Leave.find({
        employeeId: id,
      });
    } else {
      const employee = await Employee.findOne({
        userId: id,
      });

      if (!employee) {
        return res.status(404).json({
          success: false,
          error: "Employee not found",
        });
      }

      leaves = await Leave.find({
        employeeId: employee._id,
      });
    }

    return res.status(200).json({
      success: true,
      leaves,
    });
  } catch (error) {
    console.log("Get leave error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Leave fetch server error",
    });
  }
};


// ================= GET ALL LEAVES =================
const getLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find().populate({
      path: "employeeId",
      populate: [
        {
          path: "department",
          select: "dep_name",
        },
        {
          path: "userId",
          select: "name",
        },
      ],
    });

    return res.status(200).json({
      success: true,
      leaves,
    });
  } catch (error) {
    console.log("Get all leaves error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Failed to fetch leave records",
    });
  }
};


// ================= GET LEAVE DETAIL =================
const getLeaveDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const leave = await Leave.findById(id).populate({
      path: "employeeId",
      populate: [
        {
          path: "department",
          select: "dep_name",
        },
        {
          path: "userId",
          select: "name profileImage",
        },
      ],
    });

    if (!leave) {
      return res.status(404).json({
        success: false,
        error: "Leave record not found",
      });
    }

    return res.status(200).json({
      success: true,
      leave,
    });
  } catch (error) {
    console.log("Leave detail error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Leave detail server error",
    });
  }
};


// ================= UPDATE LEAVE STATUS =================
const updateLeave = async (req, res) => {
  try {
    // Only admin can approve or reject leaves
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "Only admin can update leave status",
      });
    }

    const { id } = req.params;
    const { status } = req.body;

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Invalid leave status",
      });
    }

    const leave = await Leave.findById(id).populate({
      path: "employeeId",
      populate: {
        path: "userId",
        select: "name",
      },
    });

    if (!leave) {
      return res.status(404).json({
        success: false,
        error: "Leave record not found",
      });
    }

    // Avoid duplicate notification when status has not changed
    if (leave.status === status) {
      return res.status(200).json({
        success: true,
        message: `Leave is already ${status.toLowerCase()}`,
      });
    }

    leave.status = status;
    leave.updatedAt = new Date();

    await leave.save();

    // Notify employee
    const employeeUserId = leave.employeeId?.userId?._id;

    if (employeeUserId) {
      await Notification.create({
        recipient: employeeUserId,
        title: `Leave ${status}`,
        message: `Your ${leave.leaveType} application has been ${status.toLowerCase()}.`,
        type: "Leave",
        relatedId: leave._id,
      });
    }

    return res.status(200).json({
      success: true,
      message: `Leave ${status.toLowerCase()} successfully`,
    });
  } catch (error) {
    console.log("Update leave error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Leave update server error",
    });
  }
};


export {
  addLeave,
  getLeave,
  getLeaves,
  getLeaveDetail,
  updateLeave,
};
