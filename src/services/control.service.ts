import prisma from "../config/database";
import { NotFoundError } from "../utils/errors";

export class ControlService {
  static async listByFramework(organizationId: string, frameworkKey?: string) {
    const where: any = { organizationId };
    if (frameworkKey) {
      const fw = await prisma.framework.findFirst({
        where: { key: frameworkKey as any },
      });
      if (fw) {
        where.domain = { frameworkId: fw.id };
      }
    }

    return prisma.control.findMany({
      where,
      include: {
        domain: true,
        assignee: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        evidence: { include: { evidence: true } },
        _count: { select: { evidence: true, comments: true } },
      },
      orderBy: [{ domain: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    });
  }

  static async getById(controlId: string, organizationId: string) {
    const control = await prisma.control.findFirst({
      where: { id: controlId, organizationId },
      include: {
        domain: true,
        assignee: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        evidence: { include: { evidence: true } },
        comments: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!control) throw new NotFoundError("Control");
    return control;
  }

  static async updateStatus(
    controlId: string,
    organizationId: string,
    status: string,
    assigneeId?: string
  ) {
    const control = await prisma.control.findFirst({
      where: { id: controlId, organizationId },
    });
    if (!control) throw new NotFoundError("Control");

    return prisma.control.update({
      where: { id: controlId },
      data: {
        status: status as any,
        ...(assigneeId !== undefined && { assigneeId }),
      },
      include: { domain: true },
    });
  }

  static async addComment(
    controlId: string,
    organizationId: string,
    content: string,
    author: string
  ) {
    const control = await prisma.control.findFirst({
      where: { id: controlId, organizationId },
    });
    if (!control) throw new NotFoundError("Control");

    return prisma.controlComment.create({
      data: { controlId, content, author },
    });
  }

  static async getDomains(organizationId: string, frameworkKey?: string) {
    const where: any = {};
    if (frameworkKey) {
      const fw = await prisma.framework.findFirst({
        where: { key: frameworkKey as any },
      });
      if (fw) where.frameworkId = fw.id;
    }

    const domains = await prisma.controlDomain.findMany({
      where,
      include: {
        controls: { where: { organizationId } },
        framework: true,
      },
      orderBy: { sortOrder: "asc" },
    });

    return domains.map((d) => ({
      id: d.id,
      name: d.name,
      description: d.description,
      framework: d.framework.name,
      total: d.controls.length,
      completed: d.controls.filter((c) => c.status === "COMPLETED").length,
      inProgress: d.controls.filter((c) => c.status === "IN_PROGRESS").length,
      needsAttention: d.controls.filter((c) => c.status === "NEEDS_ATTENTION").length,
      notStarted: d.controls.filter((c) => c.status === "NOT_STARTED").length,
    }));
  }
}
