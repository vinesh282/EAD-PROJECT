import express from "express";
import {
  addIncome,
  getAllIncome,
  updateIncome,
  deleteIncome,
  downloadIncomeExcel,
  getIncomeOverview,
} from "../controllers/income.controller.js";
import protect from "../middleware/auth.js";

const router = express.Router();

router.post("/add", protect, addIncome);
router.get("/get", protect, getAllIncome);
router.put("/update/:id", protect, updateIncome);
router.delete("/delete/:id", protect, deleteIncome);
router.get("/download", protect, downloadIncomeExcel);
router.get("/overview", protect, getIncomeOverview);

export default router;
