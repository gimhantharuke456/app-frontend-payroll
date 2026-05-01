import axios from "axios";

// Base URL for the backend API
// Note: Use your machine's IP address instead of localhost if testing on a physical device
const BASE_URL =
  "https://77b9-2406-2d40-617c-8a08-4963-dde1-4891-968.ngrok-free.app/api";

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Optional: Add request interceptor for JWT
// apiClient.interceptors.request.use(async (config) => {
//   const token = await getToken(); // Implement token retrieval (e.g., SecureStore)
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

export default apiClient;
