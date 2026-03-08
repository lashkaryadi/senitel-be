import prisma from "../config/database";

export class GapAnalysisService {
  static async list(organizationId: string, framework?: string) {
    const where: any = { organizationId };
    if (framework) where.framework = framework;

    return prisma.gapAnalysis.findMany({
      where,
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    });
  }

  static async runAnalysis(organizationId: string, frameworkKey: string) {
    const framework = await prisma.framework.findFirst({
      where: { key: frameworkKey as any },
      include: {
        controlDomains: {
          include: {
            controls: { where: { organizationId } },
          },
        },
      },
    });

    if (!framework) return [];

    // Find gaps: controls not started or needing attention
    const gaps: any[] = [];

    for (const domain of framework.controlDomains) {
      for (const control of domain.controls) {
        if (
          control.status === "NOT_STARTED" ||
          control.status === "NEEDS_ATTENTION"
        ) {
          // Check if gap already exists
          const existing = await prisma.gapAnalysis.findFirst({
            where: {
              organizationId,
              controlCode: control.code,
              framework: frameworkKey as any,
            },
          });

          if (!existing) {
            const gap = await prisma.gapAnalysis.create({
              data: {
                framework: frameworkKey as any,
                controlCode: control.code,
                controlName: control.title,
                gap: `Control "${control.title}" (${control.code}) in ${domain.name} is ${control.status === "NOT_STARTED" ? "not yet implemented" : "flagged as needing attention"}.`,
                impact: control.status === "NEEDS_ATTENTION" ? "High" : "Medium",
                effort: "Medium",
                priority:
                  control.status === "NEEDS_ATTENTION" ? "HIGH" : "MEDIUM",
                remediation: `Implement the required controls for ${control.title}. Assign a team member, collect evidence, and document the implementation.`,
                organizationId,
                status: control.status as any,
              },
            });
            gaps.push(gap);
          } else {
            gaps.push(existing);
          }
        }
      }
    }

    return gaps;
  }

  static async updateGap(
    gapId: string,
    organizationId: string,
    data: {
      status?: string;
      remediation?: string;
      priority?: string;
      deadline?: string;
      estimatedCost?: string;
    }
  ) {
    return prisma.gapAnalysis.update({
      where: { id: gapId },
      data: {
        ...(data.status && { status: data.status as any }),
        ...(data.remediation && { remediation: data.remediation }),
        ...(data.priority && { priority: data.priority as any }),
        ...(data.deadline && { deadline: new Date(data.deadline) }),
        ...(data.estimatedCost && { estimatedCost: data.estimatedCost }),
      },
    });
  }

  static async getSummary(organizationId: string) {
    const gaps = await prisma.gapAnalysis.findMany({
      where: { organizationId },
    });

    return {
      total: gaps.length,
      critical: gaps.filter((g) => g.priority === "CRITICAL").length,
      high: gaps.filter((g) => g.priority === "HIGH").length,
      medium: gaps.filter((g) => g.priority === "MEDIUM").length,
      low: gaps.filter((g) => g.priority === "LOW").length,
      resolved: gaps.filter((g) => g.status === "COMPLETED").length,
      inProgress: gaps.filter((g) => g.status === "IN_PROGRESS").length,
    };
  }
}
