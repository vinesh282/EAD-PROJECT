import express from "express";
import {
  createRecurring,
  getRecurringTransactions,
  updateRecurring,
  deleteRecurring,
  toggleRecurring,
  processRecurring,
} from "../controllers/recurring.controller.js";
import protect from "../middleware/auth.js";

const router = express.Router();

router.post("/create",       protect, createRecurring);
router.get("/get",           protect, getRecurringTransactions);
router.put("/update/:id",    protect, updateRecurring);
router.delete("/delete/:id", protect, deleteRecurring);
router.patch("/toggle/:id",  protect, toggleRecurring);
router.post("/process",      protect, processRecurring);

export default router;
