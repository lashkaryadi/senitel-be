import { Router } from "express";
import { MonitoringController } from "../controllers/monitoring.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);
router.get("/checks", MonitoringController.listChecks as any);
router.post("/run", MonitoringController.runChecks as any);
router.get("/summary", MonitoringController.getSummary as any);

export default router;
