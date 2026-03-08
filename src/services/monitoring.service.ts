import prisma from "../config/database";

export class MonitoringService {
  static async listChecks(organizationId: string, category?: string) {
    const where: any = { organizationId };
    if (category) where.category = category;

    return prisma.monitoringCheck.findMany({
      where,
      orderBy: [{ status: "asc" }, { lastRunAt: "desc" }],
    });
  }

  static async runChecks(organizationId: string) {
    // Get all integrations for this org
    const integrations = await prisma.integration.findMany({
      where: { organizationId, status: "CONNECTED" },
    });

    const checkResults: any[] = [];

    // Simulated monitoring checks based on connected integrations
    const baseChecks = [
      {
        name: "MFA Enforcement",
        category: "access_control",
        description: "Verify MFA is enabled for all users",
      },
      {
        name: "Encryption at Rest",
        category: "data_protection",
        description: "Verify data encryption at rest is enabled",
      },
      {
        name: "Access Logging",
        category: "audit",
        description: "Verify audit logging is enabled",
      },
      {
        name: "Dependency Vulnerabilities",
        category: "security",
        description: "Check for known vulnerabilities in dependencies",
      },
      {
        name: "Branch Protection",
        category: "change_management",
        description: "Verify branch protection rules are in place",
      },
      {
        name: "Secret Scanning",
        category: "security",
        description: "Verify secret scanning is enabled in repositories",
      },
      {
        name: "Backup Verification",
        category: "business_continuity",
        description: "Verify backup systems are operational",
      },
      {
        name: "SSL Certificate Validity",
        category: "security",
        description: "Verify SSL certificates are valid and not expiring",
      },
    ];

    for (const check of baseChecks) {
      const existing = await prisma.monitoringCheck.findFirst({
        where: { organizationId, name: check.name },
      });

      // Simulate check results
      const statuses = ["PASS", "PASS", "PASS", "WARNING", "FAIL"] as const;
      const status = statuses[Math.floor(Math.random() * statuses.length)];

      if (existing) {
        const updated = await prisma.monitoringCheck.update({
          where: { id: existing.id },
          data: {
            status,
            lastRunAt: new Date(),
            details:
              status === "PASS"
                ? "Check passed successfully"
                : status === "WARNING"
                  ? "Check passed with warnings - review recommended"
                  : "Check failed - immediate action required",
          },
        });
        checkResults.push(updated);
      } else {
        const created = await prisma.monitoringCheck.create({
          data: {
            ...check,
            status,
            organizationId,
            lastRunAt: new Date(),
            details:
              status === "PASS"
                ? "Check passed successfully"
                : status === "WARNING"
                  ? "Check passed with warnings - review recommended"
                  : "Check failed - immediate action required",
          },
        });
        checkResults.push(created);
      }
    }

    return checkResults;
  }

  static async getSummary(organizationId: string) {
    const checks = await prisma.monitoringCheck.findMany({
      where: { organizationId },
    });

    return {
      total: checks.length,
      passing: checks.filter((c) => c.status === "PASS").length,
      warnings: checks.filter((c) => c.status === "WARNING").length,
      failing: checks.filter((c) => c.status === "FAIL").length,
      skipped: checks.filter((c) => c.status === "SKIPPED").length,
      lastRun: checks.reduce((latest, c) => {
        if (!c.lastRunAt) return latest;
        if (!latest) return c.lastRunAt;
        return c.lastRunAt > latest ? c.lastRunAt : latest;
      }, null as Date | null),
    };
  }
}
