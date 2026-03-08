import { Response, NextFunction } from "express";
import { MonitoringService } from "../services/monitoring.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";
import { queryString } from "../utils/errors";

export class MonitoringController {
  static async listChecks(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const category = queryString(req.query.category);
      const checks = await MonitoringService.listChecks(
        req.user!.organizationId,
        category
      );
      sendSuccess(res, checks);
    } catch (error) {
      next(error);
    }
  }

  static async runChecks(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const results = await MonitoringService.runChecks(
        req.user!.organizationId
      );
      sendSuccess(res, results);
    } catch (error) {
      next(error);
    }
  }

  static async getSummary(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const summary = await MonitoringService.getSummary(
        req.user!.organizationId
      );
      sendSuccess(res, summary);
    } catch (error) {
      next(error);
    }
  }
}
