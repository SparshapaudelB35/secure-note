import { api } from "./api";
export const authService = {
  login: (credentials) => api.post("/auth/login", credentials),
  requestPasswordless: (email) => api.post("/auth/passwordless/request", { email }),
  verifyPasswordless: (data) => api.post("/auth/passwordless/verify", data),
  register: (account) => api.post("/auth/register", account),
  verifyMfa: (data) => api.post("/auth/verify-mfa", data),
  resendMfa: (email) => api.post("/auth/resend-mfa", { email }),
  logout: () => api.post("/auth/logout"),
  currentUser: () => api.get("/auth/me"),
};
