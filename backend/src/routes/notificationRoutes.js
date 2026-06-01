import express from "express";
import { 
  getNotifications, 
  markAsRead, 
  markAllAsRead, 
  deleteNotification 
} from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get notification listing
router.get("/", protect, getNotifications);

// Mark all as read
router.put("/mark-all-read", protect, markAllAsRead);

// Mark specific notification as read
router.put("/:id", protect, markAsRead);

// Delete specific notification
router.delete("/:id", protect, deleteNotification);

export default router;
