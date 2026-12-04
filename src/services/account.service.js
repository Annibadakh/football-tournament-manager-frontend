import { request } from "@/services/request";

// Admin side of account deletion requests
export const listDeletionRequests = (params, options) =>
  request({ method: "get", url: "/account-deletion-requests", params }, options);

export const decideDeletionRequest = (requestId, data) =>
  request({ method: "patch", url: `/account-deletion-requests/${requestId}`, data });

// Superadmin only
export const listAuditLogs = (params, options) =>
  request({ method: "get", url: "/audit-logs", params }, options);
