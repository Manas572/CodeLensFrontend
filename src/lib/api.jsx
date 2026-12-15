import axios from "axios";
import { neon } from "./neon.js";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.DEV
      ? "http://127.0.0.1:8000"
      : "https://codesphere-backend-upxh.onrender.com"),
});

api.interceptors.request.use(async (config) => {
  const sessionResult = await neon.auth.getSession();
  if (sessionResult.error) throw sessionResult.error;
  const session = sessionResult.data?.session;
  if (!session) return config;

  let token = session.token;
  if (!token && typeof neon.auth.token === "function") {
    const tokenResult = await neon.auth.token();
    if (tokenResult.error) throw tokenResult.error;
    token = tokenResult.data?.token;
  }

  if (!token) {
    throw new Error("Signed-in Neon session did not provide an API token.");
  }

  config.headers = config.headers || {};
  config.headers.Authorization = `Bearer ${token}`;

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status >= 500 && !error.config?.suppressGlobalServerError) {
      const payload = error.response?.data || {};
      const detail = payload.detail || payload.response || error.message || '';
      window.dispatchEvent(
        new CustomEvent('codesphere:server-error', {
          detail: {
            type: status === 504 ? 'Gateway Timeout' : 'Server Error',
            message: payload.error || payload.message || 'The server could not complete your request.',
            detail: typeof detail === 'string' ? detail : JSON.stringify(detail),
            status,
          },
        })
      );
    }
    return Promise.reject(error);
  }
);

export default api;
