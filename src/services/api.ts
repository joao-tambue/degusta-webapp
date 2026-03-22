import { BASE_URL } from "@/constants/api";
import axios from "axios";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "multipart/form-data",
  },
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token =
    typeof window !== "undefined" && localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
