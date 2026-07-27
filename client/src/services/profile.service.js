import { api } from "./api";
export const profileService = {
  get: () => api.get("/users/profile"),
  update: (profile) => api.patch("/users/profile", profile),
  deleteAccount: (password) => api.delete("/users/profile", { data: { password } }),
  uploadAvatar: (file) => {
    const form = new FormData();
    form.append("avatar", file);
    return api.post("/users/profile/avatar", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  changePassword: (data) => api.post("/auth/change-password", data),
};
