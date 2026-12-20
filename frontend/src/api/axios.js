import axios from "axios";

const defaultApiUrl = import.meta.env.PROD ? "/api" : "http://localhost:5000/api";
const configuredApiUrl = import.meta.env.PROD ? defaultApiUrl : import.meta.env.VITE_API_URL;
const API_BASE_URL = (configuredApiUrl || defaultApiUrl).replace(/\/$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("si_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const path = window.location.pathname;
      if (!path.startsWith("/login") && !path.startsWith("/register")) {
        localStorage.removeItem("si_token");
        localStorage.removeItem("si_user");
      }
    }
    return Promise.reject(error);
  }
);

export default api;
