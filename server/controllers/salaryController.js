import PDFDocument from 'pdfkit'
import Salary from '../models/Salary.js'
import Employee from '../models/Employee.js'

//Salary added 
const addSalary = async (req, res) => {
    try {
        const {employeeId, basicSalary, allowances, deductions, payDate} = req.body

        const totalSalary = parseInt(basicSalary) + parseInt(allowances) - parseInt(deductions)

        const newSalary = new Salary({
            employeeId, 
            basicSalary, 
            allowances, 
            deductions, 
            netSalary: totalSalary,
            payDate
        }) 

        await newSalary.save()

        return res.status(200).json({success: true})  

    } catch(error) {
        return res.status(500).json({success: false, error: "salary and server error"})
    }

}

 const getSalary = async (req, res) => {
    try {
        const {id, role} = req.params;
        //console.log(role)
        let salary
        if(role === "admin") {
            salary = await Salary.find({employeeId: id}).populate('employeeId', 'employeeId')
        } else {
            const employee = await Employee.findOne({userId: id})
            salary = await Salary.find({employeeId: employee._id}).populate('employeeId', 'employeeId')
            console.log(salary)
        }
        return res.status(200).json({success: true, salary})

    } catch(error) {
        return res.status(500).json({success: false, error: "salary get server error"})
    }

} 

// Download Salary Slip PDF
const downloadSalarySlip = async (req, res) => {
  try {
    const { salaryId } = req.params;

    // Salary record with employee, user and department details
    const salary = await Salary.findById(salaryId).populate({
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

    if (!salary) {
      return res.status(404).json({
        success: false,
        error: "Salary record not found",
      });
    }

    const employee = salary.employeeId;

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: "Employee not found",
      });
    }

    // Admin can download any employee's salary slip.
    // Employee can download only their own salary slip.
    if (req.user.role === "employee") {
      const ownEmployee = await Employee.findOne({
        userId: req.user._id,
      });

      if (
        !ownEmployee ||
        ownEmployee._id.toString() !== employee._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          error: "You are not authorized to download this salary slip",
        });
      }
    } else if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "Access denied",
      });
    }

    const allowances = Number(salary.allowances || 0);
    const deductions = Number(salary.deductions || 0);
    const basicSalary = Number(salary.basicSalary || 0);
    const netSalary =
      salary.netSalary ?? basicSalary + allowances - deductions;

    const payDate = new Date(salary.payDate);

    const formattedDate = payDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    const salaryMonth = payDate.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });

    const formatCurrency = (amount) =>
      `Rs. ${Number(amount).toLocaleString("en-IN")}`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Salary_Slip_${employee.employeeId}_${payDate.getFullYear()}_${payDate.getMonth() + 1}.pdf`
    );

    const doc = new PDFDocument({
      size: "A4",
      margin: 50,
    });

    doc.pipe(res);

    // Header
    doc
      .fontSize(22)
      .fillColor("#1e3a8a")
      .text("EMPLOYEE MS", { align: "center" });

    doc
      .fontSize(11)
      .fillColor("#64748b")
      .text("HR MANAGEMENT SYSTEM", { align: "center" });

    doc.moveDown(1);

    doc
      .fontSize(18)
      .fillColor("#111827")
      .text("SALARY SLIP", { align: "center" });

    doc.moveDown(0.5);

    doc
      .fontSize(11)
      .fillColor("#374151")
      .text(`Salary Month: ${salaryMonth}`, { align: "center" });

    doc.moveDown(2);

    // Employee Details
    doc
      .fontSize(14)
      .fillColor("#1e3a8a")
      .text("Employee Information");

    doc.moveDown(0.7);

    doc.fontSize(11).fillColor("#111827");

    doc.text(`Employee ID: ${employee.employeeId}`);
    doc.text(`Employee Name: ${employee.userId?.name || "N/A"}`);
    doc.text(`Email: ${employee.userId?.email || "N/A"}`);
    doc.text(`Designation: ${employee.designation || "N/A"}`);
    doc.text(`Department: ${employee.department?.dep_name || "N/A"}`);
    doc.text(`Payment Date: ${formattedDate}`);

    doc.moveDown(2);

    // Salary Details
    doc
      .fontSize(14)
      .fillColor("#1e3a8a")
      .text("Salary Breakdown");

    doc.moveDown(1);

    const startX = 55;
    const amountX = 400;
    let currentY = doc.y;

    const drawRow = (label, amount, isBold = false) => {
      doc
        .fontSize(11)
        .fillColor("#111827")
        .font(isBold ? "Helvetica-Bold" : "Helvetica")
        .text(label, startX, currentY);

      doc
        .font(isBold ? "Helvetica-Bold" : "Helvetica")
        .text(formatCurrency(amount), amountX, currentY, {
          width: 130,
          align: "right",
        });

      currentY += 30;
    };

    drawRow("Basic Salary", basicSalary);
    drawRow("Allowances", allowances);
    drawRow("Deductions", deductions);

    doc.moveTo(startX, currentY - 10)
      .lineTo(540, currentY - 10)
      .strokeColor("#cbd5e1")
      .stroke();

    currentY += 5;

    drawRow("Net Salary", netSalary, true);

    doc.moveDown(4);

    doc
      .fontSize(10)
      .fillColor("#64748b")
      .text(
        "This is a computer-generated salary slip.",
        { align: "center" }
      );

    doc.text("Generated by Employee MS", {
      align: "center",
    });

    doc.end();
  } catch (error) {
    console.error("Salary Slip Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        error: "Unable to generate salary slip",
      });
    }

    res.end();
  }
};

export {addSalary, getSalary, downloadSalarySlip}