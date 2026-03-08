import prisma from "../config/database";
import { NotFoundError } from "../utils/errors";

export class IntegrationService {
  static async list(organizationId: string) {
    return prisma.integration.findMany({
      where: { organizationId },
      orderBy: { provider: "asc" },
    });
  }

  static async connect(
    organizationId: string,
    provider: string,
    accessToken: string,
    refreshToken?: string,
    config?: Record<string, unknown>
  ) {
    return prisma.integration.upsert({
      where: {
        organizationId_provider: {
          organizationId,
          provider: provider as any,
        },
      },
      create: {
        organizationId,
        provider: provider as any,
        status: "CONNECTED",
        accessToken,
        refreshToken,
        config: (config ?? undefined) as any,
        lastSyncAt: new Date(),
      },
      update: {
        status: "CONNECTED",
        accessToken,
        refreshToken,
        config: (config ?? undefined) as any,
        lastSyncAt: new Date(),
      },
    });
  }

  static async disconnect(organizationId: string, provider: string) {
    const integration = await prisma.integration.findFirst({
      where: { organizationId, provider: provider as any },
    });
    if (!integration) throw new NotFoundError("Integration");

    return prisma.integration.update({
      where: { id: integration.id },
      data: {
        status: "DISCONNECTED",
        accessToken: null,
        refreshToken: null,
      },
    });
  }

  static async getStatus(organizationId: string) {
    const allProviders = ["GITHUB", "AWS", "SLACK", "GOOGLE_WORKSPACE"];

    const integrations = await prisma.integration.findMany({
      where: { organizationId },
    });

    return allProviders.map((provider) => {
      const integration = integrations.find((i) => i.provider === provider);
      return {
        provider,
        name: provider === "GOOGLE_WORKSPACE" ? "Google Workspace" : provider.charAt(0) + provider.slice(1).toLowerCase(),
        status: integration?.status || "DISCONNECTED",
        lastSync: integration?.lastSyncAt?.toISOString() || null,
      };
    });
  }
}
