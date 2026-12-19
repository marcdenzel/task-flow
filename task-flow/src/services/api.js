import axios from "axios";
import { emitRateLimit } from "./rateLimitEvents.js";

// Relative by default: in dev the Vite proxy forwards /api to Express, so there is
// no CORS involvement. Set VITE_API_BASE_URL to a full origin (e.g.
// https://api.example.com) to bypass the proxy.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// 401 from endpoints are expected and must not trigger a global logout
const AUTH_ENDPOINTS=  ["/users/login", "/users/register", "/users/me"];

// Surface rate-limit responses (429) to the global RateLimited dialog.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    
    const status = error?.response?.status;
    //handle rate limit
    if (status === 429) {
      const data = error?.response?.data || {};
      const headerRetry = error?.response?.headers?.['retry-after'];
      const retryAfter = Number(data.retryAfter ?? data.retry_after ?? headerRetry) || undefined;
      emitRateLimit({
        message: data.message || data.error || 'Too many requests. Please try again in a moment.',
        retryAfter,
      });
    }

     // A 401 anywhere else means the session died (expired/cleared).
    // Tell AuthProvider; it clears state and ProtectedRoute redirects.

    const url = error?.config?.url || "";
    
    const isAuthEndpoint = AUTH_ENDPOINTS.some((p) => url.includes(p))
    
      if(status === 401 && !isAuthEndpoint){
          window.dispatchEvent(new Event("tf:unauthorized"))
      }

    return Promise.reject(error);
  },
);

export const taskApi = {
  // POST /api/v1/task/createTask
  createTask: (taskData) => api.post("/task/createTask", taskData),

  // GET /api/v1/task/getTaskAll
  getAllTasks: () => api.get("/task/getTaskAll"),

  // PATCH /api/v1/task/updateTask/:id
  updateTask: (id, taskData) => api.patch(`/task/updateTask/${id}`, taskData),

  // PATCH /api/v1/task/reviewTask/:id  (approve / reject a finished task)
  reviewTask: (id, decision) => api.patch(`/task/reviewTask/${id}`, { decision }),

  // DELETE /api/v1/task/deleteTaskByID/:id
  deleteTask: (id) => api.delete(`/task/deleteTaskByID/${id}`),
};

export const usersApi = {
  // register
  register: (userData) => api.post("/users/register" , userData),
  // login
  login: (credentials) => api.post("/users/login" , credentials),
  //logout
  logout: () => api.post("/users/logoutUser"),
  // me 
  me: () => api.get("/users/me"),
  // getAll
  getAllUser: () => api.get("/users/getUsersAll"),
  // create by admin
  createUser: (userData) => api.post("/users/createUser", userData),
  // updateByID
  updateUserById: (id, userData) => api.patch(`/users/updateUserByID/${id}`, userData),
  deleteUserById: (id) => api.delete(`/users/deleteUserByID/${id}`)


}

export const teamApi = {
  createTeam: (teamData) => api.post("/team/createTeam", teamData),
  getAllTeams: () => api.get("/team/getTeamAll"),
  updateTeamMembers: (id, members) =>
    api.patch(`/team/updateTeamMembers/${id}`, { members }),
  getMemberCandidates: () => api.get("/team/memberCandidates"),
  updateTeamMember: (teamId, userId, memberData) =>
    api.patch(`/team/updateTeamMember/${teamId}/${userId}`, memberData),
};

export const auditLogApi = {
  getAll: (params = {}) => api.get("/audit-logs", { params }),
};

export const categoryApi = {
  getAll: () => api.get("/category/getAllCategories"),
  create: (name) => api.post("/category/createCategory", { name }),
  remove: (id) => api.delete(`/category/deleteCategory/${id}`),
};

export const columnApi = {
  getAll: () => api.get("/column/getAllColumns"),
  create: (label) => api.post("/column/createColumn", { label }),
  update: (id, label) => api.patch(`/column/updateColumn/${id}`, { label }),
  remove: (id) => api.delete(`/column/deleteColumn/${id}`),
};

export const userApiExtensions = {
  getTeamLeaders: () => api.get("/users/getTeamLeaders"),
  updateUserPrivileges: (id, privileges) =>
    api.patch(`/users/updatePrivileges/${id}`, { privileges }),
};