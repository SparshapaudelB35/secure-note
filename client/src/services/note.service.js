import { api } from "./api";
export const noteService = {
  list: (params) => api.get("/notes", { params }),
  get: (id) => api.get(`/notes/${id}`),
  create: (note) => api.post("/notes", note),
  update: (id, note) => api.patch(`/notes/${id}`, note),
  remove: (id) => api.delete(`/notes/${id}`),
  shared: () => api.get("/notes/shared"),
  public: () => api.get("/notes/public"),
  globalSearch: (search) => api.get("/notes/global-search", { params: { search } }),
  uploadPdf: (id, file) => {
    const form = new FormData();
    form.append("file", file);
    return api.post(`/uploads/notes/${id}/file`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  downloadPdf: (id) =>
    api.get(`/uploads/notes/${id}/file`, {
      responseType: "blob",
      transformResponse: [(data) => data],
    }),
};
