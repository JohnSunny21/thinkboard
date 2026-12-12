import axios from "axios";

// Use an environment variable for the backend URL.
// In development, Vite uses the local backend by default.
// In production, use the same-origin /api path unless
// VITE_API_URL is explicitly configured.

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.MODE === "development"
    ? "http://localhost:5001/api"
    : "/api");

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },

  // Avoid requests hanging indefinitely,
  timeout: 15_000,

  // Allow the browser to send and receive authentication cookies.
  withCredentials: true,
});

// If a protected request receives 401, notify AuthContenxt
// so the frontend can clear its logged-in state.
// Handle expired or invalid authentication sessions centrally, rather than in each component that makes request.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";


    // These endpoints are expected to return 401 for normal reasons:
    // invalid credentials, or an invalid reset token. Don't treat them as an expired session.
    // Don't treat a failed login or registration as an expired session.
    const isExpectedAuthFailure =
      url.includes("/auth/login") ||
      url.includes("/auth/register") ||
      url.includes("/auth/forgot-password") ||
      url.includes("/auth/reset-password");

    if (status === 401 && !isExpectedAuthFailure) {
      window.dispatchEvent(new Event("thinkboard:unauthorized"));
    }

    return Promise.reject(error);
  },
);

export default api;
