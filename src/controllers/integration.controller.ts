import { Response, NextFunction } from "express";
import { IntegrationService } from "../services/integration.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";

export class IntegrationController {
  static async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const integrations = await IntegrationService.list(
        req.user!.organizationId
      );
      sendSuccess(res, integrations);
    } catch (error) {
      next(error);
    }
  }

  static async getStatus(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const status = await IntegrationService.getStatus(
        req.user!.organizationId
      );
      sendSuccess(res, status);
    } catch (error) {
      next(error);
    }
  }

  static async connect(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { provider, accessToken, refreshToken, config } = req.body;
      const integration = await IntegrationService.connect(
        req.user!.organizationId,
        provider,
        accessToken,
        refreshToken,
        config
      );
      sendSuccess(res, integration);
    } catch (error) {
      next(error);
    }
  }

  static async disconnect(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const integration = await IntegrationService.disconnect(
        req.user!.organizationId,
        req.params.provider
      );
      sendSuccess(res, integration);
    } catch (error) {
      next(error);
    }
  }
}
