import { Router } from "express";
import authRoutes from "./auth.routes";
import dashboardRoutes from "./dashboard.routes";
import frameworkRoutes from "./framework.routes";
import controlRoutes from "./control.routes";
import evidenceRoutes from "./evidence.routes";
import integrationRoutes from "./integration.routes";
import auditorRoutes from "./auditor.routes";
import policyRoutes from "./policy.routes";
import gapAnalysisRoutes from "./gap-analysis.routes";
import monitoringRoutes from "./monitoring.routes";
import notificationRoutes from "./notification.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/frameworks", frameworkRoutes);
router.use("/controls", controlRoutes);
router.use("/evidence", evidenceRoutes);
router.use("/integrations", integrationRoutes);
router.use("/auditor", auditorRoutes);
router.use("/policies", policyRoutes);
router.use("/gap-analysis", gapAnalysisRoutes);
router.use("/monitoring", monitoringRoutes);
router.use("/notifications", notificationRoutes);

export default router;
