import { Router } from "express";
import { EvidenceController } from "../controllers/evidence.controller";
import { authenticate } from "../middleware/auth";
import { upload } from "../middleware/upload";

const router = Router();

router.use(authenticate);
router.get("/", EvidenceController.list as any);
router.get("/:id", EvidenceController.getById as any);
router.post("/", upload.single("file"), EvidenceController.upload as any);
router.put("/:id/controls", EvidenceController.mapToControls as any);
router.delete("/:id", EvidenceController.delete as any);

export default router;
