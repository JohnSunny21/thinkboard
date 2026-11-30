import axios from "axios";

// Use an environment variable for the backend URL.
// In development, Vite uses the local backend by default.
// In production, use the same-origin /api path.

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
  timeout: 10000,
});

export default api;
