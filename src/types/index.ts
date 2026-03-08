import { Request } from "express";

export interface AuthPayload {
  userId: string;
  organizationId: string;
  role: string;
}

export interface AuthRequest extends Request<{ [key: string]: string }> {
  user?: AuthPayload;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  sort?: string;
  order?: "asc" | "desc";
}

export interface DashboardStats {
  readinessScore: number;
  framework: string;
  auditDate: string | null;
  daysUntilAudit: number | null;
  openRequests: number;
  evidenceCount: number;
  controlDomains: ControlDomainSummary[];
}

export interface ControlDomainSummary {
  id: string;
  name: string;
  total: number;
  completed: number;
  inProgress: number;
  needsAttention: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
