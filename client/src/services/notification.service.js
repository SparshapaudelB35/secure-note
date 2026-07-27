import { api } from "./api";

export const notificationService = {
  list: (limit = 20) => api.get("/notifications", { params: { limit } }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
};
