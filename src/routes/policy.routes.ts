import { Router } from "express";
import { PolicyController } from "../controllers/policy.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);
router.get("/templates", PolicyController.listTemplates as any);
router.get("/", PolicyController.list as any);
router.get("/:id", PolicyController.getById as any);
router.post("/generate", PolicyController.generate as any);
router.patch("/:id", PolicyController.update as any);

export default router;
