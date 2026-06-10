import express from "express";
import {
  addExpense,
  getAllExpense,
  updateExpense,
  deleteExpense,
  downloadExpenseExcel,
  getExpenseOverview,
} from "../controllers/expense.controller.js";
import protect from "../middleware/auth.js";

const router = express.Router();

router.post("/add", protect, addExpense);
router.get("/get", protect, getAllExpense);
router.put("/update/:id", protect, updateExpense);
router.delete("/delete/:id", protect, deleteExpense);
router.get("/download", protect, downloadExpenseExcel);
router.get("/overview", protect, getExpenseOverview);

export default router;
