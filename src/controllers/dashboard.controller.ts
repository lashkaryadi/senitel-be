import { Response, NextFunction } from "express";
import { DashboardService } from "../services/dashboard.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";
import { queryString } from "../utils/errors";

export class DashboardController {
  static async getStats(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const framework = queryString(req.query.framework);
      const stats = await DashboardService.getStats(
        req.user!.organizationId,
        framework
      );
      sendSuccess(res, stats);
    } catch (error) {
      next(error);
    }
  }

  static async getActivity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const limitStr = queryString(req.query.limit);
      const limit = limitStr ? parseInt(limitStr) : 10;
      const activities = await DashboardService.getRecentActivity(
        req.user!.organizationId,
        limit
      );
      sendSuccess(res, activities);
    } catch (error) {
      next(error);
    }
  }
}
