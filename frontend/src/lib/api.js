import axios from "axios";
import { getSession, clearSession } from "./session";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5900/";

const api = axios.create({ baseURL: API_URL, timeout: 20000 });

api.interceptors.request.use((config) => {
  const s = getSession();
  if (s?.token) config.headers.Authorization = `Bearer ${s.token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status;
    const isAuthCall = /\/(login|register|resetPassword)$/.test(error.config?.url || "");
    if (status === 401 && !isAuthCall && getSession()) {
      clearSession();
      const next = encodeURIComponent(window.location.pathname);
      window.location.assign(`/login?expired=1&next=${next}`);
    }
    return Promise.reject(error);
  }
);

export const errorMessage = (err, fallback = "Something went wrong. Please try again.") =>
  err?.response?.data?.error || err?.response?.data?.message ||
  (err?.code === "ERR_NETWORK" ? "Can't reach the server. Is the backend running?" : fallback);

export default api;
