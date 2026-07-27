import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_URL || "/api";

export const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 10000,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

function readCookie(name) {
  return document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.split("=")
    .slice(1)
    .join("=");
}

api.interceptors.request.use((config) => {
  if (!["get", "head", "options"].includes(config.method?.toLowerCase())) {
    const csrfToken = readCookie("csrfToken");
    if (csrfToken) config.headers["X-CSRF-Token"] = decodeURIComponent(csrfToken);
  }
  return config;
});

export function getAssetUrl(assetPath) {
  if (!assetPath) return null;
  const apiUrl = new URL(apiBaseUrl, window.location.origin);
  return new URL(assetPath, apiUrl.origin).toString();
}

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      "Request failed";
    return Promise.reject(new Error(message));
  },
);
