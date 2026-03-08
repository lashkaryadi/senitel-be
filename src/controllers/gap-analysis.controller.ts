import { Response, NextFunction } from "express";
import { GapAnalysisService } from "../services/gap-analysis.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";
import { queryString } from "../utils/errors";

export class GapAnalysisController {
  static async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const framework = queryString(req.query.framework);
      const gaps = await GapAnalysisService.list(
        req.user!.organizationId,
        framework
      );
      sendSuccess(res, gaps);
    } catch (error) {
      next(error);
    }
  }

  static async runAnalysis(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { framework } = req.body;
      const gaps = await GapAnalysisService.runAnalysis(
        req.user!.organizationId,
        framework || "SOC2"
      );
      sendSuccess(res, gaps);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const gap = await GapAnalysisService.updateGap(
        req.params.id,
        req.user!.organizationId,
        req.body
      );
      sendSuccess(res, gap);
    } catch (error) {
      next(error);
    }
  }

  static async getSummary(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const summary = await GapAnalysisService.getSummary(
        req.user!.organizationId
      );
      sendSuccess(res, summary);
    } catch (error) {
      next(error);
    }
  }
}
