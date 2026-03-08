import { Router } from "express";
import { GapAnalysisController } from "../controllers/gap-analysis.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);
router.get("/", GapAnalysisController.list as any);
router.get("/summary", GapAnalysisController.getSummary as any);
router.post("/run", GapAnalysisController.runAnalysis as any);
router.patch("/:id", GapAnalysisController.update as any);

export default router;
