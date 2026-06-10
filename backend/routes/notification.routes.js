import express from "express";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
} from "../controllers/notification.controller.js";
import protect from "../middleware/auth.js";

const router = express.Router();

// Apply auth middleware to all routes
router.use(protect);

router.get("/get", getNotifications);
router.patch("/read/:id", markAsRead);
router.patch("/read-all", markAllAsRead);
router.delete("/delete/:id", deleteNotification);
router.delete("/clear-all", clearAllNotifications);

export default router;
