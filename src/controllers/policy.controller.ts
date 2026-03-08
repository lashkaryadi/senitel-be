import { Response, NextFunction } from "express";
import { z } from "zod";
import { PolicyService } from "../services/policy.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";
import { queryString } from "../utils/errors";

const generateSchema = z.object({
  title: z.string().min(1),
  framework: z.enum(["SOC2", "ISO27001", "HIPAA", "GDPR"]),
  companyName: z.string().min(1),
  industry: z.string().optional(),
  additionalContext: z.string().optional(),
});

const updateSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
  status: z.enum(["DRAFT", "IN_REVIEW", "APPROVED", "ARCHIVED"]).optional(),
});

export class PolicyController {
  static async listTemplates(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const framework = queryString(req.query.framework);
      const templates = await PolicyService.listTemplates(framework);
      sendSuccess(res, templates);
    } catch (error) {
      next(error);
    }
  }

  static async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const framework = queryString(req.query.framework);
      const policies = await PolicyService.list(
        req.user!.organizationId,
        framework
      );
      sendSuccess(res, policies);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const policy = await PolicyService.getById(
        req.params.id,
        req.user!.organizationId
      );
      sendSuccess(res, policy);
    } catch (error) {
      next(error);
    }
  }

  static async generate(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = generateSchema.parse(req.body);
      const policy = await PolicyService.generate({
        ...data,
        organizationId: req.user!.organizationId,
        userId: req.user!.userId,
      });
      sendSuccess(res, policy, 201);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = updateSchema.parse(req.body);
      const policy = await PolicyService.update(
        req.params.id,
        req.user!.organizationId,
        data
      );
      sendSuccess(res, policy);
    } catch (error) {
      next(error);
    }
  }
}
