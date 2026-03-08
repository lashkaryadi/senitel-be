import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // ─── FRAMEWORKS ───────────────────────────────────
  const soc2 = await prisma.framework.upsert({
    where: { key: "SOC2" },
    update: {},
    create: {
      key: "SOC2",
      name: "SOC 2 Type II",
      description:
        "Service Organization Control 2 - Trust Services Criteria for security, availability, processing integrity, confidentiality, and privacy.",
      version: "2022",
    },
  });

  const iso27001 = await prisma.framework.upsert({
    where: { key: "ISO27001" },
    update: {},
    create: {
      key: "ISO27001",
      name: "ISO 27001",
      description:
        "International standard for information security management systems (ISMS).",
      version: "2022",
    },
  });

  const hipaa = await prisma.framework.upsert({
    where: { key: "HIPAA" },
    update: {},
    create: {
      key: "HIPAA",
      name: "HIPAA",
      description:
        "Health Insurance Portability and Accountability Act - Standards for protecting sensitive patient health information.",
      version: "2013",
    },
  });

  const gdpr = await prisma.framework.upsert({
    where: { key: "GDPR" },
    update: {},
    create: {
      key: "GDPR",
      name: "GDPR",
      description:
        "General Data Protection Regulation - EU regulation on data protection and privacy.",
      version: "2018",
    },
  });

  // ─── SOC 2 CONTROL DOMAINS & CONTROLS ─────────────

  const soc2Domains = [
    {
      name: "Access Control",
      sortOrder: 1,
      controls: [
        { code: "CC6.1", title: "Logical access security software" },
        { code: "CC6.2", title: "Credentials for infrastructure and software" },
        { code: "CC6.3", title: "User credential management" },
        { code: "CC6.4", title: "Physical access restrictions" },
        { code: "CC6.5", title: "Disposal of physical assets" },
        { code: "CC6.6", title: "External threat protection" },
        { code: "CC6.7", title: "Transmission, movement, and removal restrictions" },
        { code: "CC6.8", title: "Malicious software prevention" },
        { code: "CC6.9", title: "Multi-factor authentication" },
        { code: "CC6.10", title: "Role-based access control" },
        { code: "CC6.11", title: "Access review procedures" },
        { code: "CC6.12", title: "Privileged access management" },
      ],
    },
    {
      name: "Data Protection",
      sortOrder: 2,
      controls: [
        { code: "CC7.1", title: "Configuration management" },
        { code: "CC7.2", title: "Monitoring for anomalies and security events" },
        { code: "CC7.3", title: "Evaluation of security events" },
        { code: "CC7.4", title: "Incident response procedures" },
        { code: "CC7.5", title: "Data encryption at rest" },
        { code: "CC7.6", title: "Data encryption in transit" },
        { code: "CC7.7", title: "Data backup procedures" },
        { code: "CC7.8", title: "Data retention and disposal" },
      ],
    },
    {
      name: "Incident Response",
      sortOrder: 3,
      controls: [
        { code: "CC8.1", title: "Incident response plan" },
        { code: "CC8.2", title: "Incident classification and prioritization" },
        { code: "CC8.3", title: "Incident communication procedures" },
        { code: "CC8.4", title: "Incident containment and eradication" },
        { code: "CC8.5", title: "Post-incident review" },
        { code: "CC8.6", title: "Incident response testing" },
      ],
    },
    {
      name: "Change Management",
      sortOrder: 4,
      controls: [
        { code: "CC9.1", title: "Change management policy" },
        { code: "CC9.2", title: "Change authorization process" },
        { code: "CC9.3", title: "Change testing requirements" },
        { code: "CC9.4", title: "Emergency change procedures" },
        { code: "CC9.5", title: "Change rollback procedures" },
        { code: "CC9.6", title: "Separation of duties in changes" },
        { code: "CC9.7", title: "Code review requirements" },
        { code: "CC9.8", title: "Deployment automation" },
        { code: "CC9.9", title: "Version control management" },
        { code: "CC9.10", title: "Change documentation" },
      ],
    },
    {
      name: "Risk Assessment",
      sortOrder: 5,
      controls: [
        { code: "CC10.1", title: "Risk assessment methodology" },
        { code: "CC10.2", title: "Risk register maintenance" },
        { code: "CC10.3", title: "Risk treatment plans" },
        { code: "CC10.4", title: "Risk appetite and tolerance" },
        { code: "CC10.5", title: "Third-party risk assessments" },
        { code: "CC10.6", title: "Risk monitoring and reporting" },
        { code: "CC10.7", title: "Annual risk review" },
      ],
    },
    {
      name: "Vendor Management",
      sortOrder: 6,
      controls: [
        { code: "CC11.1", title: "Vendor assessment and selection" },
        { code: "CC11.2", title: "Vendor contract requirements" },
        { code: "CC11.3", title: "Vendor monitoring and review" },
        { code: "CC11.4", title: "Vendor incident notification" },
        { code: "CC11.5", title: "Vendor offboarding procedures" },
      ],
    },
  ];

  // ─── CREATE ORG, USER, DOMAINS, CONTROLS ──────────

  const passwordHash = await bcrypt.hash("password123", 12);

  const org = await prisma.organization.upsert({
    where: { domain: "demo.complianceai.com" },
    update: {},
    create: {
      name: "Demo SaaS Company",
      domain: "demo.complianceai.com",
      industry: "SaaS",
      size: "11-50",
      subscriptionTier: "GROWTH",
      auditDate: new Date("2026-04-15"),
      trialEndsAt: new Date("2026-04-01"),
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: "alex@demo.complianceai.com" },
    update: {},
    create: {
      email: "alex@demo.complianceai.com",
      passwordHash,
      firstName: "Alex",
      lastName: "Chen",
      role: "OWNER",
      organizationId: org.id,
    },
  });

  const auditorUser = await prisma.user.upsert({
    where: { email: "john@auditfirm.com" },
    update: {},
    create: {
      email: "john@auditfirm.com",
      passwordHash,
      firstName: "John",
      lastName: "Davis",
      role: "AUDITOR",
      organizationId: org.id,
    },
  });

  const memberUser = await prisma.user.upsert({
    where: { email: "sarah@demo.complianceai.com" },
    update: {},
    create: {
      email: "sarah@demo.complianceai.com",
      passwordHash,
      firstName: "Sarah",
      lastName: "Kim",
      role: "MEMBER",
      organizationId: org.id,
    },
  });

  // Link frameworks to org
  for (const fw of [soc2, iso27001, hipaa, gdpr]) {
    await prisma.organizationFramework.upsert({
      where: {
        organizationId_frameworkId: {
          organizationId: org.id,
          frameworkId: fw.id,
        },
      },
      update: {},
      create: {
        organizationId: org.id,
        frameworkId: fw.id,
        isActive: fw.key === "SOC2",
      },
    });
  }

  // Create SOC 2 domains and controls
  const statuses = [
    "COMPLETED",
    "COMPLETED",
    "COMPLETED",
    "IN_PROGRESS",
    "NOT_STARTED",
    "NEEDS_ATTENTION",
  ] as const;

  for (const domainData of soc2Domains) {
    const domain = await prisma.controlDomain.create({
      data: {
        name: domainData.name,
        sortOrder: domainData.sortOrder,
        frameworkId: soc2.id,
      },
    });

    for (let i = 0; i < domainData.controls.length; i++) {
      const control = domainData.controls[i];
      const statusIndex = Math.min(
        i % statuses.length,
        statuses.length - 1
      );

      await prisma.control.create({
        data: {
          code: control.code,
          title: control.title,
          description: `Implementation requirement for ${control.title}`,
          guidance: `Follow industry best practices for ${control.title.toLowerCase()}.`,
          status: statuses[statusIndex],
          sortOrder: i,
          domainId: domain.id,
          organizationId: org.id,
          assigneeId:
            statusIndex < 3
              ? memberUser.id
              : statusIndex === 3
                ? demoUser.id
                : undefined,
        },
      });
    }
  }

  // ─── INTEGRATIONS ─────────────────────────────────

  await prisma.integration.createMany({
    data: [
      {
        provider: "GITHUB",
        status: "CONNECTED",
        lastSyncAt: new Date(Date.now() - 5 * 60 * 1000),
        organizationId: org.id,
      },
      {
        provider: "AWS",
        status: "CONNECTED",
        lastSyncAt: new Date(Date.now() - 12 * 60 * 1000),
        organizationId: org.id,
      },
      {
        provider: "SLACK",
        status: "PENDING",
        organizationId: org.id,
      },
      {
        provider: "GOOGLE_WORKSPACE",
        status: "DISCONNECTED",
        organizationId: org.id,
      },
    ],
    skipDuplicates: true,
  });

  // ─── ACTIVITIES ───────────────────────────────────

  const activityData = [
    {
      type: "control_completed",
      title: "Access Control policy approved",
      userId: memberUser.id,
      createdAt: new Date(Date.now() - 12 * 60 * 1000),
    },
    {
      type: "evidence_uploaded",
      title: "AWS CloudTrail logs uploaded",
      userId: null,
      createdAt: new Date(Date.now() - 34 * 60 * 1000),
    },
    {
      type: "auditor_request",
      title: "Auditor requested encryption evidence",
      userId: auditorUser.id,
      createdAt: new Date(Date.now() - 60 * 60 * 1000),
    },
    {
      type: "monitoring_alert",
      title: "MFA policy drift detected",
      userId: null,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      type: "policy_generated",
      title: "AI generated Incident Response plan",
      userId: null,
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    },
  ];

  for (const activity of activityData) {
    await prisma.activity.create({
      data: {
        type: activity.type,
        title: activity.title,
        organizationId: org.id,
        userId: activity.userId,
        createdAt: activity.createdAt,
      },
    });
  }

  // ─── AUDIT REQUESTS ───────────────────────────────

  await prisma.auditRequest.createMany({
    data: [
      {
        title: "Provide encryption at rest evidence",
        description:
          "Please provide evidence that data encryption at rest is enabled across all databases and storage systems.",
        status: "OPEN",
        priority: "HIGH",
        dueDate: new Date("2026-03-15"),
        organizationId: org.id,
        createdById: auditorUser.id,
      },
      {
        title: "Access review logs for Q4 2025",
        description: "Submit the quarterly access review logs.",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        dueDate: new Date("2026-03-20"),
        organizationId: org.id,
        createdById: auditorUser.id,
      },
      {
        title: "Incident response test results",
        description: "Share the latest incident response tabletop exercise results.",
        status: "OPEN",
        priority: "MEDIUM",
        organizationId: org.id,
        createdById: auditorUser.id,
      },
    ],
  });

  // ─── MONITORING CHECKS ────────────────────────────

  const checks = [
    { name: "MFA Enforcement", category: "access_control", status: "PASS" },
    { name: "Encryption at Rest", category: "data_protection", status: "PASS" },
    { name: "Access Logging", category: "audit", status: "PASS" },
    { name: "Dependency Vulnerabilities", category: "security", status: "WARNING" },
    { name: "Branch Protection", category: "change_management", status: "PASS" },
    { name: "Secret Scanning", category: "security", status: "PASS" },
    { name: "Backup Verification", category: "business_continuity", status: "FAIL" },
    { name: "SSL Certificate Validity", category: "security", status: "PASS" },
  ];

  for (const check of checks) {
    await prisma.monitoringCheck.create({
      data: {
        name: check.name,
        category: check.category,
        status: check.status as any,
        lastRunAt: new Date(),
        details:
          check.status === "PASS"
            ? "Check passed successfully"
            : check.status === "WARNING"
              ? "Check passed with warnings - review recommended"
              : "Check failed - immediate action required",
        organizationId: org.id,
      },
    });
  }

  // ─── NOTIFICATIONS ────────────────────────────────

  await prisma.notification.createMany({
    data: [
      {
        title: "New audit request",
        message: "John Davis (Auditor) has requested encryption evidence.",
        type: "warning",
        userId: demoUser.id,
        organizationId: org.id,
      },
      {
        title: "Monitoring alert",
        message: "Backup verification check failed. Immediate action required.",
        type: "error",
        userId: demoUser.id,
        organizationId: org.id,
      },
      {
        title: "Policy approved",
        message: "Access Control policy has been approved by the auditor.",
        type: "success",
        isRead: true,
        userId: demoUser.id,
        organizationId: org.id,
      },
    ],
  });

  console.log("Seed complete!");
  console.log("\nDemo credentials:");
  console.log("  Owner:   alex@demo.complianceai.com / password123");
  console.log("  Auditor: john@auditfirm.com / password123");
  console.log("  Member:  sarah@demo.complianceai.com / password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
