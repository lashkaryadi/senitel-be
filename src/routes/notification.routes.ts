import { Router } from "express";
import { NotificationController } from "../controllers/notification.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);
router.get("/", NotificationController.list as any);
router.get("/unread-count", NotificationController.getUnreadCount as any);
router.patch("/:id/read", NotificationController.markAsRead as any);
router.patch("/read-all", NotificationController.markAllAsRead as any);

export default router;
