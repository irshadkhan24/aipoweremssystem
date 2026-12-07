import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {addSalary, getSalary, downloadSalarySlip} from '../controllers/salaryController.js'

const router = express.Router();

router.post("/add", authMiddleware, addSalary);

// Salary Slip PDF — generic route se pehle
router.get("/slip/:salaryId", authMiddleware, downloadSalarySlip);


router.get("/:id/:role", authMiddleware, getSalary);


export default router;
