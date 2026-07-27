import { api } from "./api";
export const adminService = {
  stats: () => api.get("/admin/statistics"),
  users: (search) => api.get("/admin/users", { params: search ? { search } : {} }),
  activities: (params) => api.get("/admin/activities", { params }),
  alerts: (status) => api.get("/admin/security-alerts", { params: status ? { status } : {} }),
  updateUserStatus: (id, status) => api.patch(`/admin/users/${id}/status`, { status }),
  recoverUser: (id, action, identityVerified = false) =>
    api.patch(`/admin/users/${id}/recovery`, { action, identityVerified }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  updateAlert: (id, data) => api.patch(`/admin/security-alerts/${id}`, data),
  blockedIps: () => api.get("/admin/blocked-ips"),
  blockIp: (data) => api.post("/admin/blocked-ips", data),
  unblockIp: (id) => api.delete(`/admin/blocked-ips/${id}`),
  storage: () => api.get("/admin/storage"),
  report: (type) =>
    api.get("/admin/reports", {
      params: { type },
      responseType: "blob",
      transformResponse: [(data) => data],
    }),
};
