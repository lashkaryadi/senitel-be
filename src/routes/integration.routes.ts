import { Router } from "express";
import { IntegrationController } from "../controllers/integration.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);
router.get("/", IntegrationController.list as any);
router.get("/status", IntegrationController.getStatus as any);
router.post("/connect", IntegrationController.connect as any);
router.post("/:provider/disconnect", IntegrationController.disconnect as any);

export default router;
