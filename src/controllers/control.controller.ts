import { Response, NextFunction } from "express";
import { z } from "zod";
import { ControlService } from "../services/control.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";
import { auditLog } from "../middleware/auditLog";
import { queryString } from "../utils/errors";

const updateStatusSchema = z.object({
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "NEEDS_ATTENTION"]),
  assigneeId: z.string().uuid().optional(),
});

const commentSchema = z.object({
  content: z.string().min(1),
});

export class ControlController {
  static async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const framework = queryString(req.query.framework);
      const controls = await ControlService.listByFramework(
        req.user!.organizationId,
        framework
      );
      sendSuccess(res, controls);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const control = await ControlService.getById(
        req.params.id,
        req.user!.organizationId
      );
      sendSuccess(res, control);
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { status, assigneeId } = updateStatusSchema.parse(req.body);
      const control = await ControlService.updateStatus(
        req.params.id,
        req.user!.organizationId,
        status,
        assigneeId
      );
      await auditLog("UPDATE", "control", req.params.id, { status }, req);
      sendSuccess(res, control);
    } catch (error) {
      next(error);
    }
  }

  static async addComment(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { content } = commentSchema.parse(req.body);
      const user = req.user!;
      const comment = await ControlService.addComment(
        req.params.id,
        user.organizationId,
        content,
        user.userId
      );
      sendSuccess(res, comment, 201);
    } catch (error) {
      next(error);
    }
  }

  static async getDomains(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const framework = queryString(req.query.framework);
      const domains = await ControlService.getDomains(
        req.user!.organizationId,
        framework
      );
      sendSuccess(res, domains);
    } catch (error) {
      next(error);
    }
  }
}
