import { Response, NextFunction } from "express";
import { z } from "zod";
import { AuditorService } from "../services/auditor.service";
import { sendSuccess } from "../utils/response";
import { AuthRequest } from "../types";
import { queryString } from "../utils/errors";

const createRequestSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).optional(),
  dueDate: z.string().optional(),
});

const respondSchema = z.object({
  response: z.string().min(1),
  status: z.enum(["IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
});

const sendMessageSchema = z.object({
  content: z.string().min(1),
  channel: z.string().optional(),
});

export class AuditorController {
  static async listRequests(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const status = queryString(req.query.status);
      const requests = await AuditorService.listRequests(
        req.user!.organizationId,
        status
      );
      sendSuccess(res, requests);
    } catch (error) {
      next(error);
    }
  }

  static async createRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = createRequestSchema.parse(req.body);
      const request = await AuditorService.createRequest({
        ...data,
        organizationId: req.user!.organizationId,
        createdById: req.user!.userId,
      });
      sendSuccess(res, request, 201);
    } catch (error) {
      next(error);
    }
  }

  static async respondToRequest(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { response, status } = respondSchema.parse(req.body);
      const result = await AuditorService.respondToRequest(
        req.params.id,
        req.user!.organizationId,
        req.user!.userId,
        response,
        status
      );
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  }

  static async listMessages(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const channel = queryString(req.query.channel);
      const limitStr = queryString(req.query.limit);
      const messages = await AuditorService.listMessages(
        req.user!.organizationId,
        channel,
        limitStr ? parseInt(limitStr) : 50
      );
      sendSuccess(res, messages);
    } catch (error) {
      next(error);
    }
  }

  static async sendMessage(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { content, channel } = sendMessageSchema.parse(req.body);
      const message = await AuditorService.sendMessage({
        content,
        channel,
        organizationId: req.user!.organizationId,
        senderId: req.user!.userId,
      });
      sendSuccess(res, message, 201);
    } catch (error) {
      next(error);
    }
  }
}
