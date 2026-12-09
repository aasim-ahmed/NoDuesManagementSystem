import { Router } from "express";
import notificationController from "../controller/notificationController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const NotificationRouter = Router();
NotificationRouter.use(requireAuth("student", "faculty", "hod"));

NotificationRouter.get("/", notificationController.list);
NotificationRouter.get("/unread", notificationController.unreadCount);
NotificationRouter.put("/readAll", notificationController.markAllRead);
NotificationRouter.put("/:id/read", notificationController.markRead);
NotificationRouter.delete("/:id", notificationController.remove);

export default NotificationRouter;
