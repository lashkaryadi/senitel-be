import { Response, NextFunction } from "express";
import { z } from "zod";
import { EvidenceService } from "../services/evidence.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";
import { auditLog } from "../middleware/auditLog";
import { queryString } from "../utils/errors";

const mapControlsSchema = z.object({
  controlIds: z.array(z.string().uuid()),
});

export class EvidenceController {
  static async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const source = queryString(req.query.source);
      const controlId = queryString(req.query.controlId);
      const search = queryString(req.query.search);
      const evidence = await EvidenceService.list(req.user!.organizationId, {
        source,
        controlId,
        search,
      });
      sendSuccess(res, evidence);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const evidence = await EvidenceService.getById(
        req.params.id,
        req.user!.organizationId
      );
      sendSuccess(res, evidence);
    } catch (error) {
      next(error);
    }
  }

  static async upload(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const file = req.file;
      const { title, description, source, controlIds } = req.body;

      const evidence = await EvidenceService.create({
        title: title || file?.originalname || "Untitled",
        description,
        fileName: file?.originalname,
        filePath: file?.path,
        fileSize: file?.size,
        mimeType: file?.mimetype,
        source: source || "MANUAL",
        organizationId: req.user!.organizationId,
        uploadedById: req.user!.userId,
        controlIds: controlIds ? JSON.parse(controlIds) : undefined,
      });

      await auditLog("CREATE", "evidence", evidence.id, { title }, req);
      sendSuccess(res, evidence, 201);
    } catch (error) {
      next(error);
    }
  }

  static async mapToControls(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { controlIds } = mapControlsSchema.parse(req.body);
      const evidence = await EvidenceService.mapToControls(
        req.params.id,
        controlIds,
        req.user!.organizationId
      );
      sendSuccess(res, evidence);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      await EvidenceService.delete(req.params.id, req.user!.organizationId);
      await auditLog("DELETE", "evidence", req.params.id, {}, req);
      sendSuccess(res, { deleted: true });
    } catch (error) {
      next(error);
    }
  }
}
