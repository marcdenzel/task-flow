import axios from "axios";
import { emitRateLimit } from "./rateLimitEvents.js";

// Vite only exposes variables prefixed with VITE_ to the browser.
// This falls back to localhost:5000 if the env var is missing.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1/task`,
  headers: {
    "Content-Type": "application/json",
  },
});

// Surface rate-limit responses (429) to the global RateLimited dialog.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 429) {
      const data = error?.response?.data || {};
      const headerRetry = error?.response?.headers?.['retry-after'];
      const retryAfter = Number(data.retryAfter ?? data.retry_after ?? headerRetry) || undefined;
      emitRateLimit({
        message: data.message || data.error || 'Too many requests. Please try again in a moment.',
        retryAfter,
      });
    }
    return Promise.reject(error);
  },
);

export const taskApi = {
  // POST /api/v1/task/createTask
  createTask: (taskData) => api.post("/createTask", taskData),

  // GET /api/v1/task/getTaskAll
  getAllTasks: () => api.get("/getTaskAll"),

  // PATCH /api/v1/task/updateTask/:id
  updateTask: (id, taskData) => api.patch(`/updateTask/${id}`, taskData),

  // DELETE /api/v1/task/deleteTaskByID/:id
  deleteTask: (id) => api.delete(`/deleteTaskByID/${id}`),
};