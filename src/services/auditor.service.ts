import prisma from "../config/database";
import { NotFoundError } from "../utils/errors";

export class AuditorService {
  // Audit Requests
  static async listRequests(organizationId: string, status?: string) {
    const where: any = { organizationId };
    if (status) where.status = status;

    return prisma.auditRequest.findMany({
      where,
      include: {
        createdBy: {
          select: { id: true, firstName: true, lastName: true, role: true },
        },
        respondedBy: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  static async createRequest(data: {
    title: string;
    description?: string;
    priority?: string;
    dueDate?: string;
    organizationId: string;
    createdById: string;
  }) {
    return prisma.auditRequest.create({
      data: {
        title: data.title,
        description: data.description,
        priority: (data.priority as any) || "MEDIUM",
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        organizationId: data.organizationId,
        createdById: data.createdById,
      },
      include: {
        createdBy: {
          select: { id: true, firstName: true, lastName: true, role: true },
        },
      },
    });
  }

  static async respondToRequest(
    requestId: string,
    organizationId: string,
    userId: string,
    response: string,
    status?: string
  ) {
    const request = await prisma.auditRequest.findFirst({
      where: { id: requestId, organizationId },
    });
    if (!request) throw new NotFoundError("Audit Request");

    return prisma.auditRequest.update({
      where: { id: requestId },
      data: {
        response,
        respondedById: userId,
        status: (status as any) || "RESOLVED",
        resolvedAt: status === "RESOLVED" ? new Date() : undefined,
      },
    });
  }

  // Messages
  static async listMessages(
    organizationId: string,
    channel = "general",
    limit = 50
  ) {
    return prisma.message.findMany({
      where: { organizationId, channel },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            role: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    });
  }

  static async sendMessage(data: {
    content: string;
    channel?: string;
    organizationId: string;
    senderId: string;
  }) {
    return prisma.message.create({
      data: {
        content: data.content,
        channel: data.channel || "general",
        organizationId: data.organizationId,
        senderId: data.senderId,
      },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            role: true,
            avatarUrl: true,
          },
        },
      },
    });
  }
}
