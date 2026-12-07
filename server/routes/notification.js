
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
} from "../controllers/notificationController.js";

const router = express.Router();

router.get("/unread-count", authMiddleware, getUnreadCount);
router.put("/mark-all-read", authMiddleware, markAllNotificationsRead);
router.get("/", authMiddleware, getNotifications);
router.put("/:id/read", authMiddleware, markNotificationRead);

export default router;
