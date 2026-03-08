import { Router } from "express";
import { AuditorController } from "../controllers/auditor.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

// Requests
router.get("/requests", AuditorController.listRequests as any);
router.post("/requests", AuditorController.createRequest as any);
router.patch("/requests/:id/respond", AuditorController.respondToRequest as any);

// Messages
router.get("/messages", AuditorController.listMessages as any);
router.post("/messages", AuditorController.sendMessage as any);

export default router;
