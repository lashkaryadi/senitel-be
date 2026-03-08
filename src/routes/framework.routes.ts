import { Router } from "express";
import { FrameworkController } from "../controllers/framework.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);
router.get("/", FrameworkController.list as any);
router.get("/org", FrameworkController.getOrgFrameworks as any);
router.put("/org/toggle", FrameworkController.toggleOrgFramework as any);
router.get("/:id", FrameworkController.getById as any);

export default router;
