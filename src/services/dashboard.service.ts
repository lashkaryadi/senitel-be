import prisma from "../config/database";
import { ControlDomainSummary, DashboardStats } from "../types";
import { differenceInDays } from "date-fns";

export class DashboardService {
  static async getStats(
    organizationId: string,
    frameworkKey?: string
  ): Promise<DashboardStats> {
    const org = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    // Get active framework
    const activeFramework = frameworkKey
      ? await prisma.framework.findFirst({ where: { key: frameworkKey as any } })
      : await prisma.framework.findFirst({
          where: {
            organizations: {
              some: { organizationId, isActive: true },
            },
          },
        });

    // Get control domains with stats
    const controlDomains = await this.getControlDomainStats(
      organizationId,
      activeFramework?.id
    );

    // Calculate readiness score
    const totalControls = controlDomains.reduce((sum, d) => sum + d.total, 0);
    const completedControls = controlDomains.reduce(
      (sum, d) => sum + d.completed,
      0
    );
    const readinessScore =
      totalControls > 0 ? Math.round((completedControls / totalControls) * 100) : 0;

    // Open audit requests
    const openRequests = await prisma.auditRequest.count({
      where: { organizationId, status: { in: ["OPEN", "IN_PROGRESS"] } },
    });

    // Evidence count
    const evidenceCount = await prisma.evidence.count({
      where: { organizationId },
    });

    // Days until audit
    const daysUntilAudit = org?.auditDate
      ? differenceInDays(org.auditDate, new Date())
      : null;

    return {
      readinessScore,
      framework: activeFramework?.name || "SOC 2 Type II",
      auditDate: org?.auditDate?.toISOString() || null,
      daysUntilAudit,
      openRequests,
      evidenceCount,
      controlDomains,
    };
  }

  static async getControlDomainStats(
    organizationId: string,
    frameworkId?: string
  ): Promise<ControlDomainSummary[]> {
    const whereClause: any = {
      organizationId,
    };

    if (frameworkId) {
      whereClause.domain = { frameworkId };
    }

    const domains = await prisma.controlDomain.findMany({
      where: frameworkId ? { frameworkId } : {},
      include: {
        controls: {
          where: { organizationId },
        },
      },
      orderBy: { sortOrder: "asc" },
    });

    return domains.map((domain) => ({
      id: domain.id,
      name: domain.name,
      total: domain.controls.length,
      completed: domain.controls.filter((c) => c.status === "COMPLETED").length,
      inProgress: domain.controls.filter((c) => c.status === "IN_PROGRESS")
        .length,
      needsAttention: domain.controls.filter(
        (c) => c.status === "NEEDS_ATTENTION"
      ).length,
    }));
  }

  static async getRecentActivity(organizationId: string, limit = 10) {
    return prisma.activity.findMany({
      where: { organizationId },
      include: {
        user: { select: { firstName: true, lastName: true, role: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }
}
