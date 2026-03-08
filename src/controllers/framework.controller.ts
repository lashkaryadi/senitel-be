import prisma from "../config/database";
import { Response, NextFunction } from "express";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";
import { queryString } from "../utils/errors";

export class FrameworkController {
  static async list(_req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const frameworks = await prisma.framework.findMany({
        include: {
          _count: { select: { controlDomains: true } },
        },
      });
      sendSuccess(res, frameworks);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const framework = await prisma.framework.findUnique({
        where: { id: req.params.id },
        include: {
          controlDomains: {
            include: {
              controls: {
                where: { organizationId: req.user!.organizationId },
              },
            },
            orderBy: { sortOrder: "asc" },
          },
        },
      });
      sendSuccess(res, framework);
    } catch (error) {
      next(error);
    }
  }

  static async getOrgFrameworks(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const orgFrameworks = await prisma.organizationFramework.findMany({
        where: { organizationId: req.user!.organizationId },
        include: { framework: true },
      });
      sendSuccess(res, orgFrameworks);
    } catch (error) {
      next(error);
    }
  }

  static async toggleOrgFramework(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { frameworkId, isActive } = req.body;
      const result = await prisma.organizationFramework.upsert({
        where: {
          organizationId_frameworkId: {
            organizationId: req.user!.organizationId,
            frameworkId,
          },
        },
        create: {
          organizationId: req.user!.organizationId,
          frameworkId,
          isActive,
        },
        update: { isActive },
        include: { framework: true },
      });
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }
}
