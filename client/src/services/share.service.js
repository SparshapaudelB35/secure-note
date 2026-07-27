import { api } from "./api";
export const shareService = {
  list: (noteId) => api.get(`/shares/${noteId}/shares`),
  share: (noteId, data) => api.post(`/shares/${noteId}/shares`, data),
  revoke: (noteId, shareId) => api.delete(`/shares/${noteId}/shares/${shareId}`),
};
