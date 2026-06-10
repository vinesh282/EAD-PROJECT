import express from "express";
import {
  setBudget,
  getBudgets,
  deleteBudget,
  getBudgetAlerts,
} from "../controllers/budget.controller.js";
import protect from "../middleware/auth.js";

const router = express.Router();

router.post("/set",          protect, setBudget);
router.get("/get",           protect, getBudgets);
router.delete("/delete/:id", protect, deleteBudget);
router.get("/alerts",        protect, getBudgetAlerts);

export default router;
