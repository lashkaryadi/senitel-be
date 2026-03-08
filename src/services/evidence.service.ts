import prisma from "../config/database";
import { NotFoundError } from "../utils/errors";

export class EvidenceService {
  static async list(organizationId: string, query: {
    source?: string;
    controlId?: string;
    search?: string;
  }) {
    const where: any = { organizationId };
    if (query.source) where.source = query.source;
    if (query.controlId) {
      where.controls = { some: { controlId: query.controlId } };
    }
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: "insensitive" } },
        { description: { contains: query.search, mode: "insensitive" } },
      ];
    }

    return prisma.evidence.findMany({
      where,
      include: {
        uploadedBy: {
          select: { id: true, firstName: true, lastName: true },
        },
        controls: {
          include: { control: { select: { id: true, code: true, title: true } } },
        },
        _count: { select: { versions: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  static async getById(evidenceId: string, organizationId: string) {
    const evidence = await prisma.evidence.findFirst({
      where: { id: evidenceId, organizationId },
      include: {
        uploadedBy: {
          select: { id: true, firstName: true, lastName: true },
        },
        controls: {
          include: { control: true },
        },
        versions: { orderBy: { version: "desc" } },
      },
    });
    if (!evidence) throw new NotFoundError("Evidence");
    return evidence;
  }

  static async create(data: {
    title: string;
    description?: string;
    fileName?: string;
    filePath?: string;
    fileSize?: number;
    mimeType?: string;
    source?: string;
    organizationId: string;
    uploadedById: string;
    controlIds?: string[];
  }) {
    const evidence = await prisma.evidence.create({
      data: {
        title: data.title,
        description: data.description,
        fileName: data.fileName,
        filePath: data.filePath,
        fileSize: data.fileSize,
        mimeType: data.mimeType,
        source: (data.source as any) || "MANUAL",
        organizationId: data.organizationId,
        uploadedById: data.uploadedById,
      },
    });

    // Map to controls
    if (data.controlIds?.length) {
      await prisma.controlEvidence.createMany({
        data: data.controlIds.map((controlId) => ({
          controlId,
          evidenceId: evidence.id,
        })),
      });
    }

    // Create version record
    await prisma.evidenceVersion.create({
      data: {
        evidenceId: evidence.id,
        version: 1,
        fileName: data.fileName,
        filePath: data.filePath,
        fileSize: data.fileSize,
        changeNote: "Initial upload",
      },
    });

    return evidence;
  }

  static async mapToControls(
    evidenceId: string,
    controlIds: string[],
    organizationId: string
  ) {
    const evidence = await prisma.evidence.findFirst({
      where: { id: evidenceId, organizationId },
    });
    if (!evidence) throw new NotFoundError("Evidence");

    // Remove existing mappings
    await prisma.controlEvidence.deleteMany({ where: { evidenceId } });

    // Create new mappings
    await prisma.controlEvidence.createMany({
      data: controlIds.map((controlId) => ({
        controlId,
        evidenceId,
      })),
    });

    return this.getById(evidenceId, organizationId);
  }

  static async delete(evidenceId: string, organizationId: string) {
    const evidence = await prisma.evidence.findFirst({
      where: { id: evidenceId, organizationId },
    });
    if (!evidence) throw new NotFoundError("Evidence");

    await prisma.evidence.delete({ where: { id: evidenceId } });
  }
}
