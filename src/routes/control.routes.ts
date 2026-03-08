import { Router } from "express";
import { ControlController } from "../controllers/control.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);
router.get("/", ControlController.list as any);
router.get("/domains", ControlController.getDomains as any);
router.get("/:id", ControlController.getById as any);
router.patch("/:id/status", ControlController.updateStatus as any);
router.post("/:id/comments", ControlController.addComment as any);

export default router;
