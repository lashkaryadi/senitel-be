import OpenAI from "openai";
import prisma from "../config/database";
import { config } from "../config";
import { NotFoundError, AppError } from "../utils/errors";

const openai = new OpenAI({ apiKey: config.openai.apiKey });

const FRAMEWORK_TEMPLATES: Record<string, string[]> = {
  SOC2: [
    "Information Security Policy",
    "Access Control Policy",
    "Change Management Policy",
    "Incident Response Plan",
    "Risk Assessment Policy",
    "Data Classification Policy",
    "Business Continuity Plan",
    "Vendor Management Policy",
    "Acceptable Use Policy",
    "Encryption Policy",
  ],
  ISO27001: [
    "Information Security Management System (ISMS) Policy",
    "Risk Treatment Plan",
    "Statement of Applicability",
    "Access Control Policy",
    "Asset Management Policy",
    "Cryptography Policy",
    "Physical Security Policy",
    "Operations Security Policy",
    "Communications Security Policy",
    "Supplier Relationships Policy",
  ],
  HIPAA: [
    "Privacy Policy",
    "Security Policy",
    "Breach Notification Policy",
    "Access Control Policy",
    "Audit Control Policy",
    "Integrity Policy",
    "Transmission Security Policy",
    "Business Associate Agreement Template",
  ],
  GDPR: [
    "Data Protection Policy",
    "Data Processing Agreement",
    "Privacy Impact Assessment Template",
    "Data Subject Rights Policy",
    "Data Breach Response Plan",
    "Cookie Policy",
    "Data Retention Policy",
    "International Data Transfer Policy",
  ],
};

export class PolicyService {
  static async listTemplates(framework?: string) {
    if (framework && FRAMEWORK_TEMPLATES[framework]) {
      return FRAMEWORK_TEMPLATES[framework].map((name, i) => ({
        id: `${framework}-${i}`,
        name,
        framework,
      }));
    }
    return Object.entries(FRAMEWORK_TEMPLATES).flatMap(([fw, templates]) =>
      templates.map((name, i) => ({ id: `${fw}-${i}`, name, framework: fw }))
    );
  }

  static async list(organizationId: string, framework?: string) {
    const where: any = { organizationId };
    if (framework) where.framework = framework;

    return prisma.policy.findMany({
      where,
      include: {
        createdBy: {
          select: { id: true, firstName: true, lastName: true },
        },
        _count: { select: { versions: true } },
      },
      orderBy: { updatedAt: "desc" },
    });
  }

  static async getById(policyId: string, organizationId: string) {
    const policy = await prisma.policy.findFirst({
      where: { id: policyId, organizationId },
      include: {
        createdBy: {
          select: { id: true, firstName: true, lastName: true },
        },
        versions: { orderBy: { version: "desc" } },
      },
    });
    if (!policy) throw new NotFoundError("Policy");
    return policy;
  }

  static async generate(data: {
    title: string;
    framework: string;
    companyName: string;
    industry?: string;
    additionalContext?: string;
    organizationId: string;
    userId: string;
  }) {
    if (!config.openai.apiKey) {
      // Return a template-based policy if no API key
      const content = this.generateTemplatePolicy(data);
      return this.createPolicy({
        ...data,
        content,
        aiGenerated: true,
      });
    }

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `You are an expert compliance consultant specializing in ${data.framework} frameworks. Generate a comprehensive, production-ready policy document. Include all necessary sections, responsibilities, procedures, and compliance requirements. Format in Markdown.`,
          },
          {
            role: "user",
            content: `Generate a "${data.title}" policy document for ${data.companyName}, a ${data.industry || "SaaS"} company pursuing ${data.framework} compliance.\n\n${data.additionalContext ? `Additional context: ${data.additionalContext}` : ""}`,
          },
        ],
        max_tokens: 4000,
        temperature: 0.3,
      });

      const content =
        completion.choices[0]?.message?.content || "Policy generation failed.";

      return this.createPolicy({
        ...data,
        content,
        aiGenerated: true,
      });
    } catch (error) {
      // Fallback to template if OpenAI fails
      const content = this.generateTemplatePolicy(data);
      return this.createPolicy({
        ...data,
        content,
        aiGenerated: true,
      });
    }
  }

  static async update(
    policyId: string,
    organizationId: string,
    data: { content?: string; title?: string; status?: string }
  ) {
    const policy = await prisma.policy.findFirst({
      where: { id: policyId, organizationId },
    });
    if (!policy) throw new NotFoundError("Policy");

    // Save current version before updating
    if (data.content && data.content !== policy.content) {
      await prisma.policyVersion.create({
        data: {
          policyId,
          version: policy.version,
          content: policy.content,
          changeNote: "Auto-saved before update",
        },
      });
    }

    return prisma.policy.update({
      where: { id: policyId },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.content && {
          content: data.content,
          version: { increment: 1 },
        }),
        ...(data.status && { status: data.status as any }),
      },
    });
  }

  private static async createPolicy(data: {
    title: string;
    framework: string;
    content: string;
    aiGenerated: boolean;
    organizationId: string;
    userId: string;
  }) {
    return prisma.policy.create({
      data: {
        title: data.title,
        content: data.content,
        framework: data.framework as any,
        aiGenerated: data.aiGenerated,
        organizationId: data.organizationId,
        createdById: data.userId,
      },
      include: {
        createdBy: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });
  }

  private static generateTemplatePolicy(data: {
    title: string;
    framework: string;
    companyName: string;
    industry?: string;
  }): string {
    return `# ${data.title}

## 1. Purpose
This policy establishes the requirements for ${data.title.toLowerCase()} at ${data.companyName} in accordance with ${data.framework} compliance standards.

## 2. Scope
This policy applies to all employees, contractors, and third-party service providers of ${data.companyName} who access, process, or manage information systems and data.

## 3. Policy Statement
${data.companyName} is committed to maintaining the highest standards of ${data.title.toLowerCase().replace(" policy", "")} to protect our customers, employees, and business operations.

## 4. Roles and Responsibilities

### 4.1 Executive Management
- Approve and champion this policy
- Allocate necessary resources for implementation
- Review policy effectiveness annually

### 4.2 Security Team
- Implement and maintain controls defined in this policy
- Monitor compliance and report violations
- Conduct periodic assessments

### 4.3 All Employees
- Comply with the requirements of this policy
- Report any suspected violations or incidents
- Complete required training

## 5. Requirements

### 5.1 General Requirements
- [Define specific requirements based on your organization's needs]
- All systems must comply with this policy within 90 days of publication
- Exceptions must be documented and approved by the Security Team

### 5.2 Technical Controls
- [Define technical controls specific to this policy area]
- Controls must be tested at least annually
- Results must be documented and remediated

## 6. Compliance
Violations of this policy may result in disciplinary action up to and including termination of employment or contract.

## 7. Review
This policy will be reviewed annually or when significant changes occur to the business or regulatory environment.

## 8. Document Control
- **Version:** 1.0
- **Status:** Draft
- **Framework:** ${data.framework}
- **Owner:** Security Team
- **Last Reviewed:** ${new Date().toISOString().split("T")[0]}

---
*This document was generated as a starting template. Please review and customize it to match your organization's specific requirements and compliance needs.*
`;
  }
}
