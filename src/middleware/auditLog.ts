import { Prisma } from "@prisma/client";
import prisma from "../config/database";
import { AuthRequest } from "../types";

export async function auditLog(
  action: string,
  entity: string,
  entityId: string | undefined,
  details: Record<string, unknown> | undefined,
  req: AuthRequest
) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entity,
        entityId,
        details: (details ?? Prisma.JsonNull) as any,
        userId: req.user?.userId,
        organizationId: req.user?.organizationId,
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      },
    });
  } catch (error) {
    console.error("Audit log error:", error);
  }
}
