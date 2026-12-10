import axios from "axios";
import { useAuthStore } from "../store/authStore";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Har request bhejne se pehle: token ho to header me laga do
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Har jawab aane ke baad: 401 aaye to user ko logout kar do
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = useAuthStore.getState().token;
    const url = error.config?.url || "";
    const isAuthCall = url.includes("/auth/");

    if (error.response && error.response.status === 401 && token && !isAuthCall) {
      useAuthStore.getState().logout();
    }

    return Promise.reject(error);
  }
);

export default api;